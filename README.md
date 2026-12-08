# Playusha

A small Progressive Web App that teaches Playwright to a QA engineer who knows Selenium with Java. Every micro-lesson makes her **produce** something rather than just read. Lessons are in English and Tenglish.

Live at **https://jlprashanth.github.io/playusha/**. It installs on iPhone through Share → Add to Home Screen and works offline. There is no backend, no accounts and no analytics. Progress lives in the browser's IndexedDB.

---

## The 5-step loop

Every lesson is exactly these five steps, in this order. The type system enforces the order (`Lesson.loop` is a tuple) and so does the content checker.

| # | Step | What she does | Rule |
|---|---|---|---|
| 1 | **Show** | Reads one concept | 3–4 sentences max. The checker fails anything longer. |
| 2 | **Predict** | Writes a free-text guess about some code | Asked *before* anything is explained. The reveal stays hidden until she submits. |
| 3 | **Do** | Writes code, fixes a bug, or picks an option, and the app checks it | **Must require a decision, not recall** (see below). |
| 4 | **Say it back** | Explains it in her own words | Free text, never auto-graded. The model answer appears only after she submits. |
| 5 | **Real task** | Runs something in VS Code | Exact commands, each with a copy button. |

Steps 2 and 4 are the point of the app. Never turn them into multiple choice.

### The Do step must require a decision, not recall

If the answer appears in the Show step and she only types it back, that is recall. Design the Do step so she has to work something out:

- **Change the situation.** Show uses `--project=chromium`; Do asks for Firefox *and* a visible browser.
- **Diagnose.** Show what a broken setup outputs and ask what's missing.
- **Find the bug** in code she hasn't seen.
- **Choose between two forms** (for example exact text vs. a pattern) based on the situation.

This is enforced in two ways:
1. `DoStep.decision` is a **required** author-facing field. Write one sentence saying what she has to decide. If you can't, the step is recall.
2. `npm run check:content` **fails** if a Do answer appears verbatim in the same lesson's Show step.

---

## Content architecture

Lesson content is completely separate from app code:

```
src/content/
├─ types.ts          ← Module / Lesson / LoopStep types (read this first)
├─ curriculum.ts     ← buildCurriculum(), defineModule(), defineLesson()
├─ index.ts          ← auto-discovers modules with import.meta.glob
└─ modules/
   ├─ 01-setup/
   │  ├─ index.ts    ← module metadata + lesson list
   │  ├─ l1-why-playwright.ts
   │  └─ …
   ├─ 02-reading-errors/index.ts   ← stub: lessons: []
   └─ … 12-interview-prep/index.ts
```

**Adding a module means adding data files, and nothing else.** Every folder in `src/content/modules/` with an `index.ts` that default-exports a `Module` shows up on the home screen, sorted by `number`. No app code imports a specific module.

- **To author Module 2:** add lesson files to `modules/02-reading-errors/` and list them in its `index.ts`. A module with `lessons: []` shows as "Coming soon".
- **To add a 13th module:** create `modules/13-something/index.ts` with `number: 13`.
- **Unlocking:** module N opens once every lesson in module N−1 has *any* status ("got it" **or** "coming back to this"). Coming back never blocks her.

### Bilingual text: `Bi`

All learner-facing prose has type `Bi = { en: string; te: string }`. Both fields are required, so TypeScript rejects a lesson with missing Tenglish.

- `en`: plain, warm English.
- `te`: **Tenglish**, meaning Telugu in Roman script, casual and spoken, like a friend explaining over chai.
- **Technical terms stay English in both:** locator, await, assertion, async, fixture, strict mode, test, config, terminal, project, flag…
- Inline markup: `` `code` `` and `**bold**`. A blank line (`\n\n`) starts a new paragraph. Nothing else is rendered.
- Code (`CodeSnippet.code`) is never translated. Keep code comments in English.

### Annotated lesson skeleton

```ts
import { defineLesson } from '../../curriculum';

export default defineLesson({
  id: 'm02-l01-read-a-timeout',     // stable forever: progress is keyed on it
  title: { en: '…', te: '…' },
  minutes: 10,
  loop: [
    { kind: 'show', body: { en: '3–4 sentences.', te: '…' }, code: { lang: 'ts', code: `…` } },

    { kind: 'predict',
      question: { en: 'What will this do?', te: '…' },
      code: { lang: 'ts', code: `…` },
      nudge: { en: 'Optional push if she cannot start a guess.', te: '…' },
      reveal: { en: 'What actually happens. Hidden until she submits.', te: '…' } },

    { kind: 'do', task: 'write',          // or 'fix' (editor starts with `buggy`) or 'choose'
      decision: 'What she must work out that Show did not hand her.',
      prompt: { en: '…', te: '…' },
      context: { lang: 'text', code: `…` },   // read-only material to decide from
      answerLang: 'bash',
      check: {
        accept: [/^npx playwright test --headed$/],   // against NORMALISED input (below)
        almost: [{ when: /--headless/, say: { en: 'Almost — …', te: 'Daggaraki vachav — …' } }],
        otherwise: { en: 'Almost — look at this part again: …', te: '…' },
      },
      hints: [
        { en: 'nudge', te: '…' },
        { en: 'bigger hint', te: '…' },
        { code: 'npx playwright test --headed', why: { en: 'why this works', te: '…' } },
      ],
      success: { en: 'Calm, specific, with no exclamation marks.', te: '…' } },

    { kind: 'sayItBack',
      prompt: { en: 'In your own words: why…?', te: '…' },
      starter: { en: 'Because…', te: 'Endukante…' },
      modelAnswer: { en: '…', te: '…' },
      keyIdeas: [{ en: 'idea she can tick herself', te: '…' }] },

    { kind: 'realTask',
      intro: { en: '…', te: '…' },
      steps: [{ text: { en: 'Run:', te: 'Run cheyyi:' }, command: 'npx playwright test' }],
      expect: { en: 'You should see…', te: '…' },
      ifStuck: [{ symptom: { en: '…', te: '…' }, fix: { en: '…', te: '…' } }] },
  ],
});
```

### How `check` works

What she types is **normalised** before matching (`src/lesson/validate.ts`), so phone keyboards don't work against her:

- iOS smart quotes `‘ ’ “ ”` and `"` become `'`
- a backtick string with no `${…}` becomes a `'…'` string (it means the same thing); a real template literal with `${…}` **keeps its backticks**, so a lesson can ask for one and match it with `` /`\$\{baseURL\}\/login`/ ``
- iOS smart dashes `—` / `–` become `--` (iOS turns `--headed` into `—headed`)
- runs of spaces collapse to one, spaces around line breaks are removed, trailing `;` is dropped, and a leading `$ ` is dropped

So write `accept` and `almost` regexes against that form: single quotes, single spaces, no semicolons. `accept` is checked first, then each `almost` rule in order, and `otherwise` is the fallback. Each `almost` should point at **the specific part** to look at again.

The content checker verifies that the hint-ladder answer passes `accept`, and that `buggy` code in a fix task does **not**.

---

## Content rules (enforced by `npm run check:content`)

Tone is a hard requirement:

- Never say **"wrong"** (or *tappu* / *galat* / *incorrect*). Use "Almost — look at this part again" / "Daggaraki vachav — ee part inkosari chudu".
- **No scores, percentages, leaderboards or streaks.** Progress is only "got it" / "coming back to this".
- Repeating a lesson is normal. Don't frame it as failure, and don't use "fail" in feedback text.
- Encouraging but not saccharine: no confetti, no "Amazing!!!".
- Graduated hints (nudge, then a bigger hint, then the answer with an explanation) so she is never stuck. Even after the answer is shown, she types it herself.

The checker also enforces: every `Bi` has non-empty `en` and `te`; Show is at most 4 sentences in both languages; the loop runs in order; a choose task has exactly one correct option; the Do answer is not verbatim in Show; and every `DoStep` has a `decision`.

App-chrome strings (buttons, labels) live in `src/i18n/strings.ts` and follow the same rules.

---

## Development

Requires Node 20+.

```bash
npm install
npm run dev             # http://localhost:5173/playusha/
npm run check:content   # content and tone checker
npm run build           # typecheck + production build to dist/
npm run preview         # serve dist/ at http://localhost:4173/playusha/
npm run test:unit       # node:test unit tests in tests/ (normalisation, gym parser/engine)
npm run test:e2e        # Playwright smoke test of the app (iPhone + desktop)
```

The first time you run e2e: `npx playwright install chromium webkit`.

Icons are generated from `public/icon.svg` with `npm run icons`.

### Design

Material 3 Expressive, implemented as design tokens in `src/theme/tokens.css` (colour roles for light and dark, type scale, expressive shape and motion). Components in `src/ui/` are written against the tokens; `@material/web` is not used. The colour roles were generated once from HCT seeds (teal primary, saffron tertiary, warm neutrals) and hard-coded.

### Storage

IndexedDB (`idb`), database `playusha`:

| store | key | value |
|---|---|---|
| `progress` | lessonId | `got-it` / `coming-back` |
| `answers` | `lessonId:step` | her predictions and say-it-back text, shown as "last time you wrote" |
| `resume` | lessonId | which step she was on |
| `settings` | `lang` | `en` / `te` |

---

## Deploy

`.github/workflows/deploy.yml` runs on every push to `main`: it runs `npm ci`, then `check:content`, `test:unit` and `build`, then installs Chromium and runs the e2e tests (`--project=desktop`; the `iphone` project needs WebKit and runs locally), and only then deploys to GitHub Pages.

One-time setup on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The app uses hash routes (`#/l/<lessonId>`), so deep links work on GitHub Pages without a 404 fallback. Vite's `base` is `/playusha/`. If the repository is renamed, change `BASE` in `vite.config.ts`.
