import type { Bi } from '../../content/types';
import type { Locator, Step } from './build';
import { formatLocator, formatStep } from './format';
import { say } from './messages';
import { resolve } from './resolve';
import { previewNode } from './strict';

/**
 * Judges a locator on WHAT IT MATCHED, never on how it was written.
 *
 * The only pass condition: the matched set equals the target set. Any
 * locator that matches exactly the target elements passes — CSS, nth,
 * chaining, anything. Everything else gets a specific, encouraging pointer.
 *
 *   use 'act'   (one target; `.click()` on it):
 *     M = T                     → pass
 *     |M| > 1, target in M      → strict mode; "your target is number N"
 *     |M| > 1, target not in M  → strict mode; "none of these is the one"
 *     |M| = 1, not the target   → "strict mode is happy, but it's <x>"
 *     M empty                   → "no elements matched" + why
 *   use 'count' (several targets; `toHaveCount(n)`, no strict mode):
 *     M = T → pass; M ⊂ T → "N of the M"; M ⊃ T → "all, plus N more";
 *     otherwise → "N of the M, and K others"; M empty → as above
 */

export type Verdict =
  | { kind: 'pass'; note: Bi | null }
  | { kind: 'strict'; includesTarget: boolean; targetNumber: number | null; message: Bi }
  | { kind: 'other-one'; message: Bi }
  | { kind: 'none'; message: Bi; why: Bi | null }
  | { kind: 'count-off'; message: Bi; extras: Element[] };

export interface JudgeInput {
  root: Element | ShadowRoot | Document;
  locator: Locator;
  matches: Element[];
  targets: Element[];
  use: 'act' | 'count';
}

export function judge({ root, locator, matches, targets, use }: JudgeInput): Verdict {
  const T = new Set(targets);
  const M = new Set(matches);
  const hits = matches.filter((m) => T.has(m));
  const extras = matches.filter((m) => !T.has(m));

  if (M.size === T.size && hits.length === T.size) return { kind: 'pass', note: worthKnowing(root, locator) };

  if (matches.length === 0)
    return { kind: 'none', message: say('judgeNone', { locator: formatLocator(locator) }), why: whyNothing(root, locator) };

  if (use === 'act') {
    if (matches.length > 1) {
      const idx = matches.findIndex((m) => T.has(m));
      return idx >= 0
        ? { kind: 'strict', includesTarget: true, targetNumber: idx + 1, message: say('judgeStrictIncludes', { n: matches.length, pos: idx + 1 }) }
        : { kind: 'strict', includesTarget: false, targetNumber: null, message: say('judgeStrictExcludes', { n: matches.length }) };
    }
    return { kind: 'other-one', message: say('judgeOneOther', { preview: previewNode(matches[0]) }) };
  }

  const want = T.size;
  if (extras.length === 0)
    return { kind: 'count-off', extras, message: say('judgeCountSubset', { got: hits.length, want, missing: want - hits.length }) };
  if (hits.length === want)
    return { kind: 'count-off', extras, message: say('judgeCountSuperset', { want, extra: extras.length }) };
  return { kind: 'count-off', extras, message: say('judgeCountPartial', { got: count(matches.length), hit: hits.length, want, extra: count(extras.length) }) };
}

/* ---------- Why nothing matched: find the step that emptied the chain ---------- */

const count = (n: number) => (n === 1 ? '1 element' : `${n} elements`);

function countWith(root: JudgeInput['root'], steps: Step[]): number {
  return resolve(root, { steps }).matches.length;
}

export function whyNothing(root: JudgeInput['root'], locator: Locator): Bi | null {
  const { steps } = resolve(root, locator);
  const at = steps.findIndex((s) => s.count === 0);
  if (at < 0) return null;
  const step = locator.steps[at];
  const before = locator.steps.slice(0, at);
  const beforeText = formatLocator(locator, at);
  const n = at > 0 ? steps[at - 1].count : 0;

  if (at > 0 && step.kind === 'nth') return say('diagNth', { before: beforeText, count: count(n), step: formatStep(step) });
  if (at > 0 && step.kind === 'filter') return say('diagFilter', { before: beforeText, count: count(n), step: formatStep(step) });

  // What is it about this step? Try the same step with one thing relaxed.
  const relaxed = (s: Step) => countWith(root, [...before, s]);
  let detail: Bi | null = null;
  switch (step.kind) {
    case 'role':
      if (step.name !== undefined && step.exact && relaxed({ ...step, exact: false }) > 0)
        detail = say('diagExact', { count: count(relaxed({ ...step, exact: false })) });
      else if (step.name !== undefined) {
        const withRole = relaxed({ ...step, name: undefined, exact: undefined });
        detail = withRole
          ? say('diagRoleName', {
              role: step.role,
              name: step.name,
              count: withRole === 1 ? 'is 1 element' : `are ${withRole} elements`,
              countTe: count(withRole),
            })
          : say('diagRoleNone', { role: step.role });
      } else detail = say('diagRoleNone', { role: step.role });
      break;
    case 'text':
    case 'label':
    case 'placeholder':
    case 'alt':
    case 'title':
      if (step.exact && relaxed({ ...step, exact: false }) > 0)
        detail = say('diagExact', { count: count(relaxed({ ...step, exact: false })) });
      else if (step.kind === 'text') detail = say('diagTextNone', { value: step.value });
      else if (step.kind === 'label') detail = say('diagLabelNone', { value: step.value });
      else detail = say('diagAttrNone', { attr: step.kind, value: step.value });
      break;
    case 'testid':
      detail = say('diagTestIdNone', { value: step.value });
      break;
    case 'css':
      detail = say('diagCssNone', { sel: step.selector });
      break;
  }

  const where =
    at === 0
      ? say('diagFirstStep', { step: formatStep(step) })
      : say('diagInside', { before: beforeText, count: count(n), step: formatStep(step) });
  if (locator.steps.length === 1 || at === 0) return join(detail ?? where, null);
  return join(where, detail);
}

function join(a: Bi, b: Bi | null): Bi {
  return b ? { en: `${a.en} ${b.en}`, te: `${a.te} ${b.te}` } : a;
}

/* ---------- "Worth knowing" after a pass: high-value cases only ---------- */

/** Classes and structural pseudo-classes describe how a page is built, not what a user sees. */
const BUILD_DETAIL = /(\.[A-Za-z_][\w-]*|:(?:nth-child|nth-of-type|first-child|last-child|nth-last-child)\([^)]*\)|:(?:first|last)-child)/;

function worthKnowing(root: JudgeInput['root'], locator: Locator): Bi | null {
  // 1. Position: .first()/.last()/.nth() choosing among several
  for (const [i, step] of locator.steps.entries()) {
    if (step.kind !== 'nth') continue;
    if (countWith(root, locator.steps.slice(0, i)) > 1) return say('noteNth', { method: step.method });
  }
  // 2. CSS that leans on styling classes or DOM position
  for (const step of locator.steps) {
    if (step.kind !== 'css') continue;
    const m = BUILD_DETAIL.exec(step.selector.replace(/\[[^\]]*\]/g, ''));
    if (m) return say('noteCss', { part: m[0] });
  }
  return null;
}
