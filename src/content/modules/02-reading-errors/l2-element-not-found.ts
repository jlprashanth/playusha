import { defineLesson } from '../../curriculum';
import { buttonNotLink, getStartdNotFound } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'When a locator matches nothing, Playwright does not stop at once: it keeps waiting for a matching element to appear. In the call log you see `waiting for getByRole(…)` and then nothing more, which means it never found a match. A `click()` has no time limit of its own, so it waits until the whole test runs out of time, 30 seconds by default. That call log is usually printed here, but when the test clock stops a click, Playwright can leave it out. When it is there, compare the locator in it with the real page, letter by letter.',
        te: 'Locator edi match cheyyakapothe, Playwright ventane aagadu — match ayye element vasthundemo ani wait chesthune untundi. Call log lo `waiting for getByRole(…)` vasthundi, tarvatha inkemi raadu — ante adi okka match kuda kanipettaledu. `click()` ki sontha time limit ledu, so motham test time aipoye varaku, default ga 30 seconds, wait chesthundi. Ee call log ikkada saadharanam ga print avthundi, kaani test clock oka click ni aapinappudu Playwright daanini vadileyochu. Adi unte, daanilo unna locator ni real page tho letter by letter compare cheyyi.',
      },
      code: {
        lang: 'text',
        filename: 'terminal: example.spec.ts, one letter missing',
        code: getStartdNotFound,
      },
    },

    /* 2. Predict: where does the caret go when the locator is made early? */
    {
      kind: 'predict',
      question: {
        en: 'Here the locator is made on line 4, **before** the page has even opened, and used on line 6. The name is misspelled again. When this test goes red, which line will the `>` point at: line 4 or line 6? Why do you think so?',
        te: 'Ikkada locator line 4 lo create avthundi — page open avvakamundhe — line 6 lo use avthundi. Name malli misspell ayyindi. Ee test red ayinappudu `>` e line ni chupisthundi: line 4 aa, line 6 aa? Enduku ala anukuntunnav?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/lazy.spec.ts',
        code: `import { test, expect } from '@playwright/test';

test('get started link', async ({ page }) => {
  const getStarted = page.getByRole('link', { name: 'Get startd' });
  await page.goto('https://playwright.dev/');
  await getStarted.click();
});`,
      },
      nudge: {
        en: 'When does Playwright actually go looking for the link: when you describe it, or when you ask it to do something?',
        te: 'Playwright link kosam asalu eppudu vethukuthundi: nuvvu daanni describe chesinappudu aa, leka daanitho edaina cheyyamani adiginappudu aa?',
      },
      reveal: {
        en: 'Line 6, with the caret under `click`: `> 6 |   await getStarted.click();`. Line 4 ran without any problem, even though the page was still blank.\n\nMaking a locator searches nothing. It is a description, like writing down an address before anyone has gone to the house. Playwright only looks at the page when an action or an assertion uses the locator, and it looks again, fresh, every time. That is why errors point at the action and not at `getByRole`. Module 3 builds on this: locators are **lazy**.',
        te: 'Line 6, caret `click` kinda: `> 6 |   await getStarted.click();`. Page inka blank ga unna kuda, line 4 emi problem lekunda run ayyindi.\n\nLocator create cheyyadam emi vethakadu. Adi oka description matrame — evaru intiki vellakamundhe address raasi pettukunnattu. Action leka assertion aa locator ni use chesinappude Playwright page lo chusthundi, prathi sari fresh ga malli chusthundi. Anduke errors `getByRole` ni kaadu, action ni chupisthayi. Module 3 lo idi inka munduku teeskeltham: locators **lazy**.',
      },
    },

    /* 3. Do: diagnose from the call log + the real element */
    {
      kind: 'do',
      task: 'write',
      decision:
        'Compare the locator in the call log with the real element from DevTools and spot that the ROLE is the mismatch (button vs an <a href>, which is a link), not the name. Show only had a misspelled name; here the name is right.',
      prompt: {
        en: 'A teammate\'s copy of the **get started link** test waits 30 seconds and goes red. Below is the error, and the real element copied from the browser\'s DevTools. The name is spelled right this time. **What is the locator asking for that the page does not have?** Write a fixed line 14.',
        te: 'Mana teammate copy chesina **get started link** test 30 seconds wait chesi red ayyindi. Kinda error undi, browser DevTools nundi copy chesina asalu element kuda undi. Ee sari name spelling correct ga undi. **Page lo leni edi locator adugutondi?** Fix chesina line 14 raayi.',
      },
      context: {
        lang: 'text',
        filename: 'terminal, then DevTools',
        code: `${buttonNotLink}

# The element on the page (right-click Get started → Inspect):
<a class="getStarted_Sjon" href="/docs/intro">Get started</a>`,
      },
      answerLang: 'ts',
      placeholder: 'await page.…',
      check: {
        accept: [
          /^await page\.getByRole\('link', ?\{ ?name: ?'[Gg]et [Ss]tarted'(, ?exact: ?true)? ?\}\)\.click\((\{ ?timeout: ?\d+ ?\})?\)$/,
          /^await page\.getByText\('Get started'(, ?\{ ?exact: ?true ?\})?\)\.click\(\)$/,
          /^await page\.locator\('a?\.getStarted_Sjon'\)\.click\(\)$/,
        ],
        almost: [
          {
            when: /getByRole\('button'/,
            say: {
              en: 'Almost — that still asks for a **button**. Look at the tag DevTools shows: `<a href=…>`. What role does a link have?',
              te: 'Daggaraki vachav — adi inka **button** ne adugutondi. DevTools chupinche tag chudu: `<a href=…>`. Link ki e role untundi?',
            },
          },
          {
            when: /startd/,
            say: {
              en: 'Almost — `startd` was the typo in the Show step. Here the name was already right: copy it from the element, `Get started`.',
              te: 'Daggaraki vachav — `startd` Show step lo typo. Ikkada name already correct: element nundi copy cheyyi, `Get started`.',
            },
          },
          {
            when: /force/,
            say: {
              en: 'Almost — `force` changes how a click happens, not what is searched for. The call log shows it never found a match at all.',
              te: 'Daggaraki vachav — `force` click ela jarugutundo maarusthundi, emi vethakalo kaadu. Call log prakaram adi asalu okka match kuda kanipettaledu.',
            },
          },
          {
            when: /timeout/i,
            say: {
              en: 'Almost — more time will not help: in 30 seconds it never found a single match. What it is looking for is not on the page.',
              te: 'Daggaraki vachav — inka time isthe help avvadu: 30 seconds lo okka match kuda dorakaledu. Adi vethukuthunnadi page lo ledu.',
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
            when: /getByRole\('link', ?\{ ?name: ?'[Gg]et [Ss]tarted' ?\}\)$/,
            say: {
              en: 'Close. The locator is right now. What does line 14 do with it?',
              te: 'Daggaraki vachav. Locator ippudu correct. Line 14 daanitho emi chesthundi?',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: compare `getByRole(\'button\', …)` in the call log with the element from DevTools, `<a …>`. The name matches; something else does not.',
          te: 'Daggaraki vachav — ee part inkosari chudu: call log lo `getByRole(\'button\', …)` ni DevTools element `<a …>` tho compare cheyyi. Name match avthondi; inkedo match avvatledu.',
        },
      },
      hints: [
        {
          en: 'The call log shows exactly what Playwright looked for. Split it into two parts, the role and the name, and check each one against the element from DevTools.',
          te: 'Playwright emi vethikindo call log exact ga chupisthundi. Daanni rendu parts ga vidadheeyi — role, name — prathi daanni DevTools element tho check cheyyi.',
        },
        {
          en: 'The name `Get started` matches the text. But the element is an `<a href>`, and an `<a href>` has the role **link**, not button.',
          te: 'Name `Get started` text tho match avthondi. Kaani element `<a href>`, `<a href>` ki role **link**, button kaadu.',
        },
        {
          code: "await page.getByRole('link', { name: 'Get started' }).click();",
          why: {
            en: 'The page has a link named Get started and no button with that name, so `getByRole(\'button\', …)` waited the full 30 seconds for something that would never appear. Asking for the role the element really has finds it at once.',
            te: 'Page lo Get started ane link undi, aa peru tho button ledu — so `getByRole(\'button\', …)` eppatiki raani daani kosam motham 30 seconds wait chesindi. Element ki nijamga unna role adigithe ventane dorukuthundi.',
          },
        },
      ],
      success: {
        en: 'Exactly. The call log showed what was asked for, DevTools showed what was there, and the difference was the role.',
        te: 'Exactly. Emi adigindo call log chupinchindi, emi undo DevTools chupinchindi — teda role lo undi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: the locator was made on one line and used on another. Why did the error point at the line that used it?',
        te: 'Nee maatallo cheppu: locator oka line lo create ayyi, inko line lo use ayyindi. Error use chesina line ne enduku chupinchindi?',
      },
      starter: {
        en: 'Because a locator…',
        te: 'Endukante locator…',
      },
      modelAnswer: {
        en: 'Because making a locator does not search the page; it only describes what to find. Playwright looks for the element when an action like `click()` or an assertion uses the locator, so that is the line where it waited, and the line where it ran out of time. It also means a locator can be made before the page has loaded and still find the element later.',
        te: 'Endukante locator create cheyyadam page ni vethakadu — emi kanipettalo describe matrame chesthundi. `click()` laanti action leka assertion locator ni use chesinappude Playwright element kosam chusthundi — so wait chesindi aa line lone, time aipoyindi aa line lone. Ante page load avvakamundhe locator create chesina, tarvatha adi element ni kanipedthundi.',
      },
      keyIdeas: [
        { en: 'A locator is a description, not a search', te: 'Locator oka description, search kaadu' },
        {
          en: 'The search happens when an action or assertion uses it',
          te: 'Action leka assertion use chesinappude search jarugutundi',
        },
        { en: 'So the error points at the action', te: 'Anduke error action ni chupisthundi' },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Break number two: misspell a locator in the example test, and watch it wait.',
        te: 'Break number two: example test lo locator ni misspell chesi, adi ela wait chesthundo chudu.',
      },
      steps: [
        {
          text: {
            en: 'Open `tests/example.spec.ts`. In the **get started link** test, change `\'Get started\'` to `\'Get startd\'` (delete the second e) and save.',
            te: '`tests/example.spec.ts` open cheyyi. **get started link** test lo `\'Get started\'` ni `\'Get startd\'` ga maarchu (rendo e delete cheyyi), save cheyyi.',
          },
        },
        {
          text: {
            en: 'Run the file in Chromium, and notice roughly how long it takes:',
            te: 'File ni Chromium lo run cheyyi, entha time padthundo gamaninchu:',
          },
          command: 'npx playwright test example.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Read the error. Find the single `waiting for` line in the call log, and see where the caret sits.',
            te: 'Error chadhuvu. Call log lo okkate unna `waiting for` line kanipettu, caret ekkada undo chudu.',
          },
        },
        {
          text: {
            en: 'Put the `e` back, save, and run again:',
            te: '`e` malli pettu, save chesi, malli run cheyyi:',
          },
          command: 'npx playwright test example.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'After about 30 seconds: `1 failed` and `1 passed` (the **has title** test is fine). The error starts with `Test timeout of 30000ms exceeded.`, the call log, when it is printed, has only `waiting for getByRole(\'link\', { name: \'Get startd\' })`, and the caret is under `click`. After the fix: `2 passed`.',
        te: 'Daadhapu 30 seconds tarvatha: `1 failed`, `1 passed` (**has title** test baagane undi). Error `Test timeout of 30000ms exceeded.` tho start avthundi, call log print ayithe daanilo `waiting for getByRole(\'link\', { name: \'Get startd\' })` okkate untundi, caret `click` kinda untundi. Fix tarvatha: `2 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'I see `Test timeout of 30000ms exceeded.` and no call log',
            te: '`Test timeout of 30000ms exceeded.` kanipisthundi, call log ledu',
          },
          fix: {
            en: 'That is how Playwright behaves, not something you did: when the whole test runs out of time while a click is still retrying, whether the call log is printed is a race. The caret under `click` and the locator on that line still tell you what it was waiting for.',
            te: 'Adi Playwright behaviour, nuvvu chesindi emi kaadu: click inka retry chesthundaga motham test time aipothe, call log print avthundo ledo oka race. `click` kinda unna caret, aa line lo locator ye daani kosam wait chesindo cheptayi.',
          },
        },
        {
          symptom: {
            en: 'It stopped straight away, not after 30 seconds',
            te: '30 seconds kaadu, ventane aagipoyindi',
          },
          fix: {
            en: 'Read the error line. If it says `strict mode violation`, the locator matched more than one element; that is Lesson 3. If it mentions `page.goto` and `net::ERR_`, the page did not load, so check your internet.',
            te: 'Error line chadhuvu. `strict mode violation` ani unte, locator okati kanna ekkuva elements ni match chesindi — adi Lesson 3. `page.goto`, `net::ERR_` ani unte page load avvaledu — internet check cheyyi.',
          },
        },
        {
          symptom: {
            en: 'After putting the e back, it still says `Get startd`',
            te: 'e malli pettina tarvatha kuda `Get startd` ane vasthondi',
          },
          fix: {
            en: 'The file was not saved. Press **Ctrl + S**, then run again.',
            te: 'File save avvaledu. **Ctrl + S** nokki, malli run cheyyi.',
          },
        },
      ],
    },
  ],
});
