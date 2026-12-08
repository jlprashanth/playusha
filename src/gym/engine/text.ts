/**
 * Text matching, ported from Playwright 1.65.2's injected script
 * (packages/injected/src/selectorUtils.ts: normalizeWhiteSpace,
 * elementText, elementMatchesText, createTextMatcher). Kept as close to
 * the original as possible; differences are only TypeScript.
 */

export function normalizeWhiteSpace(text: string): string {
  return text.replace(/[​­]/g, '').trim().replace(/\s+/g, ' ');
}

export interface ElementText {
  full: string;
  normalized: string;
  immediate: string[];
}

/** One cache per evaluation, like Playwright's `_cacheText`. */
export type TextCache = Map<Element | ShadowRoot, ElementText>;

export function shouldSkipForTextMatching(element: Element): boolean {
  const document = element.ownerDocument;
  return (
    element.nodeName === 'SCRIPT' ||
    element.nodeName === 'NOSCRIPT' ||
    element.nodeName === 'STYLE' ||
    (!!document.head && document.head.contains(element))
  );
}

export function elementText(cache: TextCache, root: Element | ShadowRoot): ElementText {
  let value = cache.get(root);
  if (value === undefined) {
    value = { full: '', normalized: '', immediate: [] };
    if (!(root.nodeType === 1 && shouldSkipForTextMatching(root as Element))) {
      let currentImmediate = '';
      const input = root as HTMLInputElement;
      if (root.nodeName === 'INPUT' && (input.type === 'submit' || input.type === 'button' || input.type === 'reset')) {
        value = { full: input.value, normalized: normalizeWhiteSpace(input.value), immediate: [input.value] };
      } else {
        for (let child = root.firstChild; child; child = child.nextSibling) {
          if (child.nodeType === 3 /* TEXT_NODE */) {
            value.full += child.nodeValue || '';
            currentImmediate += child.nodeValue || '';
          } else if (child.nodeType === 8 /* COMMENT_NODE */) {
            continue;
          } else {
            if (currentImmediate) value.immediate.push(currentImmediate);
            currentImmediate = '';
            if (child.nodeType === 1 /* ELEMENT_NODE */) value.full += elementText(cache, child as Element).full;
          }
        }
        if (currentImmediate) value.immediate.push(currentImmediate);
        const shadow = (root as Element).shadowRoot;
        if (shadow) value.full += elementText(cache, shadow).full;
        if (value.full) value.normalized = normalizeWhiteSpace(value.full);
      }
    }
    cache.set(root, value);
  }
  return value;
}

export type TextMatcher = (t: ElementText) => boolean;

/**
 * The matcher Playwright builds for internal:text / internal:label /
 * internal:has-text from a getBy… string (`internal` = true):
 * exact → whole normalised text, case-sensitive ("strict" kind);
 * otherwise → normalised, case-insensitive substring ("lax" kind).
 */
export function textMatcher(text: string, exact: boolean): { kind: 'strict' | 'lax'; matcher: TextMatcher } {
  const selector = normalizeWhiteSpace(text);
  if (exact) return { kind: 'strict', matcher: (t) => t.normalized === selector };
  const lower = selector.toLowerCase();
  return { kind: 'lax', matcher: (t) => t.normalized.toLowerCase().includes(lower) };
}

export function elementMatchesText(cache: TextCache, element: Element, matcher: TextMatcher): 'none' | 'self' | 'selfAndChildren' {
  if (shouldSkipForTextMatching(element)) return 'none';
  if (!matcher(elementText(cache, element))) return 'none';
  for (let child = element.firstChild; child; child = child.nextSibling) {
    if (child.nodeType === 1 && matcher(elementText(cache, child as Element))) return 'selfAndChildren';
  }
  if (element.shadowRoot && matcher(elementText(cache, element.shadowRoot))) return 'selfAndChildren';
  return 'self';
}
