import { ariaChecked, ariaDisabled, ariaLevel, ariaRole, accessibleName, isHiddenForAria } from './aria';
import type { Locator, Step } from './build';
import { GymInputError } from './errors';
import { say } from './messages';
import { elementMatchesText, elementText, normalizeWhiteSpace, textMatcher, type TextCache } from './text';

/**
 * Runs a locator against a mounted mock page, following Playwright
 * 1.65.2's InjectedScript.querySelectorAll: each step runs from every
 * element the previous step matched, results are collected in a Set in
 * that order (so duplicates drop out), and nth picks from that list.
 *
 * `root` is the page container: a shadow root in the app, document.body in
 * the parity test. Like Playwright's Document root, the container itself is
 * never a match; only what is inside it.
 */

export interface StepResult {
  step: Step;
  count: number;
}

export interface Resolution {
  matches: Element[];
  /** How many elements each step left, for the "which step found nothing" diagnosis. */
  steps: StepResult[];
}

type Scope = Element | ShadowRoot | Document;

export function resolve(root: Scope, locator: Locator): Resolution {
  const ctx: Ctx = { text: new Map(), hidden: new Map(), root };
  let scopes: Scope[] = [root];
  const steps: StepResult[] = [];
  for (const step of locator.steps) {
    if (step.kind === 'nth') {
      const list = scopes as Element[];
      const nth = step.index === -1 ? list.length - 1 : step.index;
      scopes = list.slice(nth, nth + 1);
    } else {
      const next = new Set<Element>();
      for (const scope of scopes) for (const el of runStep(ctx, step, scope)) next.add(el);
      scopes = [...next];
    }
    steps.push({ step, count: scopes.length });
  }
  return { matches: scopes as Element[], steps };
}

interface Ctx {
  text: TextCache;
  hidden: Map<Element, boolean>;
  root: Scope;
}

const isElement = (s: Scope): s is Element => s.nodeType === 1;
const descendants = (s: Scope) => Array.from(s.querySelectorAll('*'));

function runStep(ctx: Ctx, step: Exclude<Step, { kind: 'nth' }>, scope: Scope): Element[] {
  switch (step.kind) {
    case 'role':
      return descendants(scope).filter((el) => matchesRole(ctx, step, el));

    case 'text': {
      // Playwright's text engine checks the scope element itself too
      // (appendElement(root)), unless the scope is the page root.
      const { kind, matcher } = textMatcher(step.value, !!step.exact);
      const result: Element[] = [];
      let lastDidNotMatchSelf: Element | null = null;
      const consider = (el: Element) => {
        if (kind === 'lax' && lastDidNotMatchSelf && lastDidNotMatchSelf.contains(el)) return;
        const m = elementMatchesText(ctx.text, el, matcher);
        if (m === 'none') lastDidNotMatchSelf = el;
        if (m === 'self') result.push(el);
      };
      if (isElement(scope) && scope !== ctx.root) consider(scope);
      for (const el of descendants(scope)) consider(el);
      return result;
    }

    case 'label': {
      const { matcher } = textMatcher(step.value, !!step.exact);
      return descendants(scope).filter((el) => labelsOf(ctx, el).some((l) => matcher(l)));
    }

    case 'placeholder':
    case 'alt':
    case 'title': {
      // internal:attr — raw attribute value, no whitespace normalising:
      // exact → equal; otherwise case-insensitive substring
      const attr = step.kind;
      const wanted = step.value;
      const lower = wanted.toLowerCase();
      return Array.from(scope.querySelectorAll(`[${attr}]`)).filter((el) => {
        const v = el.getAttribute(attr)!;
        return step.exact ? v === wanted : v.toLowerCase().includes(lower);
      });
    }

    case 'testid':
      return Array.from(scope.querySelectorAll('[data-testid]')).filter((el) => el.getAttribute('data-testid') === step.value);

    case 'css': {
      if (scope === ctx.root) checkPageLevelCss(ownerDocument(ctx.root), step.selector, step.span);
      try {
        return Array.from(scope.querySelectorAll(step.selector));
      } catch {
        throw new GymInputError('syntax', say('cssInvalid', { sel: step.selector }), step.span.start, step.span.end);
      }
    }

    case 'filter': {
      if (!isElement(scope)) return [];
      const t = elementText(ctx.text, scope);
      if (step.hasText !== undefined && !textMatcher(step.hasText, false).matcher(t)) return [];
      if (step.hasNotText !== undefined && textMatcher(step.hasNotText, false).matcher(t)) return [];
      return [scope];
    }
  }
}

/** Port of Playwright's queryRole `match`, for the options the gym supports. */
function matchesRole(ctx: Ctx, step: Extract<Step, { kind: 'role' }>, el: Element): boolean {
  if (ariaRole(el) !== step.role) return false;
  if (step.checked !== undefined && ariaChecked(el) !== step.checked) return false;
  if (step.level !== undefined && ariaLevel(el) !== step.level) return false;
  if (step.disabled !== undefined && ariaDisabled(el) !== step.disabled) return false;
  if (isHiddenForAria(el, ctx.hidden)) return false;
  if (step.name !== undefined) {
    const actual = accessibleName(el);
    const wanted = normalizeWhiteSpace(step.name);
    // matchesAttributePart: case-insensitive compares upper-cased strings
    if (step.exact) return actual === wanted;
    return actual.toUpperCase().includes(wanted.toUpperCase());
  }
  return true;
}

/** Port of Playwright's getElementLabels: what getByLabel matches against. */
function labelsOf(ctx: Ctx, el: Element) {
  const ids = el.getAttribute('aria-labelledby');
  if (ids !== null) {
    const rootNode = el.getRootNode() as Document | ShadowRoot;
    const refs = ids
      .split(/\s+/)
      .filter(Boolean)
      .map((id) => rootNode.getElementById(id))
      .filter((e): e is HTMLElement => !!e);
    if (refs.length) return refs.map((r) => elementText(ctx.text, r));
  }
  const ariaLabel = el.getAttribute('aria-label');
  if (ariaLabel !== null && ariaLabel.trim())
    return [{ full: ariaLabel, normalized: normalizeWhiteSpace(ariaLabel), immediate: [ariaLabel] }];
  const isNonHiddenInput = el.nodeName === 'INPUT' && (el as HTMLInputElement).type !== 'hidden';
  if (['BUTTON', 'METER', 'OUTPUT', 'PROGRESS', 'SELECT', 'TEXTAREA'].includes(el.nodeName) || isNonHiddenInput) {
    const labels = (el as HTMLInputElement).labels;
    if (labels) return Array.from(labels).map((l) => elementText(ctx.text, l));
  }
  return [];
}

/**
 * A page-level CSS selector that would match <html>, <head> or <body> in a
 * real page cannot be reproduced here (the mock page has none of them), so
 * it is refused rather than silently giving a different answer. Checked
 * against an empty real document.
 */
function checkPageLevelCss(doc: Document, selector: string, span: { start: number; end: number }) {
  const blank = doc.implementation.createHTMLDocument('');
  let hits: Element[];
  try {
    hits = Array.from(blank.querySelectorAll(selector));
  } catch {
    throw new GymInputError('syntax', say('cssInvalid', { sel: selector }), span.start, span.end);
  }
  const structural = hits.find((e) => ['HTML', 'HEAD', 'BODY', 'TITLE'].includes(e.nodeName));
  if (structural)
    throw new GymInputError('unsupported', say('cssRoot', { tag: `<${structural.nodeName.toLowerCase()}>` }), span.start, span.end);
}

function ownerDocument(s: Scope): Document {
  return s.nodeType === 9 ? (s as Document) : (s as Element | ShadowRoot).ownerDocument;
}
