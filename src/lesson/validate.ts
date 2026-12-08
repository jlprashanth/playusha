import type { Bi, CodeCheck } from '../content/types';

/**
 * Normalises typed code so that phone keyboards and small style differences
 * don't count against her. CodeCheck regexes are written against this form:
 *
 * - iOS smart quotes (‘ ’ “ ”) and double quotes (") become '
 * - a backtick string WITHOUT `${` becomes a '…' string (it means the same
 *   thing); a template literal WITH `${…}` keeps its backticks, so a lesson
 *   can ask for one and match it
 * - iOS smart dashes (— –) become -- (iOS turns "--headed" into "—headed")
 * - runs of spaces/tabs become one space; spaces around newlines are trimmed
 * - trailing semicolons are dropped from each line
 * - leading "$ " or "> " prompts (copied from docs) are dropped
 */
export function normalise(input: string): string {
  const quoted = input
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u00B4]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, "'")
    .replace(/"/g, "'");
  return normaliseBackticks(quoted)
    .replace(/[\u2014\u2013]/g, '--')
    .replace(/\u00A0/g, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/^[$>] /gm, '')
    .replace(/;+$/gm, '')
    .trim();
}

/**
 * Scans for backtick strings. One with no `${` is a plain string, so its
 * backticks become ' like every other quote style. One with `${…}` is a real
 * template literal and is kept verbatim. An unclosed backtick becomes ', as
 * before, so a half-typed answer still gets a useful "almost".
 */
function normaliseBackticks(s: string): string {
  let out = '';
  let i = 0;
  while (i < s.length) {
    if (s[i] !== '`') {
      out += s[i++];
      continue;
    }
    const end = closingBacktick(s, i + 1);
    if (end === -1) {
      out += "'" + s.slice(i + 1);
      break;
    }
    const body = s.slice(i + 1, end);
    out += body.includes('${') ? s.slice(i, end + 1) : `'${body}'`;
    i = end + 1;
  }
  return out;
}

/** Index of the backtick closing a template that starts at `from`, or -1. Skips escapes and `${…}` bodies. */
function closingBacktick(s: string, from: number): number {
  let depth = 0;
  for (let i = from; i < s.length; i++) {
    const c = s[i];
    if (c === '\\') i++;
    else if (depth === 0 && c === '`') return i;
    else if (c === '$' && s[i + 1] === '{') {
      depth++;
      i++;
    } else if (depth > 0 && c === '{') depth++;
    else if (depth > 0 && c === '}') depth--;
  }
  return -1;
}

export type CheckResult = { result: 'empty' } | { result: 'pass' } | { result: 'almost'; say: Bi | null };

/** `say: null` means "use the generic almost message". */
export function checkCode(input: string, check: CodeCheck): CheckResult {
  const n = normalise(input);
  if (!n) return { result: 'empty' };
  if (check.accept.some((re) => matches(re, n))) return { result: 'pass' };
  const near = check.almost.find((a) => matches(a.when, n));
  return { result: 'almost', say: near ? near.say : check.otherwise };
}

function matches(re: RegExp, s: string): boolean {
  re.lastIndex = 0; // guard against /g regexes keeping state
  return re.test(s);
}
