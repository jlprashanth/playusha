import { computeAccessibleName, getRole } from 'dom-accessibility-api';
import { normalizeWhiteSpace } from './text';
import { CHECKED_ROLES, DISABLED_ROLES, LEVEL_ROLES } from './roles';

/**
 * Role and accessible name come from dom-accessibility-api, the library
 * testing-library uses. Everything Playwright layers on top (hidden-for-aria,
 * checked, disabled, level) is ported from Playwright 1.65.2's roleUtils.ts.
 *
 * WHERE THIS WRAPPER CORRECTS dom-accessibility-api, it says so below, with
 * the parity-test case that found the difference. The parity test
 * (e2e/gym-parity.spec.ts) runs real Playwright on every mock page and fails
 * if the two ever disagree.
 */

function styleOf(el: Element): CSSStyleDeclaration | undefined {
  const view = el.ownerDocument.defaultView;
  return view ? view.getComputedStyle(el) : undefined;
}

export function ariaRole(el: Element): string | null {
  // Corrections apply to IMPLICIT roles only; an explicit role="…" goes to
  // dom-accessibility-api unchanged.
  if (!el.hasAttribute('role')) {
    switch (el.nodeName) {
      // CORRECTION 1. Playwright maps <p> to 'paragraph' (ARIA 1.3);
      // dom-accessibility-api gives no role. Parity: getByRole('paragraph').
      case 'P':
        return 'paragraph';
      // CORRECTION 2. Playwright gives <form> the 'form' role only when it has
      // an explicit accessible name (aria-label / aria-labelledby);
      // dom-accessibility-api always does. Parity: getByRole('form').
      case 'FORM':
        return el.hasAttribute('aria-label') || el.hasAttribute('aria-labelledby') ? 'form' : null;
      // CORRECTION 3. Playwright treats <input type=password> as 'textbox';
      // dom-accessibility-api gives no role. Parity: getByRole('textbox').
      case 'INPUT':
        if ((el as HTMLInputElement).type === 'password') return 'textbox';
        break;
    }
  }
  return getRole(el);
}

/** Input types where Playwright falls back to the placeholder for the name. */
const PLACEHOLDER_NAMED = ['text', 'password', 'number', 'search', 'tel', 'email', 'url'];

export function accessibleName(el: Element): string {
  const view = el.ownerDocument.defaultView!;
  // jsdom (used by the content checker) cannot compute pseudo-element styles
  const supportsPseudo = !/jsdom/i.test(view.navigator?.userAgent ?? '');
  const name = normalizeWhiteSpace(
    computeAccessibleName(el, {
      getComputedStyle: view.getComputedStyle.bind(view),
      computedStyleSupportsPseudoElements: supportsPseudo,
    }),
  );
  if (name) return name;
  // CORRECTION 4. For an unlabelled text-like input or textarea, Playwright
  // uses the title, or failing that the placeholder, as the accessible name;
  // dom-accessibility-api gives ''. Parity:
  // getByRole('searchbox', { name: 'Search products' }).
  const usesPlaceholder =
    (el.nodeName === 'INPUT' && PLACEHOLDER_NAMED.includes((el as HTMLInputElement).type)) || el.nodeName === 'TEXTAREA';
  const unlabelled =
    !el.hasAttribute('aria-labelledby') &&
    !(el.getAttribute('aria-label') ?? '').trim() &&
    !((el as HTMLInputElement).labels?.length);
  if (usesPlaceholder && unlabelled)
    return normalizeWhiteSpace(el.getAttribute('title') || el.getAttribute('placeholder') || '');
  return name;
}

/* ---------- Ported from Playwright: isElementHiddenForAria ---------- */

const IGNORED = ['STYLE', 'SCRIPT', 'NOSCRIPT', 'TEMPLATE'];

export function isHiddenForAria(el: Element, cache: Map<Element, boolean>): boolean {
  if (IGNORED.includes(el.nodeName)) return true;
  const style = styleOf(el);
  if (style?.display === 'contents' && el.nodeName !== 'SLOT') {
    for (let child = el.firstChild; child; child = child.nextSibling) {
      if (child.nodeType === 1 && !isHiddenForAria(child as Element, cache)) return false;
      if (child.nodeType === 3 && (child.nodeValue ?? '').trim()) return false;
    }
    return true;
  }
  const isOptionInsideSelect = el.nodeName === 'OPTION' && !!el.closest('select');
  if (!isOptionInsideSelect && el.nodeName !== 'SLOT' && style) {
    const checkVisibility = (el as Element & { checkVisibility?: () => boolean }).checkVisibility;
    if (typeof checkVisibility === 'function' && !checkVisibility.call(el)) return true;
    if (style.visibility !== 'visible' && style.visibility !== '') return true;
  }
  return displayNoneOrAriaHidden(el, cache);
}

function displayNoneOrAriaHidden(el: Element, cache: Map<Element, boolean>): boolean {
  let hidden = cache.get(el);
  if (hidden === undefined) {
    const style = styleOf(el);
    hidden = !style || style.display === 'none' || (el.getAttribute('aria-hidden') ?? '').toLowerCase() === 'true';
    if (!hidden && el.parentElement) hidden = displayNoneOrAriaHidden(el.parentElement, cache);
    cache.set(el, hidden);
  }
  return hidden;
}

/* ---------- Ported from Playwright: getAriaChecked (allowMixed) ---------- */

export function ariaChecked(el: Element): boolean | 'mixed' {
  const input = el as HTMLInputElement;
  if (el.nodeName === 'INPUT' && input.indeterminate) return 'mixed';
  if (el.nodeName === 'INPUT' && ['checkbox', 'radio'].includes(input.type)) return input.checked;
  if (CHECKED_ROLES.includes(ariaRole(el) ?? '')) {
    const checked = el.getAttribute('aria-checked')?.toLowerCase();
    if (checked === 'true') return true;
    if (checked === 'mixed') return 'mixed';
    return false;
  }
  return false; // Playwright: "error" → false
}

/* ---------- Ported from Playwright: getAriaDisabled ---------- */

export function ariaDisabled(el: Element): boolean {
  return isNativelyDisabled(el) || hasExplicitAriaDisabled(el);
}

function isNativelyDisabled(el: Element): boolean {
  const native = ['BUTTON', 'INPUT', 'SELECT', 'TEXTAREA', 'OPTION', 'OPTGROUP'].includes(el.nodeName);
  if (!native) return false;
  if (el.hasAttribute('disabled')) return true;
  if (el.nodeName === 'OPTION' && el.closest('OPTGROUP[DISABLED]')) return true;
  const fieldset = el.closest('FIELDSET[DISABLED]');
  if (!fieldset) return false;
  const legend = fieldset.querySelector(':scope > LEGEND');
  return !legend || !legend.contains(el);
}

function hasExplicitAriaDisabled(el: Element): boolean {
  if (!DISABLED_ROLES.includes(ariaRole(el) ?? '')) return false;
  for (let e: Element | null = el; e; e = e.parentElement) {
    const attr = (e.getAttribute('aria-disabled') ?? '').toLowerCase();
    if (attr === 'true') return true;
    if (attr === 'false') return false;
  }
  return false;
}

/* ---------- Ported from Playwright: getAriaLevel ---------- */

export function ariaLevel(el: Element): number {
  const native = ({ H1: 1, H2: 2, H3: 3, H4: 4, H5: 5, H6: 6 } as Record<string, number>)[el.nodeName];
  if (native) return native;
  if (LEVEL_ROLES.includes(ariaRole(el) ?? '')) {
    const attr = el.getAttribute('aria-level');
    const value = attr === null ? Number.NaN : Number(attr);
    if (Number.isInteger(value) && value >= 1) return value;
  }
  return 0;
}
