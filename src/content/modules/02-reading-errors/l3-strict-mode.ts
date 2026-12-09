import { defineLesson } from '../../curriculum';
import { logoStrict, shopwiseStrict } from './real-output';

export default defineLesson({
  id: 'm02-l03-strict-mode',
  title: {
    en: 'Strict mode violation',
    te: 'Strict mode violation',
  },
  minutes: 12,
  loop: [
    /* 1. Show: connect the gym to the terminal */
    {
      kind: 'show',
      body: {
        en: 'The gym showed you this: on the Shopwise page, `getByRole(\'button\', { name: \'Add to cart\' })` matched several buttons, and the click stopped with a strict mode error. Here is real Playwright on that same page, in a terminal: `strict mode violation`, how many elements it `resolved to`, then one numbered line per element. Each line ends with `aka …`, Playwright\'s suggestion for a locator that matches only that element (the gym leaves these out). There is no waiting this time: more searching would not turn 5 matches into 1, so it stops at once.',
        te: 'Gym lo idi chusav: Shopwise page meeda `getByRole(\'button\', { name: \'Add to cart\' })` chaala buttons ni match chesindi, click strict mode error tho aagipoyindi. Ade page meeda real Playwright terminal lo ila chupisthundi: `strict mode violation`, enni elements ki `resolved to` ayyindo, tarvatha prathi element ki okko numbered line. Prathi line chivara `aka …` untundi — aa okka element ni matrame match chese locator ni Playwright suggest chesthundi (gym ivi chupinchadu). Ee sari wait undadu: inka vethikithe 5 matches 1 avvavu kada, so ventane aagipothundi.',
      },
      code: {
        lang: 'text',
        filename: 'terminal (part): the Shopwise page from the gym',
        code: shopwiseStrict,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'This test adds two todos, **buy milk** and **call mum**, then ticks a checkbox. Every todo row has its own tick box, and each one is named `Toggle Todo`. What happens on the last line? If it stops, what do you think the `aka` suggestions will say?',
        te: 'Ee test rendu todos add chesthundi — **buy milk**, **call mum** — tarvatha oka checkbox tick chesthundi. Prathi todo row ki sontha tick box undi, prathi daani peru `Toggle Todo`. Last line lo emi jaruguthundi? Aagipothe, `aka` suggestions emi cheptayi anukuntunnav?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/first.spec.ts (second test)',
        code: `test('tick a todo', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const newTodo = page.getByPlaceholder('What needs to be done?');
  await newTodo.fill('buy milk');
  await newTodo.press('Enter');
  await newTodo.fill('call mum');
  await newTodo.press('Enter');
  await page.getByRole('checkbox', { name: 'Toggle Todo' }).check();
});`,
      },
      nudge: {
        en: 'Count the tick boxes on the page after two todos. Then ask: what makes each one different from the other?',
        te: 'Rendu todos tarvatha page lo enni tick boxes untayo count cheyyi. Tarvatha adugu: okkokkati inkodaani nundi ela different?',
      },
      reveal: {
        en: 'It stops at once with `strict mode violation: getByRole(\'checkbox\', { name: \'Toggle Todo\' }) resolved to 2 elements`. Both numbered lines show the same element, `<input class="toggle" type="checkbox" aria-label="Toggle Todo"/>`, so the element alone cannot tell them apart. The `aka` suggestions can: `getByRole(\'listitem\').filter({ hasText: \'buy milk\' }).getByLabel(\'Toggle Todo\')`, and the same with `\'call mum\'`.\n\nPlaywright found what makes each one different: the text in its row. Find the row first, then the checkbox inside it. Module 3 teaches that pattern properly.',
        te: 'Ventane `strict mode violation: getByRole(\'checkbox\', { name: \'Toggle Todo\' }) resolved to 2 elements` tho aagipothundi. Rendu numbered lines lo same element: `<input class="toggle" type="checkbox" aria-label="Toggle Todo"/>` — so element matrame chusi vaatini veru cheyyalem. `aka` suggestions cheyyagalavu: `getByRole(\'listitem\').filter({ hasText: \'buy milk\' }).getByLabel(\'Toggle Todo\')`, `\'call mum\'` tho kuda same.\n\nOkkokkati ela different o Playwright kanipettindi: daani row lo unna text. Mundu row kanipettu, tarvatha daani lopala checkbox. Ee pattern ni Module 3 lo sariga nerchukuntav.',
      },
    },

    /* 3. Do: pick the right element out of a long list */
    {
      kind: 'do',
      task: 'write',
      decision:
        'Find the one element the test means (the logo: href="/", class navbar__brand) in a 9-item strict-mode list on a page she has not seen, then turn that line into a working locator. Show only showed the list format, on a different page.',
      prompt: {
        en: 'This test should click the Playwright logo in the top bar, which goes back to the home page. The locator matched 9 links. Find the logo in the list, then **write line 5** so it clicks only that one.',
        te: 'Ee test top bar lo Playwright logo ni click cheyyali — adi home page ki teeskelthundi. Locator 9 links ni match chesindi. List lo logo ni kanipettu, tarvatha adi okkate click ayyela **line 5 raayi**.',
      },
      context: {
        lang: 'text',
        filename: 'terminal: logo.spec.ts',
        code: logoStrict,
      },
      answerLang: 'ts',
      placeholder: 'await page.…',
      check: {
        accept: [
          /^await page\.getByRole\('link', ?\{ ?name: ?'Playwright logo Playwright'(, ?exact: ?true)? ?\}\)\.click\(\)$/,
          /^await page\.getByRole\('link', ?\{ ?name: ?'Playwright logo' ?\}\)\.click\(\)$/,
          /^await page\.getByRole\('link', ?\{ ?name: ?'Playwright' ?\}\)\.(first\(\)|nth\(0\))\.click\(\)$/,
          /^await page\.locator\('a?\.navbar__brand'\)\.click\(\)$/,
        ],
        almost: [
          {
            when: /\.nth\([1-8]\)|\.last\(\)/,
            say: {
              en: 'Almost — that picks a different link from the list. The logo goes home: look for the line with `href="/"`.',
              te: 'Daggaraki vachav — adi list lo vere link ni select chesthundi. Logo home ki velthundi: `href="/"` unna line chudu.',
            },
          },
          {
            when: /How to install|Installing|Updating|Training|playwright\.config|Direct link/,
            say: {
              en: 'Almost — that is one of the other links. The logo goes to the home page: look for `href="/"`.',
              te: 'Daggaraki vachav — adi migatha links lo okati. Logo home page ki velthundi: `href="/"` kosam chudu.',
            },
          },
          {
            when: /getByRole\('link', ?\{ ?name: ?'Playwright' ?\}\)\.click/,
            say: {
              en: 'Almost — that is the line that matched 9. Find the logo\'s line in the list; what comes after its `aka` is a locator for just that one.',
              te: 'Daggaraki vachav — 9 ni match chesindi ade line. List lo logo line kanipettu; daani `aka` tarvatha unnadi aa okkadaanike locator.',
            },
          },
          {
            when: /^(?!await )page\./,
            say: {
              en: 'Close. Look at the very start of the line: what goes in front of every step that talks to the browser?',
              te: 'Daggaraki vachav. Line start chudu: browser tho maatlade prathi step mundu emi untundi?',
            },
          },
          {
            when: /Playwright logo( Playwright)?' ?\}\)$/,
            say: {
              en: 'Close. The locator is right. What does line 5 do with it?',
              te: 'Daggaraki vachav. Locator correct. Line 5 daanitho emi chesthundi?',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: find the line in the list with `href="/"` and the class `navbar__brand`, and use what comes after its `aka`.',
          te: 'Daggaraki vachav — ee part inkosari chudu: list lo `href="/"`, class `navbar__brand` unna line kanipettu, daani `aka` tarvatha unnadi vaadu.',
        },
      },
      hints: [
        {
          en: 'Read the 9 lines like a list of suspects. Which one goes to the home page? Look at each `href`.',
          te: '9 lines ni suspects list laaga chadhuvu. E okati home page ki velthundi? Prathi `href` chudu.',
        },
        {
          en: 'Number 1 has `href="/"` and the class `navbar__brand`: that is the logo. Its line ends with an `aka` suggestion. The name has the word Playwright twice because the logo picture\'s text, `Playwright logo`, is read together with the word next to it.',
          te: 'Number 1 ki `href="/"`, class `navbar__brand` unnayi — adi logo. Daani line `aka` suggestion tho end avthundi. Name lo Playwright rendu sarlu undi, endukante logo picture text `Playwright logo`, pakkana unna word tho kalipi chadavabaduthundi.',
        },
        {
          code: "await page.getByRole('link', { name: 'Playwright logo Playwright' }).click();",
          why: {
            en: 'It is Playwright\'s own suggestion for element number 1, so it matches that link and nothing else. With one match, strict mode lets the click through, and it goes to the home page.',
            te: 'Idi element number 1 kosam Playwright sontha suggestion — so aa link ni matrame match chesthundi. Okkate match unte strict mode click ni allow chesthundi, adi home page ki velthundi.',
          },
        },
      ],
      success: {
        en: 'That matches the logo link, number 1, and nothing else, so strict mode lets the click through. The numbered list told you which one it was.',
        te: 'Adi logo link ni — number 1 ni — matrame match chesthundi, so strict mode click ni allow chesthundi. Adi e okato numbered list eh cheppindi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: Selenium\'s `findElement` quietly takes the first match. Why does Playwright stop instead?',
        te: 'Nee maatallo cheppu: Selenium `findElement` emi cheppakunda first match teesukuntundi. Playwright enduku aagipothundi?',
      },
      starter: {
        en: 'Because taking the first match…',
        te: 'Endukante first match teesukovadam…',
      },
      modelAnswer: {
        en: 'Because taking the first match is a guess. If the page changes order, or another matching element appears, the test would click something else and might even still pass, for a reason nobody intended. Stopping with every match listed makes you say exactly which element you mean, and the numbered list with its `aka` suggestions shows you how.',
        te: 'Endukante first match teesukovadam oka guess. Page order maarina, leka inko matching element vachina, test vere daanni click chesthundi — evaru anukoni kaaranam tho pass kuda avvochu. Anni matches list chesi aagipothe, e element ani nuvve exact ga cheppali — numbered list, `aka` suggestions ela cheppalo chupisthayi.',
      },
      keyIdeas: [
        { en: 'Taking the first match is a guess', te: 'First match teesukovadam oka guess' },
        {
          en: 'A guess can click a different element without anyone noticing',
          te: 'Guess evaru gamaninchakunda vere element ni click cheyyochu',
        },
        {
          en: 'The numbered list shows how to point at just one',
          te: 'Okkadaanine ela point cheyyalo numbered list chupisthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Break number three: a locator that matches twice. You will read the `aka` lines and use one of them to fix it.',
        te: 'Break number three: rendu sarlu match ayye locator. `aka` lines chadivi, vaatilo okati vaadi fix chesthav.',
      },
      steps: [
        {
          text: {
            en: 'Open `tests/first.spec.ts` and add this second test below the first one, then save. (`fill` types into a field and `press(\'Enter\')` presses a key; Module 6 covers both.)',
            te: '`tests/first.spec.ts` open chesi, first test kinda ee rendo test add chesi save cheyyi. (`fill` field lo type chesthundi, `press(\'Enter\')` key nokkuthundi; rendu Module 6 lo.)',
          },
          code: {
            lang: 'ts',
            filename: 'tests/first.spec.ts (add below)',
            code: `test('tick a todo', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const newTodo = page.getByPlaceholder('What needs to be done?');
  await newTodo.fill('buy milk');
  await newTodo.press('Enter');
  await newTodo.fill('call mum');
  await newTodo.press('Enter');
  await page.getByRole('checkbox', { name: 'Toggle Todo' }).check();
});`,
          },
        },
        {
          text: { en: 'Run the file in Chromium:', te: 'File ni Chromium lo run cheyyi:' },
          command: 'npx playwright test first.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Read the two numbered lines. Which one is the **call mum** row? Copy what comes after its `aka`.',
            te: 'Rendu numbered lines chadhuvu. **call mum** row edi? Daani `aka` tarvatha unnadi copy cheyyi.',
          },
        },
        {
          text: {
            en: 'Replace the last line of the test with it, keeping `await page.` in front and `.check();` at the end. It should look like this:',
            te: 'Test last line ni daanitho replace cheyyi — mundu `await page.`, chivara `.check();` unchu. Ila undali:',
          },
          code: {
            lang: 'ts',
            code: "  await page.getByRole('listitem').filter({ hasText: 'call mum' }).getByLabel('Toggle Todo').check();",
          },
        },
        {
          text: { en: 'Save and run again:', te: 'Save chesi malli run cheyyi:' },
          command: 'npx playwright test first.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'The first run stops at once (no 30-second wait) with `strict mode violation: … resolved to 2 elements` and two `aka` suggestions, one per todo. After your fix: `2 passed`.',
        te: 'First run ventane aagipothundi (30 seconds wait ledu) — `strict mode violation: … resolved to 2 elements`, okko todo ki okati chopuna rendu `aka` suggestions. Nee fix tarvatha: `2 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'VS Code underlines the new line in red',
            te: 'VS Code kotha line kinda red underline chupisthondi',
          },
          fix: {
            en: 'Check the brackets. The `aka` part ends with `getByLabel(\'Toggle Todo\')`, and then comes `.check();`. Compare with the line in the step above, character by character.',
            te: 'Brackets check cheyyi. `aka` part `getByLabel(\'Toggle Todo\')` tho end avthundi, tarvatha `.check();` vasthundi. Paina step lo line tho okko character compare cheyyi.',
          },
        },
        {
          symptom: {
            en: 'The error starts with `page.goto:` and mentions `net::ERR_`',
            te: 'Error `page.goto:` tho start ayyi `net::ERR_` ani untundi',
          },
          fix: {
            en: 'The test could not reach the TodoMVC site. Check your internet connection and run it again.',
            te: 'Test TodoMVC site ni reach avvaledu. Internet connection check chesi malli run cheyyi.',
          },
        },
      ],
    },
  ],
});
