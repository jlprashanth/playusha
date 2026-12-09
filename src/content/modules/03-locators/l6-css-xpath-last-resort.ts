import { defineLesson } from '../../curriculum';

export default defineLesson({
  id: 'm03-l06-css-xpath-last-resort',
  title: {
    en: 'Why CSS and XPath are the last resort',
    te: 'CSS, XPath enduku chivari ashrayam',
  },
  minutes: 12,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Your Selenium instinct is to inspect the DOM and build a selector from the markup: a class, an id, or an XPath that walks down the tree. Those selectors are coupled to how the page is built, so a design refresh that renames a class, or any new `<div>`, can break them while the page works perfectly. `getByRole`, `getByLabel` and `getByText` are coupled to what the user sees, and that changes only when the product itself changes. Keep `locator(\'css\')` and XPath for the rare element with no role, label, text or test id.',
        te: 'Nee Selenium instinct: DOM inspect chesi markup nundi selector build cheyyadam — class, id, leka tree lo kindaki velle XPath. Aa selectors page ela build ayyindo daanitho kattesi untayi, so class peru maarche design refresh, leka e kotha `<div>` aina, page baaga pani chesthunna vaatini break cheyyagaladu. `getByRole`, `getByLabel`, `getByText` user ki kanipinchedi tho katti untayi, adi product maarinappudu maatrame maarutundi. `locator(\'css\')`, XPath ni role, label, text, test id ledu ane arudaina element kosam unchu.',
      },
      selenium: {
        java: {
          lang: 'java',
          code: `driver.findElement(By.cssSelector("div.col-md-4 > button.btn.btn-success"));`,
        },
        playwright: {
          lang: 'ts',
          code: `page.getByRole('button', { name: 'Place order' });`,
        },
        note: {
          en: 'The Selenium line depends on a class name and on how the layout is nested. The Playwright line depends on a button with the words Place order.',
          te: 'Selenium line class peru, layout nesting meeda aadharapadi undi. Playwright line Place order ane words unna button meeda aadharapadi undi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'Two tests click the same Sign in button, and both pass today. The release notes for the next version say: "Design refresh: the button class `btn-primary` is now `button-main`, and the form moved into a card. Nothing else changed, and the button still works." Which of the two goes red after the release? What does the red one tell you about the product?',
        te: 'Rendu tests ade Sign in button ni click chesthayi, rendu ippudu pass avthayi. Next version release notes: "Design refresh: button class `btn-primary` ippudu `button-main`, form oka card lopalaki vellindi. Inkemi maaralyedu, button ippatiki pani chesthundi." Release tarvatha rendu lo edi red avthundi? Aa red daani gurinchi product gurinchi neeku emi cheptundi?',
      },
      code: {
        lang: 'ts',
        code: `// Test A
await page.locator('form .row > button.btn-primary').click();

// Test B
await page.getByRole('button', { name: 'Sign in' }).click();`,
      },
      nudge: {
        en: 'For each test, ask: what exactly does it need to find the button? Is any of it in the release notes?',
        te: 'Prathi test ki adugu: button ni kanukkodaniki daaniki exactly emi kavali? Daanilo edaina release notes lo undaa?',
      },
      reveal: {
        en: 'Test A goes red. It waits until the time runs out, and its call log says only `waiting for locator(\'form .row > button.btn-primary\')`. The button is on the page and works, so the test is red for a reason no user would ever notice. Test B carries on passing, because it looks for a button called Sign in, and that did not change.\n\nIt works the other way too. If Test B ever goes red, the button probably lost its role or its words, which a user would notice. That red is worth a look.',
        te: 'Test A red avthundi. Time aipoye varaku wait chesthundi, daani call log `waiting for locator(\'form .row > button.btn-primary\')` maatrame antundi. Button page lo undi, pani chesthundi, so test red avvadaniki kaaranam e user ki kanipinchadu. Test B pass avthune untundi, endukante adi Sign in ane button kosam chusthundi, adi maaralyedu.\n\nIdi ee vaipu kuda pani chesthundi. Test B eppudaina red aithe, button role leka words kolpoyindi ani artham, adi user ki kanipisthundi. Aa red chudataniki viluvaindi.',
      },
    },

    /* 3. Do: sort locators by what they are coupled to */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Sort four locators by what each one is coupled to (class names, position, a test id that is not in the markup, or the role and words a user sees) and pick the only one that survives a redesign that keeps the words. Show compared one CSS selector with one role locator on a different element.',
      prompt: {
        en: 'Next sprint the team swaps its CSS framework. Every class name changes and the layout is rebuilt, but the page keeps the same words, and the link is still a link. Below is the markup of the invoice link today. **Which locator still finds it after the redesign?**',
        te: 'Next sprint team CSS framework maarchutundi. Prathi class peru maarutundi, layout malli build avthundi, kaani page lo words ade, link inka link ye. Kinda ippudu invoice link markup undi. **Redesign tarvatha e locator daanini inka kanukkuntundi?**',
      },
      context: {
        lang: 'text',
        filename: 'the markup today',
        code: `<div class="row">
  <div class="col-md-4 order-summary">
    <a class="btn btn-outline-secondary btn-sm" href="/invoice/1042">Download invoice</a>
  </div>
</div>`,
      },
      options: [
        {
          label: { en: '`page.locator(\'div.col-md-4 > a.btn\')`', te: '`page.locator(\'div.col-md-4 > a.btn\')`' },
          correct: false,
          feedback: {
            en: 'Almost — look at what it depends on: two class names and how the divs are nested. The redesign renames and rebuilds both, so this finds nothing.',
            te: 'Daggaraki vachav — idi edi meeda aadharapadutundo chudu: rendu class names, divs ela nested ayyayo. Redesign rendu maarchi, malli build chesthundi, so idi emi dorakadu.',
          },
        },
        {
          label: { en: '`page.locator(\'//div[2]/div/a\')`', te: '`page.locator(\'//div[2]/div/a\')`' },
          correct: false,
          feedback: {
            en: 'Almost — this one counts: the second div, a div inside it, then a link. It depends on exactly how deep and in which position the link sits, and a rebuilt layout moves it.',
            te: 'Daggaraki vachav — idi lekka vestundi: rendo div, daani lopala div, tarvatha link. Link entha lopala, e position lo undo daanimeeda aadharapadutundi, malli build chesina layout daanini kadiltundi.',
          },
        },
        {
          label: {
            en: '`page.getByRole(\'link\', { name: \'Download invoice\' })`',
            te: '`page.getByRole(\'link\', { name: \'Download invoice\' })`',
          },
          correct: true,
          feedback: {
            en: 'It asks for a link with the words Download invoice, which is what the user sees. The classes and the layout can change freely, and this still finds the one link.',
            te: 'Idi Download invoice ane words unna link adugutundi, adi user ki kanipinchedi. Classes, layout ishtam vachinattu maarochu, idi inka aa okka link ni kanukkuntundi.',
          },
        },
        {
          label: { en: '`page.getByTestId(\'download-invoice\')`', te: '`page.getByTestId(\'download-invoice\')`' },
          correct: false,
          feedback: {
            en: 'Almost — look at the markup again: there is no `data-testid` on the link today. A test id is a good choice when the developers have added one, but this locator would find nothing until they do.',
            te: 'Daggaraki vachav — markup malli chudu: link ki ippudu `data-testid` ledu. Developers add chesthe test id manchi choice, kaani vaallu add chese varaku ee locator emi kanukkadu.',
          },
        },
      ],
      hints: [
        {
          en: 'For each locator, ask: what does it need on the page to find the link? Is it a word the user sees, or something a developer chose?',
          te: 'Prathi locator ki adugu: link kanukkodaniki page lo daaniki emi kavali? User chuse word aa, leka developer ennukunnadi aa?',
        },
        {
          en: 'The redesign changes class names and layout, and keeps the words and the role. Cross out every locator that needs a class, a position, or something that is not in the markup.',
          te: 'Redesign class names, layout maarchutundi, words, role unchutundi. Class, position leka markup lo leni daani kavalsina prathi locator ni kotti veyyi.',
        },
        {
          text: {
            en: '`page.getByRole(\'link\', { name: \'Download invoice\' })`',
            te: '`page.getByRole(\'link\', { name: \'Download invoice\' })`',
          },
          why: {
            en: 'It is the only one that depends on nothing but the role and the words, which the redesign leaves alone.',
            te: 'Role, words tappa inkemi meeda aadharapadani okate idi, redesign vaatini muttukodu.',
          },
        },
      ],
      success: {
        en: 'That one depends only on the role and the words, which the redesign leaves alone. CSS and XPath are still there for an element with no role, label, text or test id, but they are the last thing to try.',
        te: 'Adi role, words meeda maatrame aadharapadutundi, redesign vaatini muttukodu. Role, label, text, test id lenappudu CSS, XPath unnayi, kaani avi chivari ashrayam.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: your Selenium habit is to read the markup and build a selector. What do you do in Playwright instead, and why?',
        te: 'Nee maatallo cheppu: nee Selenium alavaatu markup chadivi selector build cheyyadam. Playwright lo daani badulu emi chestav, enduku?',
      },
      starter: {
        en: 'Instead of reading the markup, I ask…',
        te: 'Markup chadavakunda, nenu adugutanu…',
      },
      modelAnswer: {
        en: 'Instead of reading the markup, I describe the element the way a user perceives it: what kind of thing it is and what it is called, so role and name first, then label, placeholder or text. A class or an XPath is coupled to how the page is built, so it breaks when the design changes, even though the page still works. A description coupled to what the user sees only breaks when the product changes, and that is a break worth looking at. CSS and XPath stay as the last resort, for elements with nothing a user could name.',
        te: 'Markup chadavakunda, user aa element ni ela perceive chesthado ala describe chesthanu: adi ye rakam, daani peru enti — mundu role, name, tarvatha label, placeholder leka text. Class leka XPath page ela build ayyindo daanitho katti untayi, so design maarinappudu page pani chesthunna kuda break avthayi. User ki kanipinchedi tho katti unna description product maarinappudu maatrame break avthundi, adi chudataniki viluvaina break. CSS, XPath chivari ashrayam ga untayi, user peru pettaleni daani kosam.',
      },
      keyIdeas: [
        {
          en: 'Describe the element the way a user perceives it',
          te: 'User perceive chese laage element ni describe cheyyi',
        },
        {
          en: 'A class or an XPath is coupled to how the page is built, so a redesign breaks it',
          te: 'Class leka XPath page ela build ayyindo daanitho katti untundi, so redesign daanini break chesthundi',
        },
        {
          en: 'CSS and XPath are for elements that have nothing a user could name',
          te: 'CSS, XPath user peru pettaleni elements kosam',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Run the design refresh yourself. No website is needed: the test loads a small page, the way the page looks after the release, and runs both locators against it.',
        te: 'Design refresh ni neeve run cheyyi. Website avasaram ledu: test chinna page load chesthundi — release tarvatha page ela untundo ala — mariyu rendu locators ni daani meeda run chesthundi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make a new file called `refresh.spec.ts`, paste this in and save. `after` is the page after the release. The `timeout` on each click is only there so the red one stops after 3 seconds.',
            te: '`tests` folder lo `refresh.spec.ts` ane kotha file create chesi, idi paste chesi save cheyyi. `after` ante release tarvatha page. Prathi click meeda `timeout` red ayyedi 3 seconds lo aagadaniki maatrame.',
          },
          code: {
            lang: 'ts',
            filename: 'tests/refresh.spec.ts',
            code: `import { test } from '@playwright/test';

// The Sign in page after the design refresh: new class name, button moved into a card.
const after = \`
  <main>
    <section class="card">
      <form><button type="submit" class="button-main">Sign in</button></form>
    </section>
  </main>\`;

test('Test A: by CSS, after the refresh', async ({ page }) => {
  await page.setContent(after);
  await page.locator('form .row > button.btn-primary').click({ timeout: 3000 });
});

test('Test B: by role and name, after the refresh', async ({ page }) => {
  await page.setContent(after);
  await page.getByRole('button', { name: 'Sign in' }).click({ timeout: 3000 });
});`,
          },
        },
        {
          text: { en: 'Run it:', te: 'Run cheyyi:' },
          command: 'npx playwright test refresh.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Which test goes red? Read its call log: what is it waiting for, and is the button on the page?',
            te: 'Edi red avthundi? Daani call log chaduvu: adi daani kosam wait chesthundi, button page lo undaa?',
          },
        },
        {
          text: {
            en: 'Now change what the user sees: in `after`, change the words `Sign in` on the button to `Log in`, save, and run again. Which tests go red now, and does that red mean something different?',
            te: 'Ippudu user ki kanipinchedi maarchu: `after` lo button meeda `Sign in` words ni `Log in` ga maarchi, save chesi, malli run cheyyi. Ippudu e tests red avthayi, aa red ki veru artham undaa?',
          },
          command: 'npx playwright test refresh.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'The first run ends with `1 failed` and `1 passed`: Test A waits for `locator(\'form .row > button.btn-primary\')` and stops, and Test B passes. After you change the words to `Log in`, both tests go red, and this time the page really did change what the user sees.',
        te: 'First run `1 failed`, `1 passed` tho end avthundi: Test A `locator(\'form .row > button.btn-primary\')` kosam wait chesi aagipothundi, Test B pass avthundi. Words ni `Log in` ga maarchina tarvatha rendu tests red avthayi, ee sari page nijamga user ki kanipinchedi maarchindi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'Test A passes, which you did not expect',
            te: 'Test A pass avthundi, nuvvu anukoledu',
          },
          fix: {
            en: 'Check that `after` has `class="button-main"` and no `class="row"` anywhere. The locator in Test A needs both `.row` and `.btn-primary`.',
            te: '`after` lo `class="button-main"` undi, `class="row"` ekkada levu ani check cheyyi. Test A locator ki `.row`, `.btn-primary` rendu kavali.',
          },
        },
      ],
    },
  ],
});
