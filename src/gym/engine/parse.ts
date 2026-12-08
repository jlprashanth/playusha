import { GymInputError } from './errors';
import { say } from './messages';
import { tokenize, type Token } from './tokenize';

/**
 * Recursive-descent parser for:
 *
 *   Input  := ['await'] 'page' ( '.' Call )+ [';'] EOF
 *   Call   := Ident '(' [ Arg (',' Arg)* [','] ] ')'
 *   Arg    := String | Number | Object
 *   Object := '{' [ Prop (',' Prop)* [','] ] '}'
 *   Prop   := (Ident | String) ':' (String | Number | 'true' | 'false')
 *
 * It only checks SHAPE. Whether a method exists, and what it accepts, is
 * build.ts's job. Every problem becomes a GymInputError with a position.
 */

interface Span {
  start: number;
  end: number;
}
export type Value =
  | ({ type: 'string'; value: string } & Span)
  | ({ type: 'number'; value: number; raw: string } & Span)
  | ({ type: 'bool'; value: boolean } & Span)
  | ({ type: 'object'; props: Prop[] } & Span);
export interface Prop {
  key: string;
  keySpan: Span;
  value: Value;
}
export interface Call {
  name: string;
  nameSpan: Span;
  args: Value[];
  /** From the method name to the closing `)`. */
  span: Span;
}
export interface Parsed {
  calls: Call[];
  pageSpan: Span;
}

/** Method names that start a locator; seeing one first means she left out `page.`. */
const STARTERS = [
  'getByRole',
  'getByText',
  'getByLabel',
  'getByPlaceholder',
  'getByAltText',
  'getByTitle',
  'getByTestId',
  'locator',
];

/** Real Playwright methods whose argument is another locator; not in the gym yet. */
const TAKES_A_LOCATOR = ['and', 'or', 'frameLocator'];

export function parseLocator(src: string): Parsed {
  return new Parser(src).parse();
}

class Parser {
  private tokens: Token[];
  private i = 0;
  constructor(private src: string) {
    this.tokens = tokenize(src);
  }

  private peek(): Token {
    return this.tokens[this.i];
  }
  private next(): Token {
    return this.tokens[this.i++];
  }
  private isPunct(t: Token, v: string): boolean {
    return t.type === 'punct' && t.value === v;
  }
  private fail(kind: 'syntax' | 'unsupported' | 'not-locator', bi: ReturnType<typeof say>, at: Span): never {
    throw new GymInputError(kind, bi, at.start, at.end);
  }
  /** Her own text for a span, shortened for messages. */
  private text(span: Span): string {
    const s = this.src.slice(span.start, span.end).replace(/\s+/g, ' ');
    return s.length > 40 ? s.slice(0, 39) + '…' : s;
  }

  parse(): Parsed {
    let t = this.peek();
    if (t.type === 'eof') this.fail('syntax', say('empty'), t);
    if (t.type === 'ident' && t.value === 'await') {
      this.next();
      t = this.peek();
    }
    if (t.type !== 'ident') this.fail('syntax', say('startWithPage', { name: 'getByRole' }), t);
    if (t.value === 'expect') this.fail('not-locator', say('expectWrapper'), t);
    if (STARTERS.includes(t.value)) this.fail('syntax', say('startWithPage', { name: t.value }), t);
    if (t.value !== 'page') this.fail('syntax', say('variable', { name: t.value }), t);
    const pageTok = this.next();

    const calls: Call[] = [];
    for (;;) {
      const t = this.peek();
      if (!this.isPunct(t, '.')) break;
      this.next();
      calls.push(this.call());
    }

    const last = calls.length ? calls[calls.length - 1].span : pageTok;
    if (this.isPunct(this.peek(), ';')) this.next();
    const end = this.peek();
    if (end.type !== 'eof') {
      if (!calls.length) this.fail('syntax', say('pageAlone'), end);
      if (end.type === 'ident') this.fail('syntax', say('expectedDot', { after: this.text(last) }), end);
      this.fail(
        'syntax',
        say('trailing', { after: this.text(last), extra: this.text({ start: end.start, end: this.src.length }) }),
        { start: end.start, end: this.src.length },
      );
    }
    if (!calls.length) this.fail('syntax', say('pageAlone'), pageTok);
    return { calls, pageSpan: { start: pageTok.start, end: pageTok.end } };
  }

  private call(): Call {
    const nameTok = this.peek();
    if (nameTok.type !== 'ident') this.fail('syntax', say('expectedMethodName'), nameTok);
    this.next();
    const name = nameTok.value;
    const open = this.peek();
    if (!this.isPunct(open, '(')) this.fail('syntax', say('missingParens', { name }), nameTok);
    // These take another locator as their argument; refuse before trying to parse it.
    if (TAKES_A_LOCATOR.includes(name)) this.fail('unsupported', say('unsupportedMethod', { name }), nameTok);
    this.next();

    const args: Value[] = [];
    const unclosed = () => this.fail('syntax', say('unclosedCall', { name }), { start: this.src.length, end: this.src.length });
    if (this.isPunct(this.peek(), ')')) {
      const close = this.next();
      return { name, nameSpan: nameTok, args, span: { start: nameTok.start, end: close.end } };
    }
    for (;;) {
      if (this.peek().type === 'eof') unclosed();
      const v = this.value(name, 'arg');
      args.push(v);
      const t = this.peek();
      if (this.isPunct(t, ',')) {
        this.next();
        if (this.isPunct(this.peek(), ')')) {
          const close = this.next();
          return { name, nameSpan: nameTok, args, span: { start: nameTok.start, end: close.end } };
        }
        continue;
      }
      if (this.isPunct(t, ')')) {
        this.next();
        return { name, nameSpan: nameTok, args, span: { start: nameTok.start, end: t.end } };
      }
      if (t.type === 'eof') unclosed();
      this.fail('syntax', say('expectedCommaOrClose', { after: '`' + this.text(v) + '`' }), t);
    }
  }

  private value(owner: string, where: 'arg' | 'prop'): Value {
    const t = this.peek();
    if (t.type === 'string') {
      this.next();
      return { type: 'string', value: t.value, start: t.start, end: t.end };
    }
    if (t.type === 'number') {
      this.next();
      return { type: 'number', value: t.value, raw: t.raw, start: t.start, end: t.end };
    }
    if (t.type === 'regex') this.fail('unsupported', say('regex'), t);
    if (t.type === 'ident') {
      // filter({ has: page.getByRole(…) }) is real Playwright, just not in the gym yet
      if (where === 'prop' && (owner === 'has' || owner === 'hasNot'))
        this.fail('unsupported', say('unsupportedOption', { name: owner }), t);
      if (t.value !== 'true' && t.value !== 'false') this.fail('syntax', say('unquotedText', { word: t.value }), t);
      this.next();
      return { type: 'bool', value: t.value === 'true', start: t.start, end: t.end };
    }
    if (this.isPunct(t, '{')) return this.object();
    if (t.type === 'eof')
      this.fail('syntax', where === 'prop' ? say('unclosedObject') : say('unclosedCall', { name: owner }), t);
    this.fail('syntax', where === 'prop' ? say('expectedValue', { name: owner }) : say('expectedArg'), t);
  }

  private object(): Value {
    const open = this.next();
    const props: Prop[] = [];
    const done = (close: Token): Value => ({ type: 'object', props, start: open.start, end: close.end });
    if (this.isPunct(this.peek(), '}')) return done(this.next());
    for (;;) {
      const k = this.peek();
      let key: string;
      if (k.type === 'ident' || k.type === 'string') key = k.value;
      else if (this.isPunct(k, ')') || k.type === 'eof') this.fail('syntax', say('unclosedObject'), k);
      else this.fail('syntax', say('expectedPropName'), k);
      this.next();
      if (!this.isPunct(this.peek(), ':')) this.fail('syntax', say('expectedColon', { name: key }), this.peek());
      this.next();
      const v = this.peek();
      if (this.isPunct(v, ',') || this.isPunct(v, '}') || this.isPunct(v, ')'))
        this.fail('syntax', say('expectedValue', { name: key }), v);
      const value = this.value(key, 'prop');
      props.push({ key, keySpan: { start: k.start, end: k.end }, value });
      const t = this.peek();
      if (this.isPunct(t, ',')) {
        this.next();
        if (this.isPunct(this.peek(), '}')) return done(this.next());
        continue;
      }
      if (this.isPunct(t, '}')) return done(this.next());
      if (this.isPunct(t, ')') || t.type === 'eof') this.fail('syntax', say('unclosedObject'), t);
      this.fail('syntax', say('expectedCommaOrBrace', { after: '`' + this.text(value) + '`' }), t);
    }
  }
}
