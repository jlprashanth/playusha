# Playusha

**Learn Playwright by doing, not reading. A phone-first course for QA engineers coming from Selenium with Java.**

**Try it: https://jlprashanth.github.io/playusha/** (installs on iPhone via Share → Add to Home Screen)

<table>
  <tr>
    <td width="25%" align="center"><img src="docs/img/welcome.png" alt="How the app works: the five steps of every lesson, each with its icon" width="190"></td>
    <td width="25%" align="center"><img src="docs/img/home.png" alt="The home screen's list of modules, with Module 1 open and the rest locked" width="190"></td>
    <td width="25%" align="center"><img src="docs/img/lesson.png" alt="A lesson's Show step comparing Selenium (Java) and Playwright side by side" width="190"></td>
    <td width="25%" align="center"><img src="docs/img/gym.png" alt="The locator gym showing a strict mode violation with six matching elements outlined and numbered" width="190"></td>
  </tr>
  <tr>
    <td align="center"><sub>Five steps in every lesson</sub></td>
    <td align="center"><sub>Modules, one opens after the last</sub></td>
    <td align="center"><sub>Show: Selenium and Playwright side by side</sub></td>
    <td align="center"><sub>Locator gym: a strict-mode violation, every match numbered</sub></td>
  </tr>
</table>

## What makes it different

- **You produce something at every step.** Each lesson is five steps (Show, Predict, Do, Say it back, Real task), and three of them ask you to write, not read.
- **Predict comes before any explanation.** You guess what some code does first, and the answer stays hidden until you submit your guess.
- **The locator gym runs your locator against a real DOM.** Type `page.getByRole(...)`, and it shows what matched, outlined and numbered on a mock page. If a click would hit several elements, you get Playwright's strict-mode error with every match marked. Its results are checked against real Playwright on about 1,200 locators.
- **In plain English.** The app is in English. Every lesson is also written in Tenglish (Telugu in Roman script, with technical terms kept in English), but that is only switched on for some share links.
- **Works offline on a phone.** It is a PWA with no backend, no accounts and no analytics. Progress stays in the browser.

## The curriculum

71 lessons in 12 modules. Each one opens once you have been through the one before.

1. Setup and your first green test (5 lessons)
2. Reading errors: break things on purpose (5)
3. Locators: the big habit change from Selenium (6)
4. Async and auto-waiting (5)
5. Assertions (6)
6. Actions and forms (8)
7. Debugging and the tools (6)
8. Real-world situations (5)
9. Test structure and fixtures (7)
10. Page Object Model (5)
11. Running tests in CI (7)
12. Interview preparation (6)

---

## Working on the content

A small Progressive Web App that teaches Playwright to a QA engineer who knows Selenium with Java. Every micro-lesson makes her **produce** something rather than just read. The app is in English. Every lesson is also written in Tenglish, which is only switched on for some share links.

Live at **https://jlprashanth.github.io/playusha/**. It installs on iPhone through Share → Add to Home Screen and works offline. There is no backend, no accounts and no analytics. Progress lives in the browser's IndexedDB.

---

## The 5-step loop

Every lesson is exactly these five steps, in this order. The type system enforces the order (`Lesson.loop` is a tuple) and so does the content checker.

| # | Step | What she does | Rule |
|---|---|---|---|
| 1 | **Show** | Reads one concept | Short sentences, at most 7 per body and 30 words per sentence (aim for 25). The checker fails anything longer. |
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

**Choose steps must not give the answer away.** Spread the correct option across A to D, and make every option as substantial as the right one: a distractor is a real misconception with its own reason, not a short filler. `npm run check:content` fails when the correct option is the single longest label in more than half of a module's choose steps, in either language.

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
   └─ … 12-interview-prep/index.ts
```

**Adding a module means adding data files, and nothing else.** Every folder in `src/content/modules/` with an `index.ts` that default-exports a `Module` shows up on the home screen, sorted by `number`. No app code imports a specific module.

- **To add a 13th module:** create `modules/13-something/index.ts` with `number: 13`.
- **Unlocking:** module N opens once every lesson in module N−1 has *any* status ("got it" **or** "coming back to this"). Coming back never blocks her.

### Bilingual text: `Bi`

All learner-facing prose has type `Bi = { en: string; te: string }`. Both fields are required, so TypeScript rejects a lesson with missing Tenglish.

- `en`: plain, warm English.
- `te`: **Tenglish**, meaning Telugu in Roman script, casual and spoken, like a friend explaining over chai.
- **Technical terms stay English in both:** locator, await, assertion, async, fixture, strict mode, test, config, terminal, project, flag…
- Inline markup: `` `code` `` and `**bold**`. A blank line (`\n\n`) starts a new paragraph. Nothing else is rendered.
- Code (`CodeSnippet.code`) is never translated. Keep code comments in English.

### Code splitting

A module's `index.ts` holds **metadata only**: for each lesson, its `id` (stable forever: progress is keyed on it), `title`, `minutes` and a `load()` that dynamically imports the lesson file. Home and the module list use just that, so they stay in the small main bundle. The lesson file itself exports only the `loop`, and becomes its own chunk, fetched when she opens the lesson. The locator gym (engine, mock pages, styles) is a separate chunk too, fetched for Practice or for a lesson's locate step. The service worker precaches every chunk, so all of it works offline.

### Annotated lesson skeleton

```ts
// in modules/02-reading-errors/index.ts, one entry in `lessons`:
//   { id: 'm02-l01-read-a-timeout', title: { en: '…', te: '…' }, minutes: 10,
//     load: () => import('./l1-read-a-timeout') },

import { defineLesson } from '../../curriculum';

export default defineLesson({
  loop: [
    { kind: 'show', body: { en: 'Up to 7 short sentences.', te: '…' }, code: { lang: 'ts', code: `…` } },

    { kind: 'predict',
      question: { en: 'What will this do?', te: '…' },
      code: { lang: 'ts', code: `…` },
      nudge: { en: 'Optional push if she cannot start a guess.', te: '…' },
      reveal: { en: 'What actually happens. Hidden until she submits.', te: '…' } },

    { kind: 'do', task: 'write',          // or 'fix' (editor starts with `buggy`) or 'choose'
      decision: 'What she must work out that Show did not hand her.',
      prompt: { en: '…', te: '…' },
      context: { lang: 'text', code: `…` },   // read-only material to decide from (write, fix and choose tasks)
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

### Prose answers (Module 12)

A write or fix task can ask for sentences, not code, such as a weak interview answer she improves. For `write`, set `answerLang: 'text'`. For `fix`, give `buggy` the lang `'text'`. The app then shows a plain text box with its own wording, and the hint answer is shown as wrapped text. Add `wrap: true` to any `CodeSnippet` of prose so long lines wrap. The `check` regexes work as for code, usually with lookaheads, e.g. `/^(?=[\s\S]*\b38\b)(?=[\s\S]*\bI\b)/`. Note that normalisation does not change case, so use the `i` flag when case should not matter.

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

The checker also enforces: every `Bi` has non-empty `en` and `te`; Show is at most 7 sentences, none over 30 words, in both languages; the loop runs in order; a choose task has exactly one correct option; the Do answer is not verbatim in Show; every `DoStep` has a `decision`; and the locator-gym rules below.

App-chrome strings (buttons, labels) live in `src/i18n/strings.ts` and follow the same rules.

---

## The locator gym

She types a Playwright locator, the gym runs it against a mock page inside the app, and outlines and numbers what it matched. If an action would hit several elements, she sees Playwright's strict-mode error, with every match numbered on the page. There are two ways in:

- **Practice** (`#/practice`, the card on the home screen): eleven standalone challenges in `src/content/gym/practice.ts`. It is open from day one and stores nothing.
- **A Do step in a lesson:** `task: 'locate'` (see `DoLocate` in `types.ts`). It names a `page`, the `target` anchor(s), and how the test will `use` the locator: `'act'` (`.click()`, one target, strict mode applies) or `'count'` (`toHaveCount(n)`, several targets). It can also list `alsoWorks`, more locators that must pass; Module 3 lessons 2–5 each use one.

A line in the gym itself tells her it is a practice approximation, not real Playwright.

### Judged on what it matched, never on the string

Targets are **elements**: `data-gym="name"` anchors in the mock HTML. The anchor attribute is removed when the page is mounted, so no locator can see it. A locator passes when the set of elements it matches is exactly the target set, however it is written: role, text, CSS, `.nth()` or chaining. The hint-ladder answer is one example, and `alsoWorks` (in `practice.ts` for practice, on the step for lessons) lists more that must also pass. On a pass she may see a "Worth knowing" note. It states a fact about the page or about Playwright (for example, `.nth()` depends on order) and never comments on her choice. It appears only for position-based picks and CSS classes or structure.

### What the gym supports, and what it refuses

The gym supports:

- `getByRole` with `name`, `exact`, `level`, `checked` and `disabled`
- `getByText`, `getByLabel`, `getByPlaceholder`, `getByAltText` and `getByTitle`, each with `exact`
- `getByTestId`
- `locator(css)`
- `.filter({ hasText })` and `.filter({ hasNotText })`
- `.first()`, `.last()` and `.nth(n)`
- chaining

Everything else gets a plain "not in the gym yet" message rather than a guess. That covers regexes, `has`, `.and()` and `.or()`, Playwright's own selector engines, `pressed` and `expanded`, and CSS that reaches `html` or `body`. Her input is read by a small hand-written tokenizer and recursive-descent parser (`src/gym/engine/`). Nothing is evaluated as code. Malformed input gets a caret under the spot plus an encouraging "what and where" message.

The semantics are ported from Playwright 1.65.2's injected script, not guessed. That covers role and name matching, the text engine (which can match the scope element itself), labels, the `filter` text rules, CSS scoping in chains, and the strict-mode error format (`previewNode`). Roles and accessible names come from `dom-accessibility-api`. `src/gym/engine/aria.ts` holds four documented corrections where it differs from Playwright on these pages.

### The parity guarantee

`e2e/gym-parity.spec.ts` loads each mock page into a real browser. It runs about 1,200 locators through **both** the gym engine and real Playwright, on Chromium and WebKit, and fails if they ever match different elements. The locators come from three sources:

- every role, name, text, label, attribute and test id on the page, plus variants
- hand-written CSS, filter, nth and chain cases
- every challenge answer and alternative, in practice and in lessons (`tests/lessonLocates.ts` lists the modules whose `locate` steps are included)

For multi-match cases it also compares the gym's strict-mode text with Playwright's own error, word for word, apart from Playwright's `aka …` suggestions. The gym leaves those out and says so. A second pass checks that the page gives the same answers inside the app's shadow root as in a plain document. Because the gym only ever runs on these pages, this covers its whole input space. **If you change a mock page or the engine, run the parity test.**

### Mock-page rules (enforced by `check:content`)

Mock pages live in `src/content/gym/pages/` as plain HTML plus scoped CSS data. They are mounted in a shadow root with the CSS applied as a stylesheet object, and taps do nothing, so nothing she does can change what matches. The rules:

- **Nothing hidden:** no `hidden`, `aria-hidden`, `inert`, inline `style`, or CSS that hides things. The gym does not model visibility, so visibility must never decide a match.
- No `<script>`, `<style>`, `<iframe>`, `<template>` or `<slot>`, and no `<html>`, `<head>` or `<body>`.
- Anchors are unique, and images are files under `public/` (they work offline).
- Imperfect markup is welcome and on purpose. There is a `<span>` acting as a link, an input with only a placeholder, and a `<div>` styled as a button.

For every locate step and every practice challenge, the checker:

- confirms that the page and the target anchors exist
- confirms that `act` has one target and `count` has more than one
- runs the hint answer and every `alsoWorks` locator through the engine in jsdom, and fails unless each one matches the targets exactly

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
npm run test:e2e        # Playwright: the app, the gym, and gym-vs-Playwright parity (iPhone + desktop)
```

The first time you run e2e: `npx playwright install chromium webkit`.

Icons are generated from `public/icon.svg` with `npm run icons`.

### Welcome screen

`src/screens/WelcomeScreen.tsx`: one scrolling page (greeting, the five steps with the lesson player's icons, what she needs, Start). When Tenglish is switched on, a language choice with a sample of each comes after the five steps. The page shows in place of home until `welcomed` is set, and is reopened any time from the "How the app works" card on home (`#/welcome`). Deep links to a lesson or Practice are never interrupted. Its styles (`welcome.css`) and the home card's (`screens.css`) live in the main bundle. The e2e config starts every test already welcomed, from `e2e/state/welcomed.json`; `e2e/welcome.spec.ts` overrides that to test the first run.

### Greeting by name

The app greets "Hi Tester". To greet someone by name, share the link with `?for=YourName`:

```
https://jlprashanth.github.io/playusha/?for=YourName
```

The name can have letters and single spaces, up to 20 characters. Anything else is removed, and a name that is empty or too long after that is ignored. The app saves the name in the browser and takes `for` out of the URL, so later visits to the plain link still use it. A new `?for=` link replaces it.

The name also decides the language. Tenglish is switched on only for a name that has a Telugu form in `src/name.ts` (see `hasTenglish`). The app still starts in English then, with a language switch on every screen, and the choice is saved. The plain link and every other name get English only, with no switch. A Tenglish choice saved earlier in the same browser is not used, but it is kept for when Tenglish is switched on again.

On iPhone an installed app does not share storage with Safari, so a name saved in Safari does not carry over to the Home Screen app.

### Design

Material 3 Expressive, implemented as design tokens in `src/theme/tokens.css` (colour roles for light and dark, type scale, expressive shape and motion). Components in `src/ui/` are written against the tokens; `@material/web` is not used. The colour roles were generated once from HCT seeds (teal primary, saffron tertiary, warm neutrals) and hard-coded.

### Storage

IndexedDB (`idb`), database `playusha`:

| store | key | value |
|---|---|---|
| `progress` | lessonId | `got-it` / `coming-back` |
| `answers` | `lessonId:step` | her predictions and say-it-back text, shown as "last time you wrote" |
| `resume` | lessonId | which step she was on |
| `settings` | `lang` | `en` / `te`; only used when Tenglish is switched on |
| `settings` | `name` | who to greet, from the `?for=` link; not set means "Tester" |
| `settings` | `welcomed` | `true` once she has pressed Start on the welcome screen |

---

## Deploy

`.github/workflows/deploy.yml` runs on every push to `main`: it runs `npm ci`, then `check:content`, `test:unit` and `build`, then installs Chromium and runs the e2e tests (`--project=desktop`; the `iphone` project needs WebKit and runs locally), and only then deploys to GitHub Pages.

One-time setup on GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.

The app uses hash routes (`#/l/<lessonId>`), so deep links work on GitHub Pages without a 404 fallback. Vite's `base` is `/playusha/`. If the repository is renamed, change `BASE` in `vite.config.ts`.

---

## Credits / why this exists

Built for a friend who is moving from Selenium to Playwright. I'm learning Playwright alongside her, and writing the lessons is how I do it.
