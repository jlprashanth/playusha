import { defineLesson } from '../../curriculum';

export default defineLesson({
  id: 'm03-l02-role-and-name',
  title: {
    en: 'getByRole and the accessible name',
    te: 'getByRole mariyu accessible name',
  },
  minutes: 12,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Every element on a page has a role, which is what kind of thing it is for a user: a button, a link, a checkbox, a heading. Most also have an accessible name, which is what it is called: the text on a button, the label of a field, the `aria-label` of an icon. `getByRole(\'button\', { name: \'Sign in\' })` asks for exactly that, the way a screen reader user finds it, so it keeps working when classes, ids and layout change. Reach for it first, and use the Accessibility tab in Chrome DevTools to see the role and name of any element.',
        te: 'Page lo prathi element ki oka role untundi — user ki adi ye rakam: button, link, checkbox, heading. Chaala vaatiki accessible name kuda untundi — daani peru: button meeda text, field label, icon `aria-label`. `getByRole(\'button\', { name: \'Sign in\' })` exactly adi adugutundi, screen reader user kanukkune laage, anduke classes, ids, layout maarina idi pani chesthundi. Mundu idi vaadu, mariyu e element role, name aina chudataniki Chrome DevTools lo Accessibility tab vaadu.',
      },
      selenium: {
        java: {
          lang: 'java',
          code: `driver.findElement(By.cssSelector("form .btn.btn-primary[type=submit]"));`,
        },
        playwright: {
          lang: 'ts',
          code: `page.getByRole('button', { name: 'Sign in' });`,
        },
        note: {
          en: 'The Selenium line reads the markup: tag, classes, attribute. The Playwright line reads what a user sees: a button called Sign in.',
          te: 'Selenium line markup chaduvutundi: tag, classes, attribute. Playwright line user ki kanipinchedi chaduvutundi: Sign in ane button.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'On the orders page, each of the five rows ends with a **View** button and a **Cancel** button. The filter chips at the top are buttons too: All, Pending, Shipped, Delivered and **Cancelled**. How many elements does `getByRole(\'button\', { name: \'Cancel\' })` match? Which ones, and what would you add to match only the five row buttons?',
        te: 'Orders page lo five rows prathi daani chivara **View** button, **Cancel** button untayi. Top lo filter chips kuda buttons: All, Pending, Shipped, Delivered, **Cancelled**. `getByRole(\'button\', { name: \'Cancel\' })` enni elements ni match chesthundi? Avi eve, mariyu kevalam five row buttons ni match cheyyalante emi add chestav?',
      },
      code: {
        lang: 'ts',
        code: `await page.getByRole('button', { name: 'Cancel' }).click();`,
      },
      nudge: {
        en: 'When you give a `name`, does Playwright compare the whole name, or does it look for your words inside it?',
        te: '`name` istunnappudu Playwright motham name ni compare chesthunda, leka nee words daani lopala vethukuthunda?',
      },
      reveal: {
        en: 'It matches 6: the five Cancel buttons, and the **Cancelled** chip. A `name` is matched as a part of the accessible name, ignoring capital letters, so "Cancel" is found inside "Cancelled". The Cancelled status in the table is plain text, not a button, so it is not counted.\n\nAdd `exact: true` and the whole name must match, with the same capital letters: `getByRole(\'button\', { name: \'Cancel\', exact: true })` matches the five. That is the reason strict mode stops this click, as in Module 2.',
        te: '6 match avthayi: five Cancel buttons, mariyu **Cancelled** chip. `name` accessible name lo oka part ga match avthundi, capital letters pattinchukodu — anduke "Cancelled" lopala "Cancel" dorukuthundi. Table lo Cancelled status plain text, button kaadu, so daanni lekkaledu.\n\n`exact: true` pedithe motham name match avvali, same capital letters tho: `getByRole(\'button\', { name: \'Cancel\', exact: true })` aa five ni match chesthundi. Module 2 lo laage, ide strict mode ee click ni aapadaniki kaaranam.',
      },
    },

    /* 3. Do: the same word in a button and in plain text */
    {
      kind: 'do',
      task: 'locate',
      page: 'orders',
      target: ['chip-pending'],
      use: 'act',
      decision:
        'The word Pending is on the page three times (a chip and two plain-text statuses), so the text alone cannot choose. She has to work out that the chip is a button and the statuses are not, and use the role to separate them. Show only used a different page.',
      prompt: {
        en: 'The word **Pending** appears three times on the Orders page: on a filter chip at the top, and as the status of two orders. The test must click the **Pending filter**. Write a locator that matches only that chip.',
        te: '**Pending** ane word Orders page lo moodu sarlu kanipisthundi: top lo oka filter chip meeda, mariyu rendu orders status ga. Test **Pending filter** ni click cheyyali. Aa chip ni maatrame match chese locator raayi.',
      },
      hints: [
        {
          en: 'Which of the three can you click to filter the table? What kind of element is it, and what are the other two?',
          te: 'Moodu lo table ni filter cheyyadaniki edi click chestav? Adi ye rakam element, migatha rendu emi?',
        },
        {
          en: 'The chip is a `<button>`. The two statuses are plain text in a `<span>`, with no role of their own. A role only matches elements of that kind, so it can tell them apart.',
          te: 'Chip oka `<button>`. Rendu statuses `<span>` lo plain text, vaatiki sontha role ledu. Role aa rakam elements ni maatrame match chesthundi, so avi veru ani cheppagaladu.',
        },
        {
          code: "page.getByRole('button', { name: 'Pending' })",
          why: {
            en: 'The role button keeps only the chip, and the name Pending picks it from the other buttons. The two Pending statuses are not buttons, so they are never in the running.',
            te: 'Role button chip ni maatrame unchutundi, name Pending migatha buttons nundi daanni pattukuntundi. Rendu Pending statuses buttons kaavu, so avi asalu poti lo ledu.',
          },
        },
      ],
      success: {
        en: 'That is the filter chip and nothing else. The same word can be a button in one place and plain text in another, and the role is what tells them apart.',
        te: 'Idi filter chip, inkemi kaadu. Ade word oka chota button, inko chota plain text avvochu, role ye vaatini veru chesthundi.',
      },
      alsoWorks: [
        "page.getByRole('button', { name: 'Pending', exact: true })",
        "page.locator('.chips').getByText('Pending')",
        "page.getByText('Pending').first()",
        "page.locator('.chips button').filter({ hasText: 'Pending' })",
      ],
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what are a role and an accessible name, and why is the two together a good way to point at an element?',
        te: 'Nee maatallo cheppu: role, accessible name ante emi, mariyu rendu kalipi oka element ni point cheyyadaniki enduku manchi daari?',
      },
      starter: {
        en: 'A role is… and a name is…',
        te: 'Role ante… name ante…',
      },
      modelAnswer: {
        en: 'The role is what kind of thing the element is for a user, such as a button or a link. The accessible name is what it is called, from its text, its label or its `aria-label`. Together they describe the element the way a person or a screen reader does, so the locator reads like "the button called Sign in". It only breaks when what the user sees changes, not when a developer renames a class or moves a div.',
        te: 'Role ante user ki aa element ye rakam: button leka link laanti. Accessible name ante daani peru — daani text, label leka `aria-label` nundi. Rendu kalipi element ni manishi leka screen reader chuse laage describe chesthayi, so locator "Sign in ane button" laaga chaduvukovachu. User ki kanipinchedi maarinappudu maatrame idi break avthundi, developer class peru maarchinappudu leka div jarapinappudu kaadu.',
      },
      keyIdeas: [
        { en: 'A role is what kind of thing it is', te: 'Role ante adi ye rakam' },
        { en: 'The name is what it is called, for example its text or label', te: 'Name ante daani peru, ex: daani text leka label' },
        {
          en: 'Together they match how a user describes it, so markup changes do not break it',
          te: 'Rendu kalipi user describe chese laage untayi, anduke markup changes daanini break cheyyavu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Playwright can print the roles and names of a page, so you can read the page the way a user does. You will print the TodoMVC page, read it, and write locators from what you see.',
        te: 'Playwright page lo roles, names print cheyyagaladu, so nuvvu page ni user laage chaduvukovachu. TodoMVC page ni print chesi, chadivi, chusina daani nundi locators raasthav.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make a new file called `roles.spec.ts`, paste this in and save. `ariaSnapshot()` prints the page as a list of roles and names.',
            te: '`tests` folder lo `roles.spec.ts` ane kotha file create chesi, idi paste chesi save cheyyi. `ariaSnapshot()` page ni roles, names list laaga print chesthundi.',
          },
          code: {
            lang: 'ts',
            filename: 'tests/roles.spec.ts',
            code: `import { test, expect } from '@playwright/test';

test('read the page like a user', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const newTodo = page.getByPlaceholder('What needs to be done?');
  await newTodo.fill('buy milk');
  await newTodo.press('Enter');

  console.log(await page.locator('body').ariaSnapshot());
});`,
          },
        },
        {
          text: { en: 'Run it:', te: 'Run cheyyi:' },
          command: 'npx playwright test roles.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Read the printout. Find the lines that start with `heading`, `checkbox` and `link`. Each has a role, then the name in quotes. What is the name of the checkbox that ticks **buy milk**?',
            te: 'Printout chadhuvu. `heading`, `checkbox`, `link` tho start ayye lines kanipettu. Prathidaaniki role, tarvatha quotes lo name untundi. **buy milk** ni tick chese checkbox name enti?',
          },
        },
        {
          text: {
            en: 'Under the `console.log` line, add two lines: one that ticks that checkbox, and one that clicks the **Completed** link. Write them yourself from the printout, then compare with this:',
            te: '`console.log` line kinda rendu lines add cheyyi: okati aa checkbox ni tick chese-di, inkokati **Completed** link ni click chese-di. Printout nundi neeve raayi, tarvatha idi tho compare cheyyi:',
          },
          code: {
            lang: 'ts',
            code: `  await page.getByRole('checkbox', { name: 'Toggle Todo' }).check();
  await page.getByRole('link', { name: 'Completed' }).click();
  await expect(page.getByRole('listitem').filter({ hasText: 'buy milk' })).toBeVisible();`,
          },
        },
        {
          text: { en: 'Save and run again:', te: 'Save chesi malli run cheyyi:' },
          command: 'npx playwright test roles.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'The first run prints the page as lines such as `- heading "todos" [level=1]` and `- checkbox "Toggle Todo"`, then `1 passed`. After your lines, the test still ends with `1 passed`.',
        te: 'First run page ni `- heading "todos" [level=1]`, `- checkbox "Toggle Todo"` laanti lines laaga print chesi, tarvatha `1 passed` chupisthundi. Nee lines add chesina tarvatha kuda test `1 passed` tho end avthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'Nothing is printed, only `1 passed`',
            te: 'Emi print avvaledu, `1 passed` maatrame vachindi',
          },
          fix: {
            en: 'Some setups hide test output. Run it again with `--reporter=list`, which prints it.',
            te: 'Konni setups lo test output dachesthayi. `--reporter=list` tho malli run cheyyi, adi print chesthundi.',
          },
        },
        {
          symptom: {
            en: 'Your checkbox line stops with `strict mode violation`',
            te: 'Nee checkbox line `strict mode violation` tho aagipothundi',
          },
          fix: {
            en: 'Look at the numbered lines. The page has more than one checkbox, so the name has to be the exact one the printout showed beside **buy milk**.',
            te: 'Numbered lines chudu. Page lo okati kanna ekkuva checkboxes unnayi, so name **buy milk** pakkana printout lo chusina exact peru ayi undali.',
          },
        },
      ],
    },
  ],
});
