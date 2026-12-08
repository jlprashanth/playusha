import { defineLesson } from '../../curriculum';

export default defineLesson({
  id: 'm01-l03-anatomy',
  title: {
    en: 'The anatomy of a test',
    te: 'Oka test lo emi untundi',
  },
  minutes: 10,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A Playwright test file starts by importing `test` and `expect`. Each `test()` gets a name and a function, and the function holds your steps, just like a method marked `@Test` in TestNG. That function is `async` and receives `{ page }`, a fresh browser tab that Playwright hands you. Every step that talks to the browser starts with `await`.',
        te: 'Playwright test file `test`, `expect` ni import chesukuni start avthundi. Prathi `test()` ki oka name, oka function untayi — aa function lo nee steps untayi, TestNG lo `@Test` method laage. Aa function `async`, daaniki `{ page }` vasthundi — adi Playwright neeku ichche fresh browser tab. Browser tho maatlade prathi step `await` tho start avthundi.',
      },
      selenium: {
        java: {
          lang: 'java',
          code: `@Test
public void hasTitle() {
    driver.get("https://playwright.dev");
    Assert.assertTrue(
        driver.getTitle().contains("Playwright"));
}`,
        },
        playwright: {
          lang: 'ts',
          code: `import { test, expect } from '@playwright/test';

test('has title', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  await expect(page).toHaveTitle(/Playwright/);
});`,
        },
        note: {
          en: 'Same shape: a named test with steps inside. The method name becomes a string, and `driver` becomes `page`.',
          te: 'Same shape eh: peru unna test, lopala steps. Method name string ga maaruthundi, `driver` badulu `page`.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'This is the second test in the `example.spec.ts` file Playwright created for you. What do you think it checks?',
        te: 'Playwright neeku create chesina `example.spec.ts` lo rendo test idi. Idi emi check chesthundi anukuntunnav?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/example.spec.ts',
        code: `test('get started link', async ({ page }) => {
  await page.goto('https://playwright.dev/');

  // Click the get started link.
  await page.getByRole('link', { name: 'Get started' }).click();

  // Expects page to have a heading with the name of Installation.
  await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
});`,
      },
      nudge: {
        en: 'There are three steps. The last line is the check. What does it expect to see?',
        te: 'Moodu steps unnayi. Last line eh check. Adi emi chudalani expect chesthondi?',
      },
      reveal: {
        en: 'It opens playwright.dev, clicks the link named **Get started**, and then checks that a heading named **Installation** is visible. So it checks that the Get started link really takes you to the installation page.\n\nThat is the usual shape of a test: go somewhere, do something, check what you see.',
        te: 'Idi playwright.dev open chesi, **Get started** ane link click chesi, **Installation** ane heading kanipisthondo ledo check chesthundi. Ante Get started link nijamga installation page ki teeskelthundo ledo check chesthundi.\n\nTest ki usual shape ide: ekkadiki aina vellu, edo cheyyi, emi kanipisthondo check cheyyi.',
      },
    },

    /* 3. Do: find the bug */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Spot which of several lines that talk to the browser is missing `await`, in a test she has not seen before. Show states the rule; she has to apply it line by line.',
      prompt: {
        en: 'This test is unreliable: sometimes it works, sometimes it does strange things. One line is missing something. Find it and fix it.',
        te: 'Ee test reliable kaadu — konni sarlu work avthundi, konni sarlu vinthaga behave chesthundi. Oka line lo edo miss ayyindi. Daanni kanipettu, fix cheyyi.',
      },
      buggy: {
        lang: 'ts',
        filename: 'tests/search.spec.ts',
        code: `test('search opens', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByRole('searchbox')).toBeVisible();
});`,
      },
      check: {
        accept: [
          /await page\.goto\([\s\S]*\nawait page\.getByRole\('button'[\s\S]*\.click\(\)[\s\S]*\nawait expect\(/,
        ],
        almost: [
          {
            when: /(^|\n)page\.getByRole\('button'/,
            say: {
              en: 'Almost — one line that talks to the browser still does not wait for itself. Go through them from the top.',
              te: 'Daggaraki vachav — browser tho maatlade oka line inka wait cheyyatledu. Paina nundi okkokkati chudu.',
            },
          },
          {
            when: /(^|\n)(page\.goto|expect\()/,
            say: {
              en: 'The click line looks good now. Check the other lines: they still need their `await` too.',
              te: 'Click line ippudu baagundi. Migatha lines chudu — vaatiki kuda `await` undaali.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again. Compare each line that touches `page` with the rule from the Show step.',
          te: 'Daggaraki vachav — ee part inkosari chudu. `page` ni touch chese prathi line ni Show step lo rule tho compare cheyyi.',
        },
      },
      hints: [
        {
          en: 'Read each line inside the test. Which ones talk to the browser? Do all of them start the same way?',
          te: 'Test lopala prathi line chadhuvu. E lines browser tho maatladuthunnayi? Avanni okele start avthunnaya?',
        },
        {
          en: 'Three lines talk to the browser: `goto`, the click, and the `expect`. One of them is missing `await` at the start.',
          te: 'Moodu lines browser tho maatladuthayi: `goto`, click, `expect`. Vaatilo okadaaniki start lo `await` ledu.',
        },
        {
          code: `test('search opens', async ({ page }) => {
  await page.goto('https://playwright.dev/');
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.getByRole('searchbox')).toBeVisible();
});`,
          why: {
            en: 'Without `await`, the test does not wait for the click to finish before moving on to the check, so the click and the check race each other. Adding `await` makes the steps run in order, one after another.',
            te: '`await` lekapothe, click poorthi avvakamundhe test check ki vellipothundi — click, check rendu race chesthayi. `await` pedithe steps order lo, okati tarvatha okati run avthayi.',
          },
        },
      ],
      success: {
        en: 'Found it. A missing `await` is one of the most common Playwright bugs, and now you know what to look for.',
        te: 'Kanipettesav. `await` miss avvadam Playwright lo chaala common bug — ippudu emi chudalo neeku telusu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why does every Playwright test function start with `async`?',
        te: 'Nee maatallo cheppu: prathi Playwright test function `async` tho enduku start avthundi?',
      },
      starter: {
        en: 'Because the steps inside use…',
        te: 'Endukante lopala steps…',
      },
      modelAnswer: {
        en: 'Because the steps inside use `await`. Talking to a browser takes time (loading a page, clicking), so those calls finish later, not instantly. `await` means "wait until this step is really done before the next line", and JavaScript only allows `await` inside a function marked `async`. So it is `await` on every browser step, and `async` on the function that holds them.',
        te: 'Endukante lopala steps `await` vaaduthayi. Browser tho maatladataniki time padthundi (page load, click), so aa calls ventane kaadu, konchem tarvatha finish avthayi. `await` ante "ee step nijamga ayye varaku wait chesi, appudu next line ki vellu". JavaScript lo `await` ni `async` function lopala matrame vaadagalam. So prathi browser step ki `await`, vaatini pattukunna function ki `async`.',
      },
      keyIdeas: [
        { en: 'Browser steps take time and finish later', te: 'Browser steps ki time padthundi, tarvatha finish avthayi' },
        {
          en: '`await` waits for a step to finish before the next line',
          te: '`await` step finish ayye varaku wait chesi next line ki velthundi',
        },
        { en: '`await` only works inside an `async` function', te: '`await` `async` function lopala matrame panichesthundi' },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Open the test Playwright made for you and find each part from this lesson. No running yet, just reading with your own eyes.',
        te: 'Playwright neeku create chesina test open chesi, ee lesson lo chusina prathi part ni kanipettu. Inka run cheyyakkarledu, nee kallatho chadhavadame.',
      },
      steps: [
        {
          text: {
            en: 'In VS Code, open your `playwright-practice` folder, then open `tests/example.spec.ts`.',
            te: 'VS Code lo nee `playwright-practice` folder open chesi, `tests/example.spec.ts` open cheyyi.',
          },
        },
        {
          text: {
            en: 'Find the `import` line at the top. That is where `test` and `expect` come from.',
            te: 'Paina `import` line kanipettu. `test`, `expect` akkadi nunde vasthayi.',
          },
        },
        {
          text: {
            en: 'Find each `test(`. What are the two test names?',
            te: 'Prathi `test(` kanipettu. Rendu test names enti?',
          },
        },
        {
          text: {
            en: 'Hover your mouse over the word `page`. VS Code shows its type: `Page`. That is your browser tab.',
            te: '`page` ane word meeda mouse pettu. VS Code daani type chupisthundi: `Page`. Adi nee browser tab.',
          },
        },
        {
          text: {
            en: 'Count the `await`s. Is there one on every line that touches the page?',
            te: '`await` lu count cheyyi. Page ni touch chese prathi line ki okati undha?',
          },
        },
      ],
      expect: {
        en: 'Two tests: "has title" and "get started link". Hovering `page` shows `Page`, and every line that touches the page starts with `await`.',
        te: 'Rendu tests: "has title", "get started link". `page` meeda hover chesthe `Page` ani vasthundi, page ni touch chese prathi line `await` tho start avthundi.',
      },
      ifStuck: [
        {
          symptom: { en: 'Hovering shows nothing', te: 'Hover chesthe emi raavatledu' },
          fix: {
            en: 'Make sure you opened the whole project folder (**File → Open Folder…**), not only the single file. VS Code needs the folder to find Playwright\'s types.',
            te: 'Single file kaadu, motham project folder open chesavo ledo chudu (**File → Open Folder…**). Playwright types kanipettadaniki VS Code ki folder kaavali.',
          },
        },
      ],
    },
  ],
});
