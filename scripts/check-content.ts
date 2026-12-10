/**
 * Content checker: `npm run check:content`. Runs in CI before every deploy.
 *
 * Fails (exit 1) when content breaks the rules in README.md:
 *  - every Bi has non-empty `en` and `te`
 *  - tone: banned words ("wrong", "tappu", scores, cheerleading…)
 *  - Show bodies are at most 7 sentences
 *  - no sentence in a Show body runs past 30 words (either language)
 *  - every lesson runs the full 5-step loop in order
 *  - Do steps: the answer in the hint ladder passes its own check; a fix
 *    task's buggy code does NOT pass; a choose task has exactly one correct
 *    option, which is not the single longest label in more than half of a
 *    module's choose steps (she could pass by length alone); and the answer
 *    is not sitting verbatim in the Show step (Do must require a decision,
 *    not recall)
 *  - a Show step's `selenium.note` never refers to position (right, left,
 *    above, below, side by side; Tenglish pakkana, kinda, paina), because
 *    the layout changes and content must not assume it
 *  - locator gym (`task: 'locate'` in lessons, and every practice
 *    challenge): the page and target anchors exist; `act` has one target,
 *    `count` more than one; the hint answer and every `alsoWorks` locator
 *    parse, are in the gym, and — run by the gym engine on the page in
 *    jsdom — match the target elements EXACTLY; a lesson answer is not
 *    verbatim in its Show step
 *  - mock pages: no <script>, <style>, <iframe>, <template>, <slot>, no
 *    <html>/<head>/<body>, nothing hidden (hidden, aria-hidden, inert,
 *    inline style), anchors unique, images exist under public/
 */
import { JSDOM } from 'jsdom';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { buildCurriculum, loadLesson } from '../src/content/curriculum';
import { mockPages } from '../src/content/gym/pages';
import { alsoWorks, practice } from '../src/content/gym/practice';
import type { Bi, DoLocate, Lesson, MockPageId, Module } from '../src/content/types';
import { evaluateLocator, judge, mountMockPage } from '../src/gym/engine';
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

/** Longest sentence in a Show body, in words. A `code span` counts as one word. */
const MAX_SHOW_SENTENCE_WORDS = 30;
/** Short sentences take more of them: the word cap, not this, keeps Show light. */
const MAX_SHOW_SENTENCES = 7;
function longestSentence(text: string): { words: number; sentence: string } {
  let best = { words: 0, sentence: '' };
  for (const s of text.replace(/`[^`]*`/g, 'CODE').split(/[.?!](?=\s|$)|\n+/)) {
    const words = s.trim().split(/\s+/).filter(Boolean).length;
    if (words > best.words) best = { words, sentence: s.trim() };
  }
  return best;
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
    if (n > MAX_SHOW_SENTENCES) err(`${where}.show.body.${lang}`, `${n} sentences; Show is ${MAX_SHOW_SENTENCES} sentences max`);
    const { words, sentence } = longestSentence(show.body[lang]);
    if (words > MAX_SHOW_SENTENCE_WORDS)
      err(`${where}.show.body.${lang}`, `a sentence runs ${words} words (max ${MAX_SHOW_SENTENCE_WORDS}): "${sentence.slice(0, 70)}…"`);
  }

  if (!doStep.decision?.trim()) err(`${where}.do`, 'missing `decision` (what she has to decide)');

  const [, , answer] = doStep.hints;
  if (doStep.task === 'locate') {
    checkLocate(`${where}.do`, doStep, doStep.alsoWorks ?? []);
    // Decision, not recall: the locator must not be sitting in the Show step.
    if (answer.code) {
      const showText = normalise(
        [show.body.en, show.body.te, show.code?.code, show.selenium?.playwright.code].filter(Boolean).join('\n'),
      );
      const ans = normalise(answer.code.replace(/^page\./, ''));
      if (showText.includes(ans))
        err(`${where}.do`, `answer appears verbatim in the Show step: recall, not a decision ("${ans}")`);
    }
  } else if (doStep.task === 'write' || doStep.task === 'fix') {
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

/* ---------- Choose steps: the right answer must not give itself away ---------- */

/**
 * If the correct option is the single longest label in more than about half of
 * a module's choose steps, she can pass by picking the longest one without
 * reading. A tie is not "longest". A module with one choose step has no pattern
 * to speak of, so it needs at least two. Checked in each language on its own.
 */
function checkChooseTells(m: Module, lessons: Lesson[]) {
  const steps = lessons.flatMap((l) => (l.loop[2].task === 'choose' ? [{ id: l.id, step: l.loop[2] }] : []));
  if (steps.length < 2) return;
  for (const lang of ['en', 'te'] as const) {
    const longest = steps.filter(({ step }) => {
      const lens = step.options.map((o) => o.label[lang].length);
      const max = Math.max(...lens);
      const right = step.options.findIndex((o) => o.correct);
      return lens[right] === max && lens.filter((n) => n === max).length === 1;
    });
    if (longest.length * 2 > steps.length)
      err(
        `module ${m.number}`,
        `the correct option is the longest label (${lang}) in ${longest.length} of ${steps.length} choose steps (${longest.map((x) => x.id).join(', ')}): make the other options as substantial as the right one`,
      );
  }
}

/* ---------- Locator gym ---------- */

/** Mounts a mock page in jsdom: the same engine she runs, on the same HTML. */
function mountInJsdom(id: MockPageId) {
  const dom = new JSDOM(`<!doctype html><html><head><style>${mockPages[id].css}</style></head><body></body></html>`);
  return mountMockPage(dom.window.document.body, mockPages[id].html);
}

/** Runs a locator through the gym and the judge; returns a problem, or null when it passes. */
function locatorProblem(step: DoLocate, src: string): string | null {
  const { root, anchors } = mountInJsdom(step.page);
  const ev = evaluateLocator(root, src);
  if (!ev.ok) return `the gym does not accept it (${ev.kind}): ${ev.message.en}`;
  const targets = step.target.map((t) => anchors.get(t)!);
  const v = judge({ root, locator: ev.locator, matches: ev.resolution.matches, targets, use: step.use });
  return v.kind === 'pass' ? null : `it does not match the target exactly (${v.kind}: ${v.message.en})`;
}

function checkLocate(where: string, step: DoLocate, others: string[] = []) {
  const page = mockPages[step.page];
  if (!page) return err(where, `unknown mock page "${step.page}"`);
  const { anchors } = mountInJsdom(step.page);
  const missing = step.target.filter((t) => !anchors.has(t));
  if (missing.length) return err(where, `target anchor(s) not on the ${step.page} page: ${missing.join(', ')}`);
  if (new Set(step.target).size !== step.target.length) err(where, 'target lists an anchor twice');
  if (step.use === 'act' && step.target.length !== 1)
    err(where, `use: 'act' needs exactly one target (strict mode); has ${step.target.length}`);
  if (step.use === 'count' && step.target.length < 2)
    err(where, `use: 'count' is for several elements; has ${step.target.length}`);
  if (!step.decision?.trim()) err(where, 'missing `decision` (what she has to decide)');

  const answer = step.hints[2].code;
  if (!answer) return err(`${where}.hints[2]`, 'locate tasks need answer.code (one working locator)');
  for (const src of [answer, ...others]) {
    const problem = locatorProblem(step, src);
    if (problem) err(where, `${src === answer ? 'hint answer' : 'alsoWorks'} ${src}: ${problem}`);
  }
}

const MOCK_FORBIDDEN_TAGS = ['script', 'style', 'iframe', 'template', 'slot', 'html', 'head', 'body', 'link', 'meta'];
const MOCK_FORBIDDEN_ATTRS = ['hidden', 'aria-hidden', 'inert', 'style'];

/**
 * Mock-page rules. Nothing on a mock page is hidden, so visibility never
 * decides a match (the gym does not model it). CSS lives in the page's
 * `css`, applied as a stylesheet object, never as an element a locator could
 * match. No document-level elements: the page is mounted inside the app.
 */
function checkMockPages() {
  for (const [id, page] of Object.entries(mockPages)) {
    const where = `gym/pages/${id}`;
    if (page.id !== id) err(where, `id "${page.id}" does not match its key "${id}"`);
    walk(page.title, `${where}.title`);
    // Parse with a template so <html>/<body> tags would survive as elements
    const dom = new JSDOM('<!doctype html><template></template>');
    const tpl = dom.window.document.querySelector('template')!;
    tpl.innerHTML = page.html;
    const all = [...tpl.content.querySelectorAll('*')];
    for (const tag of MOCK_FORBIDDEN_TAGS)
      if (all.some((el) => el.localName === tag) || new RegExp(`<${tag}[\\s>/]`, 'i').test(page.html))
        err(where, `no <${tag}> in a mock page`);
    for (const attr of MOCK_FORBIDDEN_ATTRS) {
      const bad = all.filter((el) => el.hasAttribute(attr));
      if (bad.length) err(where, `no \`${attr}\` attribute in a mock page (on <${bad[0].localName}>)`);
    }
    if (/display\s*:\s*none|visibility\s*:\s*hidden|content-visibility/i.test(page.css))
      err(where, 'mock-page CSS must not hide anything');
    if (/@import|url\(\s*['"]?(https?:)?\/\//i.test(page.css)) err(where, 'mock-page CSS must not load anything');
    try {
      mountInJsdom(id as MockPageId);
    } catch (e) {
      err(where, (e as Error).message);
    }
    for (const img of all.filter((el) => el.localName === 'img')) {
      const src = img.getAttribute('src') ?? '';
      if (!img.hasAttribute('alt')) err(where, `<img src="${src}"> has no alt`);
      if (/^(https?:)?\/\//.test(src) || !existsSync(join('public', src)))
        err(where, `image "${src}" must be a file under public/ (works offline)`);
    }
  }
}

function checkPractice() {
  const ids = new Set<string>();
  practice.forEach((c, i) => {
    const where = `gym/practice[${i}] ${c.id}`;
    if (ids.has(c.id)) err(where, 'duplicate challenge id');
    ids.add(c.id);
    if (c.do.task !== 'locate') err(where, "practice challenges are task: 'locate'");
    walk(c, `gym/practice[${i}]`);
    checkLocate(where, c.do, alsoWorks[c.id] ?? []);
  });
  for (const id of Object.keys(alsoWorks)) if (!ids.has(id)) err('gym/practice alsoWorks', `no challenge "${id}"`);
}

/* ---------- README curriculum counts must match the real lessons ---------- */

function checkReadmeCounts(modules: Module[]) {
  const readme = readFileSync('README.md', 'utf8');
  const total = modules.reduce((n, m) => n + m.lessons.length, 0);
  const head = readme.match(/(\d+) lessons in (\d+) modules/);
  if (!head) err('README.md', 'curriculum summary "N lessons in M modules" not found');
  else if (+head[1] !== total || +head[2] !== modules.length)
    err('README.md', `says ${head[1]} lessons in ${head[2]} modules; content has ${total} in ${modules.length}`);
  const rows = [...readme.matchAll(/^(\d+)\. .*\((\d+)(?: lessons)?\)\s*$/gm)];
  if (rows.length !== modules.length) err('README.md', `curriculum list has ${rows.length} modules; content has ${modules.length}`);
  for (const r of rows) {
    const m = modules[+r[1] - 1];
    if (m && m.lessons.length !== +r[2]) err('README.md', `Module ${r[1]} listed with ${r[2]} lessons; content has ${m.lessons.length}`);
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
  });
  // Lesson steps are lazy in the app; the checker loads them all.
  for (const m of modules) {
    const lessons: Lesson[] = [];
    for (const ref of m.lessons) lessons.push(await loadLesson(ref));
    for (const l of lessons) checkLesson(m, l);
    checkChooseTells(m, lessons);
  }

  walk(strings, 'ui-strings');
  // Locator gym messages are feedback she sees after trying a locator
  walk(gymMessages, 'gym-feedback');
  checkMockPages();
  checkPractice();

  checkReadmeCounts(modules);

  const lessons = modules.reduce((n, m) => n + m.lessons.length, 0);
  console.log(
    `Checked ${modules.length} modules, ${lessons} lessons, ${Object.keys(mockPages).length} mock pages, ` +
      `${practice.length} practice challenges, and the app strings.`,
  );
  for (const w of warnings) console.log(w);
  if (errors.length) {
    for (const e of errors) console.error(e);
    console.error(`\n${errors.length} problem(s). See README.md → "Content rules".`);
    process.exit(1);
  }
  console.log('✓ Content follows the rules.');
}

void main();
