import { defineLesson } from '../../curriculum';

export default defineLesson({
  id: 'm01-l05-first-test',
  title: {
    en: 'Your first test, written by you',
    te: 'Nee first test — nuvve raasindi',
  },
  minutes: 15,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A test is usually three moves: go to a page with `page.goto()`, do something, then check the result with `expect`. `expect(page).toHaveTitle()` checks the title shown in the browser tab, and it keeps re-checking for a few seconds until it matches, so you never add a wait. Give it text in quotes and the **whole** title must match exactly. Give it a pattern between slashes, like `/Playwright/`, and the title only has to **contain** that word.',
        te: 'Test ki usually moodu moves: `page.goto()` tho page ki vellu, edo cheyyi, `expect` tho result check cheyyi. `expect(page).toHaveTitle()` browser tab lo title ni check chesthundi, match ayye varaku konni seconds re-check chesthune untundi — so nuvvu wait add cheyyakkarledu. Quotes lo text isthe **motham** title exact ga match avvali. Slashes madhya pattern isthe, `/Playwright/` laaga, title lo aa word **unte** chaalu.',
      },
      code: {
        lang: 'ts',
        code: `await page.goto('https://playwright.dev/');
await expect(page).toHaveTitle(/Playwright/);`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'Someone typed `/Selenium/` instead of `/Playwright/`. The real title of playwright.dev does not contain "Selenium". What do you think happens when this test runs? Be as specific as you can: does it stop straight away?',
        te: 'Evaro `/Playwright/` badulu `/Selenium/` type chesaru. playwright.dev asalu title lo "Selenium" ledu. Ee test run ayinappudu emi jaruguthundi anukuntunnav? Entha specific ga cheppagalavo antha cheppu — ventane aagipothunda?',
      },
      code: {
        lang: 'ts',
        code: `test('has title', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  await expect(page).toHaveTitle(/Selenium/);
});`,
      },
      nudge: {
        en: 'Remember from the Show step: `toHaveTitle` does not check only once.',
        te: 'Show step gurthu chesuko: `toHaveTitle` okkasaari matrame check cheyyadu.',
      },
      reveal: {
        en: 'It does **not** stop straight away. Playwright keeps re-checking the title for 5 seconds (the default `expect` timeout). When it still does not match, the test stops and the output shows the pattern it expected, `/Selenium/`, the title it actually received, and the exact line in your file.\n\nYou will learn to read those messages properly in Module 2. For now: a check that does not hold stops the test and tells you why.',
        te: 'Adi ventane **aagadu**. Playwright 5 seconds (default `expect` timeout) title ni re-check chesthune untundi. Appatiki match avvakapothe, test aagipothundi, output lo expect chesina pattern `/Selenium/`, asalu vachina title, nee file lo exact line — anni chupisthundi.\n\nAa messages ela chadavalo Module 2 lo nerchukuntav. Ippatiki: check hold avvakapothe test aagipothundi, enduko cheptundi.',
      },
    },

    /* 3. Do: a new title, and a quotes-vs-pattern decision */
    {
      kind: 'do',
      task: 'write',
      decision:
        'Apply toHaveTitle to a new page whose full title is longer than the word she is asked to check, so she must decide between exact text in quotes and a "contains" pattern. Show used /Playwright/; here it is TodoMVC.',
      prompt: {
        en: 'The practice app at `demo.playwright.dev/todomvc` has the title `React • TodoMVC`. Your test has already gone to that page. Write the **one line** that checks the title contains `TodoMVC`.',
        te: '`demo.playwright.dev/todomvc` practice app title `React • TodoMVC`. Nee test already aa page ki vellindi. Title lo `TodoMVC` undo ledo check chese **okka line** raayi.',
      },
      context: {
        lang: 'ts',
        filename: 'tests/first.spec.ts',
        code: `test('todo app has the right title', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  // ← your line goes here
});`,
      },
      answerLang: 'ts',
      placeholder: 'await expect(…',
      check: {
        accept: [
          /^await expect\(page\)\.toHaveTitle\(\/[^/\n]*TodoMVC[^/\n]*\/i?\)$/,
          /^await expect\(page\)\.toHaveTitle\(\/[^/\n]*todomvc[^/\n]*\/i\)$/i,
          /^await expect\(page\)\.toHaveTitle\('React • TodoMVC'\)$/,
        ],
        almost: [
          {
            when: /toHaveTitle\('[^']*'\)/,
            say: {
              en: 'Almost — with text in quotes, `toHaveTitle` wants the **whole** title to match exactly, and the whole title is `React • TodoMVC`. How do you say "contains" instead?',
              te: 'Daggaraki vachav — quotes lo text isthe, `toHaveTitle` ki **motham** title exact ga match avvali, motham title `React • TodoMVC`. "Contains" ani ela cheptham?',
            },
          },
          {
            when: /toHaveTitle\(\/[^/]*todomvc[^/]*\/\)/,
            say: {
              en: 'Very close — patterns are case-sensitive. The title says `TodoMVC` with capital letters, so match that exactly.',
              te: 'Chaala daggaraki vachav — patterns lo capital, small letters mukhyam. Title lo `TodoMVC` capitals tho undi, adhe exact ga raayi.',
            },
          },
          {
            when: /^expect\(/,
            say: {
              en: 'Almost — look at the very start of the line. What goes in front of every step that talks to the browser?',
              te: 'Daggaraki vachav — line start chudu. Browser tho maatlade prathi step mundu emi untundi?',
            },
          },
          {
            when: /title\(\)|getTitle|toContain/,
            say: {
              en: 'That is how you would do it in Java with `getTitle()`. Playwright has an assertion made for titles that also waits for you. Look at the Show step again.',
              te: 'Java lo `getTitle()` tho ala chesthaam. Playwright lo titles kosame oka assertion undi, adi wait kuda chesthundi. Show step inkosari chudu.',
            },
          },
          {
            when: /toHaveURL/,
            say: {
              en: 'Almost — `toHaveURL` checks the address bar. Which assertion checks the title?',
              te: 'Daggaraki vachav — `toHaveURL` address bar ni check chesthundi. Title ni check chese assertion edi?',
            },
          },
          {
            when: /expect\(page\.\w+(\(\))?\)\.toHaveTitle|expect\('|expect\(\)/,
            say: {
              en: 'Close. Look at what goes inside `expect(…)`: it is the whole page, just `page`.',
              te: 'Daggaraki vachav. `expect(…)` lopala emi untundo chudu — motham page, ante `page` matrame.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again. Compare your line, piece by piece, with the example in the Show step: `await`, `expect(page)`, `.toHaveTitle(…)`.',
          te: 'Daggaraki vachav — ee part inkosari chudu. Nee line ni Show step example tho mukka mukka ga compare cheyyi: `await`, `expect(page)`, `.toHaveTitle(…)`.',
        },
      },
      hints: [
        {
          en: 'It has the same shape as the line in the Show step. What needs to change for this page?',
          te: 'Show step lo line laage same shape. Ee page kosam emi maarchali?',
        },
        {
          en: 'The full title is `React • TodoMVC`, but you only want to check for `TodoMVC`. So use a pattern between slashes, not text in quotes.',
          te: 'Motham title `React • TodoMVC`, kaani neeku `TodoMVC` undo ledo matrame check cheyyali. So quotes lo text kaadu, slashes madhya pattern vaadu.',
        },
        {
          code: 'await expect(page).toHaveTitle(/TodoMVC/);',
          why: {
            en: '`/TodoMVC/` is a pattern, so it passes when the title contains `TodoMVC` anywhere. `\'TodoMVC\'` in quotes would need the whole title to be exactly `TodoMVC`, and the real title is longer.',
            te: '`/TodoMVC/` pattern — title lo ekkadaina `TodoMVC` unte pass avthundi. Quotes lo `\'TodoMVC\'` isthe motham title exact ga `TodoMVC` avvali, kaani asalu title inka pedhadi.',
          },
        },
      ],
      success: {
        en: 'That is a real Playwright assertion, written by you. Next, you will run it.',
        te: 'Idi real Playwright assertion — nuvve raasav. Next, daanni run cheddam.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what does `expect(page).toHaveTitle(…)` do that a plain `if` statement checking the title would not?',
        te: 'Nee maatallo cheppu: title ni check chese normal `if` statement cheyyanidi `expect(page).toHaveTitle(…)` emi chesthundi?',
      },
      starter: {
        en: 'An if statement checks… but expect…',
        te: 'if statement… kaani expect…',
      },
      modelAnswer: {
        en: 'An `if` checks once, right now. If the page is not ready yet, it reads the old title and carries on quietly. `toHaveTitle` keeps re-checking until the title matches or the timeout runs out, so a slow page does not break the test. And when it really does not match, it stops the test and reports exactly what it expected and what it got, which an `if` would not do unless you wrote all of that yourself.',
        te: '`if` okkasaari, ippude check chesthundi. Page inka ready kaakapothe, paatha title chadivi, emi cheppakunda munduku velipothundi. `toHaveTitle` title match ayye varaku, leka timeout ayye varaku re-check chesthune untundi — so slow page valla test break avvadu. Nijamga match avvakapothe, test ni aapi, emi expect chesindo, emi vachindo exact ga cheptundi — `if` tho ivanni nuvve raasthe tappa raavu.',
      },
      keyIdeas: [
        {
          en: '`expect` keeps re-checking until it matches or times out',
          te: '`expect` match ayye varaku, leka timeout ayye varaku re-check chesthundi',
        },
        { en: 'It stops the test when the check does not hold', te: 'Check hold avvakapothe test ni aapesthundi' },
        { en: 'It reports what it expected and what it received', te: 'Emi expect chesindo, emi vachindo report chesthundi' },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'This is the moment: your own test file, running green on your screen.',
        te: 'Ide aa moment: nee sontha test file, nee screen meeda green ga run avvadam.',
      },
      steps: [
        {
          text: {
            en: 'In VS Code, right-click the `tests` folder → **New File…** and name it `first.spec.ts`.',
            te: 'VS Code lo `tests` folder meeda right-click → **New File…**, peru `first.spec.ts` pettu.',
          },
        },
        {
          text: {
            en: 'Type this in (typing it is better practice than pasting, but the copy button is there if you need it), then save:',
            te: 'Idi type cheyyi (paste kanna type cheyyadame manchi practice, kaani kaavalante copy button undi), tarvatha save cheyyi:',
          },
          code: {
            lang: 'ts',
            filename: 'tests/first.spec.ts',
            code: `import { test, expect } from '@playwright/test';

test('todo app has the right title', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  await expect(page).toHaveTitle(/TodoMVC/);
});`,
          },
        },
        {
          text: {
            en: 'Open UI Mode, which is a window where you can run tests and watch every step:',
            te: 'UI Mode open cheyyi — tests run chesi, prathi step chudagalige window:',
          },
          command: 'npx playwright test --ui',
        },
        {
          text: {
            en: 'In the list on the left, find **todo app has the right title** and press the ▶ button next to it. Watch the browser preview and the timeline.',
            te: 'Left side list lo **todo app has the right title** kanipettu, daani pakkana ▶ button nokku. Browser preview, timeline chudu.',
          },
        },
        {
          text: {
            en: 'Now break it on purpose: change `/TodoMVC/` to `/Selenium/`, save, and press ▶ again. Watch it re-check for 5 seconds, just as you predicted. Then change it back.',
            te: 'Ippudu kaavalane break cheyyi: `/TodoMVC/` ni `/Selenium/` ga maarchi, save chesi, malli ▶ nokku. Nuvvu predict chesinattu 5 seconds re-check chesthundi chudu. Tarvatha malli venakki maarchu.',
          },
        },
      ],
      expect: {
        en: 'A green tick next to **todo app has the right title**. That is your first Playwright test, written by you, passing on your screen.',
        te: '**todo app has the right title** pakkana green tick. Adi nee first Playwright test — nuvve raasindi, nee screen meeda pass avthondi.',
      },
      ifStuck: [
        {
          symptom: { en: 'The UI Mode window does not open', te: 'UI Mode window open avvatledu' },
          fix: {
            en: 'Run it headed instead: `npx playwright test first.spec.ts --project=chromium --headed`, then `npx playwright show-report` to see the result.',
            te: 'Headed ga run cheyyi: `npx playwright test first.spec.ts --project=chromium --headed`, tarvatha result chudadaniki `npx playwright show-report`.',
          },
        },
        {
          symptom: { en: 'A red cross instead of a green tick', te: 'Green tick badulu red cross vasthe' },
          fix: {
            en: 'Click the test and read the message at the bottom. Most often it is a small typo in the URL or the pattern. Compare your file with the code above, character by character.',
            te: 'Test meeda click chesi, kinda message chadhuvu. Ekkuva sarlu URL lo leka pattern lo chinna typo untundi. Nee file ni paina code tho okko character compare cheyyi.',
          },
        },
        {
          symptom: { en: 'My test is not in the list', te: 'Naa test list lo ledu' },
          fix: {
            en: 'Check the file name ends in `.spec.ts` and that it is inside the `tests` folder. Save the file; UI Mode picks up changes automatically.',
            te: 'File peru `.spec.ts` tho end avthundo, `tests` folder lopala undo chudu. File save cheyyi — UI Mode changes ni automatic ga teeskuntundi.',
          },
        },
      ],
    },
  ],
});
