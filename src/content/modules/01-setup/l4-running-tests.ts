import { defineLesson } from '../../curriculum';

export default defineLesson({
  id: 'm01-l04-running-tests',
  title: {
    en: 'Running tests, and choosing how',
    te: 'Tests run cheyyadam — ela run cheyyalo choose cheyyadam',
  },
  minutes: 12,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`npx playwright test` runs every test in your `tests` folder. Your config lists **projects**, where each project is a browser, and every test runs once per project. By default the run is headless (no window opens) and it ends with a summary. Flags narrow a run down: `--project=chromium` runs just the Chromium project, and `--headed` opens a real window so you can watch.',
        te: '`npx playwright test` nee `tests` folder lo unna anni tests run chesthundi. Nee config lo **projects** untayi — prathi project oka browser, prathi test prathi project lo okkosaari run avthundi. Default ga run headless (window open avvadu), chivarlo summary vasthundi. Flags tho run ni narrow cheyyochu: `--project=chromium` Chromium project matrame run chesthundi, `--headed` real window open chesthundi — nuvvu chudochu.',
      },
      code: {
        lang: 'ts',
        filename: 'playwright.config.ts (part)',
        code: `projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
],`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'This file has 2 tests, and the config lists 3 browsers. When you run `npx playwright test`, how many tests will run? Write your guess and why. Guessing before you know is the exercise.',
        te: 'Ee file lo 2 tests unnayi, config lo 3 browsers unnayi. `npx playwright test` run chesthe, motham enni tests run avthayi? Nee guess enti, enduku ala anukuntunnav — raasi pettu. Answer teliyakamundhe guess cheyyadame ikkada asalu practice.',
      },
      code: {
        lang: 'ts',
        filename: 'tests/example.spec.ts',
        code: `test('has title', async ({ page }) => { /* … */ });

test('get started link', async ({ page }) => { /* … */ });`,
      },
      reveal: {
        en: '**6.** Every test runs once in every project: 2 tests × 3 browsers = 6. The output starts with something like `Running 6 tests using 3 workers` and ends with `6 passed`.\n\nIn TestNG you would need a parameterised suite to run the same tests in three browsers. Here the config does it for you.',
        te: '**6.** Prathi test prathi project lo okkosaari run avthundi: 2 tests × 3 browsers = 6. Output `Running 6 tests using 3 workers` laanti line tho start ayyi, `6 passed` tho end avthundi.\n\nTestNG lo same tests ni moodu browsers lo run cheyyalante parameterised suite raayali. Ikkada config eh aa pani chesthundi.',
      },
    },

    /* 3. Do: compose flags for a new situation */
    {
      kind: 'do',
      task: 'write',
      decision:
        'Compose a command for a situation not shown: pick the right project name from the config (firefox, not the chromium example) AND combine it with the flag for a visible browser. Show only demonstrated each flag separately with chromium.',
      prompt: {
        en: 'The config has 3 browsers. You want to run **only Firefox**, and you want to **see the browser** while it runs. Write the command.',
        te: 'Config lo 3 browsers unnayi. Neeku **Firefox matrame** run avvali, run ayyetappudu **browser kanipinchaali**. Command raayi.',
      },
      context: {
        lang: 'ts',
        filename: 'playwright.config.ts (part)',
        code: `projects: [
  { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  { name: 'firefox',  use: { ...devices['Desktop Firefox'] } },
  { name: 'webkit',   use: { ...devices['Desktop Safari'] } },
],`,
      },
      answerLang: 'bash',
      placeholder: 'npx playwright test …',
      check: {
        accept: [/^npx playwright test(?=.*(?:^| )--project[= ]'?firefox'?(?: |$))(?=.*(?:^| )--headed(?: |$))[^\n]*$/],
        almost: [
          {
            when: /--project[= ]'?(Firefox|FIREFOX)/,
            say: {
              en: 'Very close — project names must match the config exactly, and there it is all lowercase: `firefox`.',
              te: 'Chaala daggaraki vachav — project name config lo unnattu exact ga undali, akkada anni small letters: `firefox`.',
            },
          },
          {
            when: /chromium|webkit/,
            say: {
              en: 'Almost — look at this part again: which browser did the task ask for? Find its `name` in the config.',
              te: 'Daggaraki vachav — ee part inkosari chudu: task e browser adigindi? Config lo daani `name` chudu.',
            },
          },
          {
            when: /--headless/,
            say: {
              en: 'Almost — headless is already the default, and it means no window. You want the opposite.',
              te: 'Daggaraki vachav — headless already default, ante window raadu. Neeku daaniki opposite kaavali.',
            },
          },
          {
            when: /--browser/,
            say: {
              en: 'Almost — your config names each browser as a **project**, so pick it with the project flag.',
              te: 'Daggaraki vachav — nee config lo prathi browser ki **project** ga peru undi, so project flag tho select cheyyi.',
            },
          },
          {
            when: /^npx playwright test(?=.*firefox)(?!.*--headed)/,
            say: {
              en: 'Close. That runs only Firefox, but you will not see it, because runs are headless by default. Which flag opens a window?',
              te: 'Daggaraki vachav. Adi Firefox matrame run chesthundi, kaani neeku kanipinchadu — default headless kabatti. Window open chese flag edi?',
            },
          },
          {
            when: /^npx playwright test(?=.*--headed)(?!.*firefox)/,
            say: {
              en: 'Close. You will see the browser, but all three projects will run. Which flag picks just one?',
              te: 'Daggaraki vachav. Browser kanipisthundi, kaani moodu projects run avthayi. Okkatine select chese flag edi?',
            },
          },
          {
            when: /--project (= ?)?|--project= |-- project|--projects/,
            say: {
              en: 'Almost — check the spelling of the project flag. It is `--project=` with no spaces, then the name.',
              te: 'Daggaraki vachav — project flag spelling chudu. `--project=` space lekunda, tarvatha name.',
            },
          },
          {
            when: /^(?!npx playwright test)/,
            say: {
              en: 'Almost — check the start. The command that runs tests is `npx playwright test`, and the flags come after it.',
              te: 'Daggaraki vachav — start chudu. Tests run chese command `npx playwright test`, flags daani tarvatha vasthayi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: you need the run command, one flag for which browser, and one flag for seeing it.',
          te: 'Daggaraki vachav — ee part inkosari chudu: run command, e browser ani oka flag, chudadaniki oka flag kaavali.',
        },
      },
      hints: [
        {
          en: 'Start from the command that runs everything. Then add one flag for **which browser** and one for **seeing it**.',
          te: 'Anni run chese command tho start cheyyi. Tarvatha **e browser** ki oka flag, **chudadaniki** oka flag add cheyyi.',
        },
        {
          en: 'In the Show step, `--project=chromium` picked Chromium. What is Firefox called in the config? And the flag for watching was `--headed`.',
          te: 'Show step lo `--project=chromium` Chromium ni select chesindi. Config lo Firefox peru enti? Chudadaniki flag `--headed`.',
        },
        {
          code: 'npx playwright test --project=firefox --headed',
          why: {
            en: '`--project=firefox` uses the project named `firefox` from the config, and `--headed` opens a visible window. The order of the flags does not matter.',
            te: '`--project=firefox` config lo `firefox` ane project ni vaaduthundi, `--headed` kanipinche window open chesthundi. Flags order mukhyam kaadu.',
          },
        },
      ],
      success: {
        en: 'Exactly. You combined two flags for a situation you had not seen. That is how you will use the command line from now on.',
        te: 'Exactly. Nuvvu chudani situation ki rendu flags combine chesav. Ika nunchi command line ni ilaane vaadathav.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why did 6 tests run when the file only has 2?',
        te: 'Nee maatallo cheppu: file lo 2 tests e unte, 6 enduku run ayyayi?',
      },
      starter: {
        en: 'Because the config…',
        te: 'Endukante config lo…',
      },
      modelAnswer: {
        en: 'Because the config has three projects, one per browser, and Playwright runs every test once in each project. 2 tests × 3 browsers = 6 runs. It is like running the same TestNG suite three times with a different browser parameter, but automatic.',
        te: 'Endukante config lo moodu projects unnayi, okko browser ki okati, Playwright prathi test ni prathi project lo okkosaari run chesthundi. 2 tests × 3 browsers = 6 runs. Same TestNG suite ni moodu sarlu different browser parameter tho run chesinattu — kaani automatic ga.',
      },
      keyIdeas: [
        { en: 'A project is a browser setup in the config', te: 'Project ante config lo oka browser setup' },
        { en: 'Every test runs once per project', te: 'Prathi test prathi project lo okkosaari run avthundi' },
        { en: '2 tests × 3 projects = 6', te: '2 tests × 3 projects = 6' },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Run your project three different ways and watch how the output changes.',
        te: 'Nee project ni moodu different ways lo run chesi, output ela maaruthundo chudu.',
      },
      steps: [
        {
          text: {
            en: 'In the VS Code terminal, inside `playwright-practice`, run everything:',
            te: 'VS Code terminal lo, `playwright-practice` lopala, anni run cheyyi:',
          },
          command: 'npx playwright test',
        },
        {
          text: {
            en: 'Now run only Chromium, with the window visible. Watch the screen:',
            te: 'Ippudu Chromium matrame, window kanipinchela run cheyyi. Screen chudu:',
          },
          command: 'npx playwright test --project=chromium --headed',
        },
        {
          text: {
            en: 'Open the HTML report from the last run:',
            te: 'Last run HTML report open cheyyi:',
          },
          command: 'npx playwright show-report',
        },
      ],
      expect: {
        en: 'First run: `6 passed`. Second run: a Chromium window flashes open and closes twice, once per test. Third: a report opens in your browser listing each test; click one to see its steps. Press **Ctrl + C** in the terminal to close the report.',
        te: 'First run: `6 passed`. Second run: Chromium window rendu sarlu open ayyi close avthundi — okko test ki okasaari. Third: nee browser lo report open avthundi, prathi test list lo untundi; okati click chesthe daani steps kanipisthayi. Report close cheyyadaniki terminal lo **Ctrl + C** nokku.',
      },
      ifStuck: [
        {
          symptom: {
            en: '"Executable doesn\'t exist" in the output',
            te: 'Output lo "Executable doesn\'t exist" ani vasthe',
          },
          fix: {
            en: 'That is the situation from Lesson 2: the browsers are missing. Run `npx playwright install`, then try again.',
            te: 'Idi Lesson 2 lo chusina situation eh — browsers levu. `npx playwright install` run chesi, malli try cheyyi.',
          },
        },
        {
          symptom: { en: '"No tests found"', te: '"No tests found" ani vasthe' },
          fix: {
            en: 'The terminal is probably in a different folder. Go into the folder that has `playwright.config.ts` with `cd playwright-practice`, then run again.',
            te: 'Terminal vere folder lo undochu. `cd playwright-practice` tho `playwright.config.ts` unna folder loki vellu, malli run cheyyi.',
          },
        },
        {
          symptom: { en: 'The window opened and closed too fast to see', te: 'Window chaala fast ga open ayyi close ayyindi' },
          fix: {
            en: 'That is normal; these tests are quick. In the next lesson you will use UI Mode to watch every step slowly.',
            te: 'Adi normal eh — ee tests fast. Next lesson lo UI Mode tho prathi step nidhanamga chuddam.',
          },
        },
      ],
    },
  ],
});
