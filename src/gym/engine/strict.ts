/**
 * Playwright's strict-mode error, as text. Ported from Playwright 1.65.2's
 * InjectedScript (previewNode, strictModeViolationError).
 *
 * The one deliberate difference: real Playwright appends " aka <a suggested
 * locator>" to every line. The gym does not compute those suggestions (it
 * would have to re-implement Playwright's locator generator, and a made-up
 * suggestion would be worse than none), and the UI says so under the error.
 * The parity test strips the "aka" parts and compares the rest exactly.
 */

const AUTO_CLOSING = new Set(['AREA', 'BASE', 'BR', 'COL', 'COMMAND', 'EMBED', 'HR', 'IMG', 'INPUT', 'KEYGEN', 'LINK', 'MENUITEM', 'META', 'PARAM', 'SOURCE', 'TRACK', 'WBR']);
const BOOLEAN_ATTRS = new Set(['checked', 'selected', 'disabled', 'readonly', 'multiple']);

function trimWithEllipsis(input: string, cap: number): string {
  if (input.length <= cap) return input;
  const chars = [...input];
  if (chars.length > cap) return chars.slice(0, cap - 1).join('') + '…';
  return chars.join('');
}

function oneLine(s: string): string {
  return s.replace(/\n/g, '↵').replace(/\t/g, '⇆');
}

export function previewNode(element: Element): string {
  const attrs: string[] = [];
  for (let i = 0; i < element.attributes.length; i++) {
    const { name, value } = element.attributes[i];
    if (name === 'style') continue;
    if (!value && BOOLEAN_ATTRS.has(name)) attrs.push(` ${name}`);
    else attrs.push(` ${name}="${value}"`);
  }
  attrs.sort((a, b) => a.length - b.length);
  const attrText = trimWithEllipsis(attrs.join(''), 500);
  const tag = element.nodeName.toLowerCase();
  if (AUTO_CLOSING.has(element.nodeName)) return oneLine(`<${tag}${attrText}/>`);
  const children = element.childNodes;
  let onlyText = false;
  if (children.length <= 5) {
    onlyText = true;
    for (let i = 0; i < children.length; i++) onlyText = onlyText && children[i].nodeType === 3;
  }
  const text = onlyText ? element.textContent || '' : children.length ? '…' : '';
  return oneLine(`<${tag}${attrText}>${trimWithEllipsis(text, 50)}</${tag}>`);
}

/** Playwright lists at most 10 matches, then "...". */
export const STRICT_LIST_MAX = 10;

export function strictModeError(locatorText: string, matches: Element[]): string {
  const lines = matches.slice(0, STRICT_LIST_MAX).map((el, i) => `\n    ${i + 1}) ${previewNode(el)}`);
  if (lines.length < matches.length) lines.push('\n    ...');
  return `strict mode violation: ${locatorText} resolved to ${matches.length} elements:${lines.join('')}`;
}
