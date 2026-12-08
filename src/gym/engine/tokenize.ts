import { say } from './messages';
import { GymInputError } from './errors';

/**
 * Hand-written scanner for the tiny slice of JavaScript a locator needs.
 * Every token keeps its [start, end) offsets so errors can point at the
 * exact spot in what she typed.
 */
export type Token =
  | { type: 'ident'; value: string; start: number; end: number }
  | { type: 'number'; value: number; raw: string; start: number; end: number }
  | { type: 'string'; value: string; quote: string; start: number; end: number }
  | { type: 'regex'; raw: string; start: number; end: number }
  | { type: 'punct'; value: '.' | '(' | ')' | '{' | '}' | ',' | ':' | ';'; start: number; end: number }
  | { type: 'eof'; start: number; end: number };

/**
 * Quote families. iOS keyboards type smart quotes, and the rest of the app
 * already accepts them, so an opening quote may close with any member of
 * its family (e.g. ‘button' or 'button’).
 */
const SINGLE = new Set(["'", '‘', '’', '‚', '‛']);
const DOUBLE = new Set(['"', '“', '”', '„']);

const ESCAPES: Record<string, string> = { n: '\n', t: '\t', r: '\r', '0': '\0' };

const isIdentStart = (c: string) => /[A-Za-z_$]/.test(c);
const isIdentPart = (c: string) => /[A-Za-z0-9_$]/.test(c);
const isDigit = (c: string) => c >= '0' && c <= '9';

export function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  /** A `/` is a regex only where a value can start (not after a value). */
  const valueCanStart = () => {
    const prev = tokens[tokens.length - 1];
    return !prev || (prev.type === 'punct' && ['(', ',', ':', '{'].includes(prev.value));
  };

  while (i < src.length) {
    const c = src[i];
    if (/\s/.test(c)) {
      i++;
      continue;
    }
    const start = i;

    if (isIdentStart(c)) {
      while (i < src.length && isIdentPart(src[i])) i++;
      tokens.push({ type: 'ident', value: src.slice(start, i), start, end: i });
      continue;
    }

    if (isDigit(c) || (c === '-' && isDigit(src[i + 1] ?? ''))) {
      i++;
      while (i < src.length && (isDigit(src[i]) || src[i] === '.')) i++;
      const raw = src.slice(start, i);
      tokens.push({ type: 'number', value: Number(raw), raw, start, end: i });
      continue;
    }

    if (SINGLE.has(c) || DOUBLE.has(c) || c === '`') {
      const family = SINGLE.has(c) ? SINGLE : DOUBLE.has(c) ? DOUBLE : new Set(['`']);
      let value = '';
      i++;
      let closed = false;
      while (i < src.length) {
        const d = src[i];
        if (d === '\\' && i + 1 < src.length) {
          const e = src[i + 1];
          value += ESCAPES[e] ?? e;
          i += 2;
          continue;
        }
        if (c === '`' && d === '$' && src[i + 1] === '{')
          throw new GymInputError('unsupported', say('template'), i, i + 2);
        if (family.has(d)) {
          closed = true;
          i++;
          break;
        }
        if (d === '\n' && c !== '`') break; // a quote never spans lines; report it as unclosed
        value += d;
        i++;
      }
      if (!closed) throw new GymInputError('syntax', say('unclosedString', { quote: c }), start, start + 1);
      tokens.push({ type: 'string', value, quote: c, start, end: i });
      continue;
    }

    if (c === '/' && valueCanStart()) {
      i++;
      while (i < src.length && src[i] !== '/' && src[i] !== '\n') i += src[i] === '\\' ? 2 : 1;
      if (src[i] === '/') i++;
      while (i < src.length && /[a-z]/i.test(src[i])) i++;
      tokens.push({ type: 'regex', raw: src.slice(start, i), start, end: i });
      continue;
    }

    if ('.(){},:;'.includes(c)) {
      tokens.push({ type: 'punct', value: c as '.', start, end: i + 1 });
      i++;
      continue;
    }

    throw new GymInputError('syntax', say('unexpectedChar', { ch: c }), start, start + 1);
  }
  tokens.push({ type: 'eof', start: src.length, end: src.length });
  return tokens;
}
