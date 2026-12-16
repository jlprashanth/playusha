/**
 * Content types for Playusha.
 *
 * Everything a learner reads lives in data files under src/content/modules/
 * and is typed by these interfaces. App code never imports a specific module.
 * See README.md → "Content architecture" for the authoring guide.
 */

export type Lang = 'en' | 'te';

/**
 * Every piece of learner-facing prose, in both languages. Both fields are
 * required, so the compiler rejects a lesson that is missing Tenglish.
 *
 * - `en`: plain English.
 * - `te`: Tenglish, meaning Telugu written in Roman script, casual and spoken, like a
 *   friend explaining over chai.
 * - In BOTH, technical terms stay in English: locator, await, assertion,
 *   async, fixture, strict mode, test, config, terminal, etc.
 * - Inline markup: `code` and **bold**. Nothing else.
 */
export interface Bi {
  en: string;
  te: string;
}

export interface Module {
  /** Stable id, e.g. 'm01-setup'. Progress is stored against lesson ids, so never rename. */
  id: string;
  /** 1..n. Sets the order on the home screen and the unlock sequence. */
  number: number;
  title: Bi;
  /** One line shown on the home card. */
  summary: Bi;
  /** Empty array = "coming soon". Metadata only: the steps load on demand. */
  lessons: LessonRef[];
}

/** What the home and module screens need about a lesson. Always in the main bundle. */
export interface LessonMeta {
  /** Stable id, e.g. 'm01-l03-anatomy'. Never rename once published. */
  id: string;
  title: Bi;
  /** Rough time, shown as "about N min". */
  minutes: number;
}

/** What a lesson file exports: the steps. Loaded only when she opens the lesson. */
export interface LessonBody {
  /** The fixed 5-step loop. A tuple, so the order is enforced by the type system. */
  loop: [ShowStep, PredictStep, DoStep, SayItBackStep, RealTaskStep];
}

/** A lesson as listed in its module's index.ts: metadata plus a lazy loader for the body. */
export interface LessonRef extends LessonMeta {
  load: () => Promise<{ default: LessonBody }>;
}

/** A lesson with its steps loaded (see `loadLesson`). */
export interface Lesson extends LessonMeta, LessonBody {}

export type LoopStep = Lesson['loop'][number];
export type StepKind = LoopStep['kind'];

export interface CodeSnippet {
  /** 'text' is for terminal output, folder listings and similar. */
  lang: 'ts' | 'java' | 'bash' | 'text';
  /** Code is never translated. Keep comments in English. */
  code: string;
  filename?: string;
  /** Wrap long lines instead of scrolling sideways. For spoken answers written as prose (Module 12). */
  wrap?: boolean;
}

/* ------------------------------------------------------------------ */
/* 1. Show: one concept, 7 sentences maximum.                          */
/* ------------------------------------------------------------------ */
export interface ShowStep {
  kind: 'show';
  /** At most 7 sentences of at most 30 words each (the content checker enforces both). */
  body: Bi;
  code?: CodeSnippet;
  /** Optional side-by-side: what she knows from Selenium and the Playwright way. */
  selenium?: { java: CodeSnippet; playwright: CodeSnippet; note: Bi };
}

/* ------------------------------------------------------------------ */
/* 2. Predict: she commits to a free-text guess BEFORE any explanation. */
/* ------------------------------------------------------------------ */
export interface PredictStep {
  kind: 'predict';
  /** "What will this code do?", asked before anything is explained. */
  question: Bi;
  code?: CodeSnippet;
  /** Optional nudge if she can't even start a guess. Never gives the answer. */
  nudge?: Bi;
  /** What actually happens. Hidden until she submits her prediction. */
  reveal: Bi;
}

/* ------------------------------------------------------------------ */
/* 3. Do: she produces something, validated in-app.                    */
/*                                                                     */
/* RULE: the Do step must require a DECISION, not recall. If the       */
/* answer appears verbatim in this lesson's Show step, it is recall and */
/* `npm run check:content` fails. Change something: a different         */
/* browser, a broken setup to diagnose, a bug to find.                  */
/* ------------------------------------------------------------------ */

/** Graduated hints: a nudge, then a bigger hint, then the answer with an explanation. */
export type Hints = [
  nudge: Bi,
  bigger: Bi,
  answer: {
    /**
     * For write/fix tasks: the answer code. It must pass `check`.
     * For locate tasks: one working locator. It must match `target` exactly.
     * (Both are verified by the content checker.)
     */
    code?: string;
    /** For choose tasks, or extra words. */
    text?: Bi;
    /** Why this is the answer. */
    why: Bi;
  },
];

interface DoBase {
  kind: 'do';
  /** What she has to do. */
  prompt: Bi;
  /**
   * Author-facing only (not shown): the decision she has to make that was
   * not handed to her in the Show step. Forces authors to design for thinking.
   */
  decision: string;
  hints: Hints;
  /** Shown when she gets it. Calm, specific, with no exclamation marks. */
  success: Bi;
}

export interface CodeCheck {
  /** Any match passes. Input is normalised first (see lesson/validate.ts). */
  accept: RegExp[];
  /** Known near-misses with a specific pointer, checked in order before `otherwise`. */
  almost: { when: RegExp; say: Bi }[];
  /** Generic "almost — look at this part again" pointer. */
  otherwise: Bi;
}

/** She writes code or a command from scratch. */
export interface DoWrite extends DoBase {
  task: 'write';
  /** Read-only material to decide from: code, terminal output, a config. */
  context?: CodeSnippet;
  /** Language of her answer, for the editor font and placeholder. */
  /** 'text' is prose, such as a spoken interview answer: a plain text box, not code. */
  answerLang: 'ts' | 'bash' | 'text';
  placeholder?: string;
  check: CodeCheck;
}

/** She edits broken code. The editor starts with `buggy` in it. */
export interface DoFix extends DoBase {
  task: 'fix';
  /** Read-only material to decide from, such as the terminal output the bug produced. */
  context?: CodeSnippet;
  buggy: CodeSnippet;
  check: CodeCheck;
}

/** She picks one option. Every option explains itself when chosen. */
export interface DoChoose extends DoBase {
  task: 'choose';
  context?: CodeSnippet;
  options: { label: Bi; correct: boolean; feedback: Bi }[];
}

/**
 * She types a Playwright locator; the locator gym runs it against a mock page
 * and judges it on WHAT IT MATCHED, never on how it was written. Any locator
 * that matches exactly the target elements passes.
 *
 * - `target`: anchor names (`data-gym="…"` in the mock page HTML). The
 *   anchors are removed before her locator runs, so it can never see them.
 * - `use`: how the locator will be used, shown to her as context.
 *   'act'   → `await <locator>.click()`: exactly one target; strict mode applies.
 *   'count' → `await expect(<locator>).toHaveCount(n)`: several targets; no strict mode.
 * - `hints[2].code`: ONE locator that works, as a teaching example. The
 *   content checker runs it and fails if it does not match `target` exactly.
 */
export interface DoLocate extends DoBase {
  task: 'locate';
  page: MockPageId;
  target: string[];
  use: 'act' | 'count';
  /**
   * More locators that must also pass. Optional; the content checker, the unit
   * tests and the parity test run each one, exactly as they do for practice.
   */
  alsoWorks?: string[];
}

export type DoStep = DoWrite | DoFix | DoChoose | DoLocate;

/* ------------------------------------------------------------------ */
/* Locator gym: mock pages and standalone practice challenges.         */
/* ------------------------------------------------------------------ */

export type MockPageId = 'login' | 'products' | 'orders';

/**
 * A mock page: plain HTML plus scoped CSS, rendered in a shadow root.
 * Rules (checked by the content checker): no hidden elements, no <style> or
 * <script> in the HTML, every `data-gym` anchor unique.
 */
export interface MockPage {
  id: MockPageId;
  /** Shown above the page, e.g. "Acme Cloud · Sign in". */
  title: Bi;
  html: string;
  css: string;
}

/** A gym challenge on the standalone Practice screen, open at any time. */
export interface PracticeChallenge {
  /** Stable id, used in the URL: #/practice/<id>. */
  id: string;
  title: Bi;
  do: DoLocate;
}

/* ------------------------------------------------------------------ */
/* 4. Say it back: free text in her own words. Never graded.          */
/* ------------------------------------------------------------------ */
export interface SayItBackStep {
  kind: 'sayItBack';
  /** "In your own words, why…" */
  prompt: Bi;
  /** Optional sentence starter, used as placeholder text. */
  starter?: Bi;
  /** Revealed only after she submits. */
  modelAnswer: Bi;
  /** "Did yours touch on…?" She ticks these herself. Nothing is recorded as a score. */
  keyIdeas: Bi[];
}

/* ------------------------------------------------------------------ */
/* 5. Real task: something small to run in VS Code.                   */
/* ------------------------------------------------------------------ */
export interface RealTaskStep {
  kind: 'realTask';
  intro: Bi;
  /** Each command or code snippet gets a copy button. */
  steps: { text: Bi; command?: string; code?: CodeSnippet }[];
  /** "You should see…" */
  expect: Bi;
  /** Common problems and what to do. */
  ifStuck?: { symptom: Bi; fix: Bi }[];
}
