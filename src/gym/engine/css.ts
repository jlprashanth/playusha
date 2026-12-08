/**
 * Just enough CSS structure to reproduce how Playwright evaluates CSS:
 * split a selector list on its top-level commas, and a complex selector into
 * its compound parts. Respects quotes, escapes, () and [].
 *
 * This never decides what a selector MATCHES — the browser does that, via
 * querySelectorAll/matches. It only lets the gym apply Playwright's scoping
 * rules around the browser's own matching.
 */

function scan(sel: string, onTopLevel: (c: string, i: number) => boolean | void): void {
  let depth = 0;
  let quote: string | null = null;
  for (let i = 0; i < sel.length; i++) {
    const c = sel[i];
    if (c === '\\') {
      i++;
      continue;
    }
    if (quote) {
      if (c === quote) quote = null;
      continue;
    }
    if (c === '"' || c === "'") quote = c;
    else if (c === '(' || c === '[') depth++;
    else if (c === ')' || c === ']') depth--;
    else if (depth === 0 && onTopLevel(c, i) === false) return;
  }
}

/** 'a, b > c' → ['a', 'b > c'] */
export function splitSelectorList(sel: string): string[] {
  const parts: string[] = [];
  let start = 0;
  scan(sel, (c, i) => {
    if (c === ',') {
      parts.push(sel.slice(start, i).trim());
      start = i + 1;
    }
  });
  parts.push(sel.slice(start).trim());
  return parts;
}

/** 'ul > li.card  button' → ['ul', 'li.card', 'button'] (combinators dropped) */
export function compounds(complex: string): string[] {
  const out: string[] = [];
  let current = '';
  let last = 0;
  scan(complex, (c, i) => {
    if (/\s|>|\+|~/.test(c)) {
      current += complex.slice(last, i);
      if (current.trim()) out.push(current.trim());
      current = '';
      last = i + 1;
    }
  });
  current += complex.slice(last);
  if (current.trim()) out.push(current.trim());
  return out;
}

/**
 * Playwright's CSS engine never lets the scope element, or anything outside
 * it, match any part of a chained selector (InjectedScript `_matchesSimple`:
 * `if (element === context.scope) return false`, and parent/sibling walks
 * stop at the scope). Prefixing every selector in the list with `:scope `
 * gives the browser exactly that rule.
 */
export function scopedSelector(sel: string): string {
  return splitSelectorList(sel)
    .map((s) => `:scope ${s}`)
    .join(', ');
}
