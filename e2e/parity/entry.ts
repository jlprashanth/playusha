/**
 * Browser-side half of the parity test. Bundled with esbuild and injected
 * into a page whose <body> holds one mock page, exactly as the gym mounts it.
 * Exposes window.__gym for e2e/gym-parity.spec.ts.
 */
import { mockPages } from '../../src/content/gym/pages';
import type { MockPageId } from '../../src/content/types';
import { accessibleName, ariaRole } from '../../src/gym/engine/aria';
import { evaluateLocator, mountMockPage, strictModeError } from '../../src/gym/engine';
import { ARIA_ROLES, CHECKED_ROLES, LEVEL_ROLES } from '../../src/gym/engine/roles';
import { elementText, normalizeWhiteSpace } from '../../src/gym/engine/text';

/** Where the mock page is mounted: document.body (what real Playwright sees) or a shadow root (what the app uses). */
let root: HTMLElement | ShadowRoot = document.body;
const all = () => Array.from(root.querySelectorAll('*'));
const indexOf = (el: Element) => all().indexOf(el);

const q = (s: string) => JSON.stringify(s);
const firstWord = (s: string) => s.split(' ')[0];

function mount(id: MockPageId, mode: 'body' | 'shadow' = 'body'): string[] {
  if (mode === 'shadow') {
    const host = document.createElement('div');
    document.body.append(host);
    root = host.attachShadow({ mode: 'open' });
    // the app styles the shadow root with a constructable stylesheet, not a <style> element
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(mockPages[id].css);
    root.adoptedStyleSheets = [sheet];
  } else root = document.body;
  const { anchors } = mountMockPage(root, mockPages[id].html);
  return [...anchors.keys()];
}

type RunResult =
  | { ok: true; indices: number[]; text: string; strict: string | null }
  | { ok: false; kind: string; message: string };

function run(src: string): RunResult {
  const r = evaluateLocator(root, src);
  if (!r.ok) return { ok: false, kind: r.kind, message: r.message.en };
  const m = r.resolution.matches;
  return { ok: true, indices: m.map(indexOf), text: r.text, strict: m.length > 1 ? strictModeError(r.text, m) : null };
}

/** Every locator worth comparing on the current page, generated from its DOM. */
function corpus(): string[] {
  const out = new Set<string>();
  const add = (s: string) => out.add(s);
  const els = all();
  const cache = new Map();

  // Every role Playwright knows (document is refused by the gym)
  for (const role of ARIA_ROLES) if (role !== 'document') add(`page.getByRole(${q(role)})`);

  const presentRoles = new Set<string>();
  for (const el of els) {
    const role = ariaRole(el);
    if (!role || role === 'document') continue;
    presentRoles.add(role);
    const name = accessibleName(el);
    if (name) {
      add(`page.getByRole(${q(role)}, { name: ${q(name)}, exact: true })`);
      add(`page.getByRole(${q(role)}, { name: ${q(name)} })`);
      add(`page.getByRole(${q(role)}, { name: ${q(name.toLowerCase())} })`);
      add(`page.getByRole(${q(role)}, { name: ${q(firstWord(name))} })`);
      add(`page.getByRole(${q(role)}, { name: ${q(firstWord(name))}, exact: true })`);
    }
  }
  for (const role of presentRoles) {
    add(`page.getByRole(${q(role)}, { disabled: true })`);
    add(`page.getByRole(${q(role)}, { disabled: false })`);
    if (CHECKED_ROLES.includes(role)) {
      add(`page.getByRole(${q(role)}, { checked: true })`);
      add(`page.getByRole(${q(role)}, { checked: false })`);
    }
    if (LEVEL_ROLES.includes(role)) for (const level of [1, 2, 3]) add(`page.getByRole(${q(role)}, { level: ${level} })`);
  }

  // Text: every element's own text, whole and first word, exact and not
  for (const el of els) {
    const t = elementText(cache, el).normalized;
    if (!t || t.length > 80) continue;
    add(`page.getByText(${q(t)})`);
    add(`page.getByText(${q(t)}, { exact: true })`);
    add(`page.getByText(${q(t.toLowerCase())})`);
    add(`page.getByText(${q(firstWord(t))})`);
    add(`page.getByText(${q(firstWord(t))}, { exact: true })`);
  }

  // Names from every source an element has, so a name the gym fails to
  // compute (but Playwright does) still gets compared
  for (const el of els) {
    const role = ariaRole(el);
    if (!role || role === 'document') continue;
    const sources = [
      elementText(cache, el).normalized,
      el.getAttribute('aria-label'),
      el.getAttribute('placeholder'),
      el.getAttribute('title'),
      el.getAttribute('alt'),
      ...Array.from((el as HTMLInputElement).labels ?? []).map((l) => normalizeWhiteSpace(l.textContent ?? '')),
    ];
    for (const v of sources) if (v && v.length <= 80) add(`page.getByRole(${q(role)}, { name: ${q(v)}, exact: true })`);
  }

  // Labels: <label> text and aria-label values
  for (const el of els) {
    const v = el.nodeName === 'LABEL' ? normalizeWhiteSpace(el.textContent ?? '') : el.getAttribute('aria-label');
    if (!v) continue;
    add(`page.getByLabel(${q(v)})`);
    add(`page.getByLabel(${q(v)}, { exact: true })`);
    add(`page.getByLabel(${q(firstWord(v))})`);
    add(`page.getByLabel(${q(v.toLowerCase())})`);
  }

  // Attributes
  const attrMethods = { placeholder: 'getByPlaceholder', alt: 'getByAltText', title: 'getByTitle' } as const;
  for (const el of els) {
    for (const [attr, method] of Object.entries(attrMethods)) {
      const v = el.getAttribute(attr);
      if (!v) continue;
      add(`page.${method}(${q(v)})`);
      add(`page.${method}(${q(v)}, { exact: true })`);
      add(`page.${method}(${q(firstWord(v))})`);
      add(`page.${method}(${q(v.toUpperCase())})`);
    }
    const id = el.getAttribute('data-testid');
    if (id) {
      add(`page.getByTestId(${q(id)})`);
      add(`page.getByTestId(${q(id.slice(0, -1))})`);
    }
  }

  // CSS: tags, classes, ids present on the page
  for (const el of els) {
    add(`page.locator(${q(el.localName)})`);
    for (const c of el.classList) add(`page.locator(${q('.' + c)})`);
    if (el.id) add(`page.locator(${q('#' + el.id)})`);
  }

  return [...out];
}

declare global {
  interface Window {
    __gym: { mount: typeof mount; run: typeof run; corpus: typeof corpus };
  }
}
window.__gym = { mount, run, corpus };
