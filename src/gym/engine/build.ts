import type { Bi } from '../../content/types';
import { GymInputError } from './errors';
import { say } from './messages';
import { parseLocator, type Call, type Prop, type Value } from './parse';
import { ARIA_ROLES, CHECKED_ROLES, LEVEL_ROLES } from './roles';
import { closest } from './suggest';

/**
 * Turns the parsed call list into a typed locator, checking every method and
 * option against the gym's subset. Anything outside the subset is refused
 * with a message; nothing is silently approximated.
 */

export interface Span {
  start: number;
  end: number;
}

export type TextKind = 'text' | 'label' | 'placeholder' | 'alt' | 'title';

export type Step =
  | {
      kind: 'role';
      role: string;
      name?: string;
      exact?: boolean;
      level?: number;
      checked?: boolean;
      disabled?: boolean;
      span: Span;
    }
  | { kind: TextKind; value: string; exact?: boolean; span: Span }
  | { kind: 'testid'; value: string; span: Span }
  | { kind: 'css'; selector: string; span: Span }
  | { kind: 'filter'; hasText?: string; hasNotText?: string; span: Span }
  | { kind: 'nth'; method: 'first' | 'last' | 'nth'; index: number; span: Span };

export interface Locator {
  steps: Step[];
}

const TEXT_METHODS: Record<string, TextKind> = {
  getByText: 'text',
  getByLabel: 'label',
  getByPlaceholder: 'placeholder',
  getByAltText: 'alt',
  getByTitle: 'title',
};

/** Methods that only exist on a locator, not on `page`. */
const LOCATOR_ONLY = ['filter', 'first', 'last', 'nth'];

export const GYM_METHODS = ['getByRole', ...Object.keys(TEXT_METHODS), 'getByTestId', 'locator', ...LOCATOR_ONLY];

/** Real Playwright locator methods that the gym does not do yet. */
const NOT_YET = ['and', 'or', 'frameLocator', 'contentFrame', 'describe', 'getByAriaRef'];

/** Actions and queries: valid Playwright, but they come after the locator. */
const ACTIONS = [
  'click', 'dblclick', 'fill', 'type', 'press', 'pressSequentially', 'check', 'uncheck', 'setChecked', 'hover',
  'tap', 'focus', 'blur', 'clear', 'selectOption', 'selectText', 'setInputFiles', 'dragTo', 'dispatchEvent',
  'scrollIntoViewIfNeeded', 'screenshot', 'highlight', 'waitFor', 'count', 'all', 'allTextContents',
  'allInnerTexts', 'textContent', 'innerText', 'innerHTML', 'inputValue', 'getAttribute', 'isVisible',
  'isHidden', 'isEnabled', 'isDisabled', 'isChecked', 'isEditable', 'boundingBox', 'evaluate', 'evaluateAll',
  'evaluateHandle', 'elementHandle', 'elementHandles', 'ariaSnapshot',
];

/** The older element-handle API. */
const ELEMENT_HANDLE = ['$', '$$', '$eval', '$$eval', 'waitForSelector', 'querySelector', 'querySelectorAll'];

/** Common page methods that are not locators. */
const PAGE_METHODS = [
  'goto', 'reload', 'goBack', 'goForward', 'title', 'url', 'content', 'setContent', 'close', 'waitForURL',
  'waitForTimeout', 'waitForLoadState', 'waitForEvent', 'waitForResponse', 'waitForRequest', 'pause',
  'screenshot', 'evaluate', 'keyboard', 'mouse', 'route', 'setViewportSize', 'bringToFront',
];

/** Selenium-ish or tag-ish names people try for a role. */
const ROLE_ALIASES: Record<string, string> = {
  btn: 'button', a: 'link', anchor: 'link', input: 'textbox', text: 'textbox', textfield: 'textbox',
  textarea: 'textbox', h1: 'heading', h2: 'heading', h3: 'heading', header: 'banner', title: 'heading',
  tr: 'row', td: 'cell', th: 'columnheader', li: 'listitem', ul: 'list', ol: 'list', image: 'img',
  select: 'combobox', dropdown: 'combobox', nav: 'navigation', check: 'checkbox',
};

export function buildLocator(src: string): Locator {
  const parsed = parseLocator(src);
  const steps: Step[] = [];
  let afterLocator = false;
  for (const call of parsed.calls) {
    steps.push(buildStep(call, afterLocator));
    afterLocator = true;
  }
  return { steps };
}

function fail(kind: 'syntax' | 'unsupported' | 'not-locator', bi: Bi, at: Span): never {
  throw new GymInputError(kind, bi, at.start, at.end);
}

function buildStep(call: Call, afterLocator: boolean): Step {
  const { name, nameSpan, args, span } = call;

  if (ACTIONS.includes(name) && afterLocator) fail('not-locator', say('action', { name }), nameSpan);
  if (ELEMENT_HANDLE.includes(name)) fail('not-locator', say('elementHandle', { name }), nameSpan);
  if (NOT_YET.includes(name)) fail('unsupported', say('unsupportedMethod', { name }), nameSpan);
  if (!afterLocator && (PAGE_METHODS.includes(name) || ACTIONS.includes(name)))
    fail('not-locator', say('pageMethod', { name }), nameSpan);
  if (!GYM_METHODS.includes(name)) {
    const suggestion = closest(name, GYM_METHODS);
    fail('syntax', suggestion ? say('unknownMethodSuggest', { name, suggestion }) : say('unknownMethod', { name }), nameSpan);
  }
  if (!afterLocator && LOCATOR_ONLY.includes(name)) fail('syntax', say('needsLocator', { name }), nameSpan);

  switch (name) {
    case 'getByRole':
      return roleStep(call);
    case 'getByTestId': {
      const value = stringArg(call, 'an id', "getByTestId('submit')");
      if (args.length > 1) fail('syntax', say('testIdNoOptions'), args[1]);
      return { kind: 'testid', value, span };
    }
    case 'locator': {
      const selector = stringArg(call, 'a CSS selector', "locator('button.primary')");
      if (args.length > 1) fail('unsupported', say('locatorOptions'), args[1]);
      checkCss(selector, args[0]);
      return { kind: 'css', selector, span };
    }
    case 'filter':
      return filterStep(call);
    case 'first':
    case 'last':
      if (args.length) fail('syntax', say('noArgs', { name }), args[0]);
      return { kind: 'nth', method: name, index: name === 'first' ? 0 : -1, span };
    case 'nth': {
      const a = args[0];
      if (!a) fail('syntax', say('nthNotInt'), nameSpan);
      if (a.type !== 'number' || !Number.isInteger(a.value)) fail('syntax', say('nthNotInt'), a);
      if (args.length > 1) fail('syntax', say('argTooMany', { name, count: 'one number' }), args[1]);
      return { kind: 'nth', method: 'nth', index: a.value, span };
    }
    default: {
      const kind = TEXT_METHODS[name];
      const value = stringArg(call, 'some text', `${name}('Welcome')`);
      const opts = options(call, args[1], ['exact']);
      if (args.length > 2) fail('syntax', say('argTooMany', { name, count: 'text and options' }), args[2]);
      return { kind, value, exact: opts.exact, span };
    }
  }
}

function stringArg(call: Call, what: string, example: string): string {
  const a = call.args[0];
  if (!a) fail('syntax', say('argMissing', { name: call.name, what, example }), call.nameSpan);
  if (a.type !== 'string') fail('syntax', say('argNotString', { name: call.name, example }), a);
  return a.value;
}

interface Opts {
  name?: string;
  exact?: boolean;
  level?: number;
  checked?: boolean;
  disabled?: boolean;
  hasText?: string;
  hasNotText?: string;
}

/** Options that are real Playwright but not in the gym yet, per method. */
const OPTIONS_NOT_YET: Record<string, string[]> = {
  getByRole: ['pressed', 'expanded', 'selected', 'includeHidden', 'description'],
  filter: ['has', 'hasNot', 'visible'],
};

function options(call: Call, v: Value | undefined, allowed: (keyof Opts)[]): Opts {
  if (!v) return {};
  if (v.type !== 'object') fail('syntax', say('optionsObject'), v);
  const out: Opts = {};
  const seen = new Set<string>();
  for (const p of v.props) {
    if (seen.has(p.key)) fail('syntax', say('duplicateOption', { name: p.key }), p.keySpan);
    seen.add(p.key);
    if (OPTIONS_NOT_YET[call.name]?.includes(p.key)) fail('unsupported', say('unsupportedOption', { name: p.key }), p.keySpan);
    if (!(allowed as string[]).includes(p.key)) {
      const suggestion = closest(p.key, allowed);
      fail(
        'syntax',
        suggestion
          ? say('unknownOptionSuggest', { fn: call.name, name: p.key, suggestion })
          : say('unknownOption', { fn: call.name, name: p.key, list: allowed.map((a) => `\`${a}\``).join(', ') }),
        p.keySpan,
      );
    }
    setOption(out, p);
  }
  return out;
}

function setOption(out: Opts, p: Prop) {
  const v = p.value;
  switch (p.key) {
    case 'name':
    case 'hasText':
    case 'hasNotText':
      if (v.type !== 'string') fail('syntax', say('optionNotString', { name: p.key }), v);
      out[p.key] = v.value;
      return;
    case 'level':
      if (v.type !== 'number' || !Number.isInteger(v.value)) fail('syntax', say('optionNotLevel'), v);
      out.level = v.value;
      return;
    case 'exact':
    case 'checked':
    case 'disabled':
      if (v.type !== 'bool') fail('syntax', say('optionNotBool', { name: p.key }), v);
      out[p.key] = v.value;
      return;
  }
}

function roleStep(call: Call): Step {
  const role = stringArg(call, 'a role', "getByRole('button')");
  const roleArg = call.args[0];
  if (!(ARIA_ROLES as readonly string[]).includes(role)) {
    const suggestion = ROLE_ALIASES[role.toLowerCase()] ?? closest(role, ARIA_ROLES);
    fail('syntax', suggestion ? say('unknownRoleSuggest', { role, suggestion }) : say('unknownRole', { role }), roleArg);
  }
  if (role === 'document') fail('unsupported', say('documentRole'), roleArg);
  const opts = options(call, call.args[1], ['name', 'exact', 'level', 'checked', 'disabled']);
  if (call.args.length > 2) fail('syntax', say('argTooMany', { name: 'getByRole', count: 'a role and options' }), call.args[2]);

  const optSpan = (key: string) => (call.args[1] as Extract<Value, { type: 'object' }>).props.find((p) => p.key === key)!.keySpan;
  const roleList = (roles: string[]) => roles.map((r) => `'${r}'`).join(', ');
  if (opts.checked !== undefined && !CHECKED_ROLES.includes(role))
    fail('syntax', say('optionRoleOnly', { name: 'checked', roles: roleList(CHECKED_ROLES), role }), optSpan('checked'));
  if (opts.level !== undefined && !LEVEL_ROLES.includes(role))
    fail('syntax', say('optionRoleOnly', { name: 'level', roles: roleList(LEVEL_ROLES), role }), optSpan('level'));

  return {
    kind: 'role',
    role,
    name: opts.name,
    exact: opts.exact,
    level: opts.level,
    checked: opts.checked,
    disabled: opts.disabled,
    span: call.span,
  };
}

function filterStep(call: Call): Step {
  const a = call.args[0];
  if (!a || a.type !== 'object') fail('syntax', say('filterObject'), a ?? call.nameSpan);
  if (call.args.length > 1) fail('syntax', say('argTooMany', { name: 'filter', count: 'one set of options' }), call.args[1]);
  const opts = options(call, a, ['hasText', 'hasNotText']);
  return { kind: 'filter', hasText: opts.hasText, hasNotText: opts.hasNotText, span: call.span };
}

/**
 * Plain CSS only. Playwright's own selector syntax (engines, `>>`, custom
 * pseudo-classes) is refused, and so is anything that depends on <html>,
 * <head> or <body>, which the mock page does not have. Invalid CSS is caught
 * later, by the browser, when the locator runs.
 */
function checkCss(sel: string, at: Value) {
  const s = sel.trim();
  if (!s) fail('syntax', say('argMissing', { name: 'locator', what: 'a CSS selector', example: "locator('button.primary')" }), at);
  const engine = (what: string) => fail('unsupported', say('cssEngine', { sel: s, what }), at);
  if (s.startsWith('//') || s.startsWith('..') || s.startsWith('(//')) engine('XPath');
  const prefix = /^(internal:)?[a-z_-]+(?==)/i.exec(s);
  if (prefix) engine(`\`${prefix[0]}=\``);
  if (/^['"]/.test(s)) engine('a text selector');
  if (s.includes('>>')) engine('`>>`');
  const pseudo = /:(has-text|text-is|text-matches|text|visible|nth-match|right-of|left-of|above|below|near)(?![\w-])/.exec(s);
  if (pseudo) engine(`\`${pseudo[0]}\``);
  const root = /(^|[\s>+~,(])(html|head|body)(?![\w-])/i.exec(s);
  if (root) fail('unsupported', say('cssRoot', { tag: `<${root[2].toLowerCase()}>` }), at);
  const pseudoRoot = /:(root|host|scope)(?![\w-])/.exec(s);
  if (pseudoRoot) fail('unsupported', say('cssRoot', { tag: pseudoRoot[0] }), at);
}
