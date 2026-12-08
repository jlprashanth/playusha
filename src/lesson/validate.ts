import type { Bi, CodeCheck } from '../content/types';

/**
 * Normalises typed code so that phone keyboards and small style differences
 * don't count against her. CodeCheck regexes are written against this form:
 *
 * - iOS smart quotes (‘ ’ “ ”) and all quote styles (" `) become '
 * - iOS smart dashes (— –) become -- (iOS turns "--headed" into "—headed")
 * - runs of spaces/tabs become one space; spaces around newlines are trimmed
 * - trailing semicolons are dropped from each line
 * - leading "$ " or "> " prompts (copied from docs) are dropped
 */
export function normalise(input: string): string {
  return input
    .replace(/[\u2018\u2019\u201A\u201B\u2032\u00B4]/g, "'")
    .replace(/[\u201C\u201D\u201E\u2033]/g, "'")
    .replace(/["`]/g, "'")
    .replace(/[\u2014\u2013]/g, '--')
    .replace(/\u00A0/g, ' ')
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+/g, ' ')
    .replace(/ *\n */g, '\n')
    .replace(/^[$>] /gm, '')
    .replace(/;+$/gm, '')
    .trim();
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
