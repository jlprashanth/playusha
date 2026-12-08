/**
 * Content checker: `npm run check:content`. Runs in CI before every deploy.
 *
 * Fails (exit 1) when content breaks the rules in README.md:
 *  - every Bi has non-empty `en` and `te`
 *  - tone: banned words ("wrong", "tappu", scores, cheerleading…)
 *  - Show bodies are at most 4 sentences
 *  - every lesson runs the full 5-step loop in order
 *  - Do steps: the answer in the hint ladder passes its own check; a fix
 *    task's buggy code does NOT pass; a choose task has exactly one correct
 *    option; and the answer is not sitting verbatim in the Show step
 *    (Do must require a decision, not recall)
 *  - a Show step's `selenium.note` never refers to position (right, left,
 *    above, below, side by side; Tenglish pakkana, kinda, paina), because
 *    the layout changes and content must not assume it
 */
import { readdirSync, existsSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildCurriculum } from '../src/content/curriculum';
import type { Bi, Lesson, Module } from '../src/content/types';
import { strings } from '../src/i18n/strings';
import { checkCode, normalise } from '../src/lesson/validate';
import { gymMessages } from '../src/gym/engine/messages';

const errors: string[] = [];
const warnings: string[] = [];
const err = (where: string, msg: string) => errors.push(`✗ ${where}: ${msg}`);
const warn = (where: string, msg: string) => warnings.push(`! ${where}: ${msg}`);

/* ---------- Tone rules ---------- */

const BANNED: { re: RegExp; why: string }[] = [
  { re: /\bwrong\b/i, why: '"wrong" — say "almost — look at this part again"' },
  { re: /\btappu\b/i, why: '"tappu" (= wrong) — say "daggaraki vachav — ee part inkosari chudu"' },
  { re: /\bgalat\b/i, why: '"galat" (= wrong)' },
  { re: /\bincorrect\b/i, why: '"incorrect"' },
  { re: /%/, why: 'percentages — no scores' },
  { re: /\bscores?\b/i, why: 'scores' },
  { re: /\bstreaks?\b/i, why: 'streaks' },
  { re: /\bleaderboard/i, why: 'leaderboards' },
  { re: /\bamazing\b|\bawesome\b|\bwell done\b|\bgreat job\b/i, why: 'saccharine praise' },
  { re: /!!|🎉|🥳/, why: 'exclamation cheerleading / confetti' },
];
/** In feedback (what she sees after trying), "fail" also reads as judgement. */
const FEEDBACK_BANNED = /\bfail(ed|s|ure)?\b/i;

function checkTone(where: string, text: string, feedback: boolean) {
  for (const { re, why } of BANNED) if (re.test(text)) err(where, `tone: ${why} in "${text.slice(0, 80)}…"`);
  if (feedback && FEEDBACK_BANNED.test(text)) err(where, `tone: "fail" in feedback text: "${text.slice(0, 80)}…"`);
}

/* ---------- Walk every Bi ---------- */

const isBi = (v: unknown): v is Bi =>
  !!v && typeof v === 'object' && !Array.isArray(v) && 'en' in v && 'te' in v && Object.keys(v).length === 2;

/** Paths whose text is feedback shown after she tries something. */
const FEEDBACK_PATH = /(almost|otherwise|feedback|success|hints)/;

function walk(value: unknown, path: string) {
  if (isBi(value)) {
    for (const lang of ['en', 'te'] as const) {
      const s = value[lang];
      if (typeof s !== 'string' || !s.trim()) err(path, `missing ${lang}`);
      else checkTone(`${path}.${lang}`, s, FEEDBACK_PATH.test(path));
    }
    if (value.en === value.te && value.en.length > 60)
      warn(path, 'en and te are identical; is the Tenglish missing?');
    return;
  }
  if (Array.isArray(value)) value.forEach((v, i) => walk(v, `${path}[${i}]`));
  else if (value && typeof value === 'object' && !(value instanceof RegExp))
    for (const [k, v] of Object.entries(value)) walk(v, `${path}.${k}`);
}

/* ---------- Positional words in the Selenium bridge note ---------- */

const POSITIONAL = /\b(right|left|above|below|side[ -]by[ -]side|pakkana|kinda|paina)\b/i;

function checkBridgeNote(where: string, note: Bi) {
  for (const lang of ['en', 'te'] as const) {
    const m = note[lang].match(POSITIONAL);
    if (m)
      err(
        `${where}.show.selenium.note.${lang}`,
        `positional word "${m[0]}": the layout changes, so name the Playwright/Selenium version instead`,
      );
  }
}

/* ---------- Sentences ---------- */

function sentenceCount(text: string): number {
  return text
    .replace(/`[^`]*`/g, 'CODE') // periods inside code don't end sentences
    .split(/[.?!](?=\s|$)/)
    .filter((s) => s.trim().length > 0).length;
}

/* ---------- Lessons ---------- */

const ORDER = ['show', 'predict', 'do', 'sayItBack', 'realTask'] as const;

function checkLesson(m: Module, l: Lesson) {
  const where = `${m.id}/${l.id}`;
  walk(l, where);

  if (l.loop.length !== 5 || l.loop.some((s, i) => s.kind !== ORDER[i]))
    err(where, `loop must be exactly ${ORDER.join(' → ')}`);

  const [show, , doStep] = l.loop;

  if (show.selenium) checkBridgeNote(where, show.selenium.note);

  for (const lang of ['en', 'te'] as const) {
    const n = sentenceCount(show.body[lang]);
    if (n > 4) err(`${where}.show.body.${lang}`, `${n} sentences; Show is 3–4 sentences max`);
  }

  if (!doStep.decision?.trim()) err(`${where}.do`, 'missing `decision` (what she has to decide)');

  const [, , answer] = doStep.hints;
  if (doStep.task === 'write' || doStep.task === 'fix') {
    if (!answer.code) err(`${where}.do.hints[2]`, 'write/fix tasks need answer.code');
    else {
      const r = checkCode(answer.code, doStep.check);
      if (r.result !== 'pass') err(`${where}.do`, `the hint-ladder answer does not pass its own check: ${answer.code}`);

      // Decision, not recall: the answer must not be sitting in the Show step.
      const showText = normalise(
        [show.body.en, show.body.te, show.code?.code, show.selenium?.playwright.code].filter(Boolean).join('\n'),
      );
      const ans = normalise(answer.code);
      if (showText.includes(ans))
        err(`${where}.do`, `answer appears verbatim in the Show step: recall, not a decision ("${ans}")`);
    }
    if (doStep.task === 'fix') {
      if (checkCode(doStep.buggy.code, doStep.check).result === 'pass')
        err(`${where}.do`, 'the buggy code already passes the check');
    }
    for (const a of doStep.check.almost)
      if (answer.code && a.when.test(normalise(answer.code)))
        warn(`${where}.do`, `an "almost" rule also matches the correct answer (${a.when}); accept is checked first, but double-check`);
  } else if (doStep.task === 'choose') {
    const correct = doStep.options.filter((o) => o.correct).length;
    if (correct !== 1) err(`${where}.do`, `choose task needs exactly one correct option (has ${correct})`);
  }
}

/* ---------- Load modules from disk (no Vite here) ---------- */

async function main() {
  const dir = resolve('src/content/modules');
  const files: Record<string, { default: Module }> = {};
  for (const name of readdirSync(dir)) {
    const index = join(dir, name, 'index.ts');
    if (existsSync(index)) files[name] = await import(pathToFileURL(index).href);
  }

  let modules: Module[] = [];
  try {
    modules = buildCurriculum(files);
  } catch (e) {
    err('curriculum', (e as Error).message);
  }

  modules.forEach((m, i) => {
    walk({ title: m.title, summary: m.summary }, m.id);
    if (m.number !== i + 1) warn(m.id, `module numbers should run 1..n without gaps (found ${m.number} at position ${i + 1})`);
    for (const l of m.lessons) checkLesson(m, l);
  });

  walk(strings, 'ui-strings');
  // Locator gym messages are feedback she sees after trying a locator
  walk(gymMessages, 'gym-feedback');

  const lessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  console.log(`Checked ${modules.length} modules, ${lessons} lessons, and the app strings.`);
  for (const w of warnings) console.log(w);
  if (errors.length) {
    for (const e of errors) console.error(e);
    console.error(`\n${errors.length} problem(s). See README.md → "Content rules".`);
    process.exit(1);
  }
  console.log('✓ Content follows the rules.');
}

void main();
