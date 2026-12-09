import { defineLesson } from '../../curriculum';
import { toggleSpec } from './specs';
import { textMeUnchecked, toggleClickTwice } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`check()` makes a checkbox or radio button checked, and does nothing if it already is. `click()` toggles, so on a box that is already checked it switches the box off. After clicking, `check()` reads the state back, so a box that ignores the click gives an error and not a silent pass. `uncheck()` is the opposite, and `setChecked(value)` takes a boolean when the state comes from data.',
        te: '`check()` checkbox leka radio button ni checked chesthundi, appatike checked unte emi cheyyadu. `click()` toggle chesthundi, so appatike checked unna box ni off chesthundi. Click chesaka `check()` state ni malli chaduvutundi, so click ni pattinchukoni box error istundi, silent ga pass avvadu. `uncheck()` daaniki ulta, `setChecked(value)` state data nundi vachinappudu boolean teesukuntundi.',
      },
      code: {
        lang: 'ts',
        code: `await page.getByLabel('I agree').check();
await page.getByLabel('Subscribe').uncheck();
await page.getByLabel('Dark mode').setChecked(prefs.dark);
await expect(page.getByLabel('I agree')).toBeChecked();`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `if (!box.isSelected()) { box.click(); }`,
        },
        playwright: {
          lang: 'ts',
          code: `await box.check();`,
        },
        note: {
          en: 'In Selenium the `isSelected()` guard is yours to write, and nothing reads the state again after the click. `check()` has the guard built in and confirms the result.',
          te: 'Selenium lo `isSelected()` guard nuvve raayali, click tarvatha state ni evaru malli chadavaru. `check()` lo guard built-in, result ni kuda confirm chesthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A page has a **Remember me** box that starts **checked**, and a custom **Accept terms** box, a `div` with `role="checkbox"`, that ignores every click. Which of these four tests **pass** and which **stop**? For the ones that stop, how long do they wait, and what does the message say?',
        te: 'Page lo **Remember me** box **checked** ga start avthundi, mariyu custom **Accept terms** box, `role="checkbox"` unna `div`, e click ni pattinchukodu. Ee nalugu tests lo edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaatiki entha sepu wait chesthayi, message emi antundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/check.spec.ts',
        code: `// settingsPage: <input type="checkbox" checked> Remember me,
// and <div role="checkbox" aria-checked="false" aria-label="Accept terms"> that has no click handler.

test('A: click a box that is already checked', async ({ page }) => {
  await page.setContent(settingsPage);
  await page.getByLabel('Remember me').click();
  await expect(page.getByLabel('Remember me')).toBeChecked();
});

test('B: check a box that is already checked', async ({ page }) => {
  await page.setContent(settingsPage);
  await page.getByLabel('Remember me').check();
  await expect(page.getByLabel('Remember me')).toBeChecked();
});

test('C: check it twice', async ({ page }) => {
  await page.setContent(settingsPage);
  await page.getByLabel('Remember me').check();
  await page.getByLabel('Remember me').check();
  await expect(page.getByLabel('Remember me')).toBeChecked();
});

test('D: check a custom box that ignores the click', async ({ page }) => {
  await page.setContent(settingsPage);
  await page.getByRole('checkbox', { name: 'Accept terms' }).check();
});`,
      },
      nudge: {
        en: 'What does `click()` do to a box that is already on? And what does `check()` do after it has clicked, in D, when nothing changed?',
        te: 'Appatike on unna box ni `click()` emi chesthundi? D lo click chesaka emi maaradu, appudu `check()` emi chesthundi?',
      },
      reveal: {
        en: '**B and C pass. A and D stop.**\n\n**A** stops after 5 seconds with `Expected: checked` and `Received: unchecked`, and the retry line shows `<input checked type="checkbox"/>`. The box started checked and the click switched it off. The test read like "make sure it is on", but a click only flips.\n\n**D** stops at once, without the 5 second wait, with `Error: locator.check: Clicking the checkbox did not change its state`. `check()` clicked, read the state back, found `aria-checked` still `false`, and said so. Doing the same with `click()` would have passed with no error at all.',
        te: '**B, C pass avthayi. A, D aagipothayi.**\n\n**A** 5 seconds tarvatha `Expected: checked`, `Received: unchecked` tho aagipothundi, retry line `<input checked type="checkbox"/>` chupistundi. Box checked ga start ayyindi, click daanini off chesindi. Test "adi on ga undali" ani chaduvukunnattu undi, kani click flip chese pani maatrame chesthundi.\n\n**D** 5 second wait lekunda ventane `Error: locator.check: Clicking the checkbox did not change its state` tho aagipothundi. `check()` click chesi, state malli chadivi, `aria-checked` inkaa `false` ani chusi cheppindi. Ade pani `click()` tho chesthe error lekunda pass ayyedi.',
      },
    },

    /* 3. Do: fix the click that depends on the saved state */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Read from the output that the Text me box ended up unchecked, then work out why: it was saved as on, so the click turned it off. Then decide what to put on each line. Email me starts off, so a click happens to work there, but both lines say the same thing, "make it on", so both can use check(). Show used different labels and never mentioned a box that starts on.',
      prompt: {
        en: 'Both notification boxes should end up **on**. The test below clicks each one, and then asserts that both are checked. It stops on **Text me**, which this account saved as on last time. **Change the two lines** so the test works whatever the boxes start as.',
        te: 'Rendu notification boxes **on** ga mugiyali. Kinda test prathidaani click chesi, rendu checked ani assert chesthundi. Idi **Text me** daggara aagipothundi, ee account daanini pichina sari on ga save chesindi. Boxes ela start ayina pani chesela **rendu lines marchu**.',
      },
      context: { lang: 'text', filename: 'terminal: prefs.spec.ts', code: textMeUnchecked },
      buggy: {
        lang: 'ts',
        filename: 'tests/prefs.spec.ts',
        code: `await page.getByLabel('Email me').click();
await page.getByLabel('Text me').click();`,
      },
      check: {
        accept: [
          /^await page\.getByLabel\('Email me'\)\.(?:click\(\)|check\(\)|setChecked\(true\))\nawait page\.getByLabel\('Text me'\)\.(?:check\(\)|setChecked\(true\))$/,
        ],
        almost: [
          {
            when: /Text me'\)\.click\(\)/,
            say: {
              en: 'Almost — look at the Text me line. The output says it ended up unchecked. What does `click()` do to a box that was already on?',
              te: 'Daggaraki vachav — Text me line chudu. Adi unchecked ga mugisindani output cheptundi. Appatike on unna box ni `click()` emi chesthundi?',
            },
          },
          {
            when: /uncheck\(\)|setChecked\(false\)/,
            say: {
              en: 'Almost — that line turns the box off, and the test asserts both are checked at the end.',
              te: 'Daggaraki vachav — aa line box ni off chesthundi, test chivarlo rendu checked ani assert chesthundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: two lines, one per box, and the Text me line is the one the output stopped on. A call that makes the box checked, whatever it was, belongs there.',
          te: 'Daggaraki vachav — ee part inkosari chudu: rendu lines, prathi box ki okati, output aagipoyindi Text me line daggara. Box ela unna checked chese call akkada undali.',
        },
      },
      hints: [
        {
          en: 'The output points at Text me. Was that box on or off before the click? What does the output say it was afterwards?',
          te: 'Output Text me ni chupistundi. Click mundu aa box on unda off unda? Tarvatha ela undani output cheptundi?',
        },
        {
          en: '`click()` flips the box, so it only works when the box starts off. You want a call that ends with the box on from either start.',
          te: '`click()` box ni flip chesthundi, so box off ga start ayinappudu maatrame pani chesthundi. Ye start nundina box on ga mugisela chese call kavali.',
        },
        {
          code: `await page.getByLabel('Email me').check();
await page.getByLabel('Text me').check();`,
          why: {
            en: '`check()` turns a box on and leaves it on, whatever it was. Email me keeps working with `click()` only because it starts off today; with `check()` it works if that saved setting ever changes.',
            te: '`check()` box ni on chesi on ga unchutundi, adi ela unna. Email me `click()` tho pani chesthundi ee roju off ga start avthundi kabatti maatrame; `check()` tho aa saved setting maarina pani chesthundi.',
          },
        },
      ],
      success: {
        en: 'Both lines now say "make it on", and neither depends on the saved state. A box whose starting state comes from an account or a cookie is where `click()` quietly gives different results from one run to the next.',
        te: 'Rendu lines ippudu "on cheyyi" ani chebuthunnayi, e okati saved state meeda aadharapadadu. Starting state account leka cookie nundi vache box daggara `click()` oka run ki inkoka run ki veru results istundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why is `click()` on a checkbox a bug waiting to happen, what does `check()` do differently, and what does it do when the box ignores the click?',
        te: 'Nee maatallo cheppu: checkbox meeda `click()` enduku daagi unna bug, `check()` veru ga emi chesthundi, box click ni pattinchukonappudu adi emi chesthundi?',
      },
      starter: {
        en: 'click() flips, so if the box was already… check() looks at the state first…',
        te: 'click() flip chesthundi, so box appatike… check() mundu state chusthundi…',
      },
      modelAnswer: {
        en: '`click()` flips the box, so the result depends on where it started. If an account, a cookie or an earlier test left the box on, the click switches it off and the test goes red on one machine and green on another. `check()` looks at the state first and only clicks when it has to, so the result is the same from either start, and `uncheck()` does the mirror image. After the click, `check()` reads the state back, so a custom checkbox that ignores the click ends with `Clicking the checkbox did not change its state`. A plain `click()` on the same element would give no error at all. `setChecked(value)` is the same with a boolean.',
        te: '`click()` box ni flip chesthundi, so result daani start meeda aadharapaduthundi. Account, cookie leka mundu test box ni on ga vadilesthe click daanini off chesthundi, test oka machine lo red, inkoka daanilo green avthundi. `check()` mundu state chusi avasaram unte maatrame click chesthundi, so ye start nundina result same, `uncheck()` daaniki mirror. Click tarvatha `check()` state ni malli chaduvutundi, so click ni pattinchukoni custom checkbox `Clicking the checkbox did not change its state` tho mugusthundi. Ade element meeda plain `click()` asalu error ivvadu. `setChecked(value)` ade, boolean tho.',
      },
      keyIdeas: [
        {
          en: '`click()` flips, so the result depends on the starting state',
          te: '`click()` flip chesthundi, so result starting state meeda aadharapaduthundi',
        },
        {
          en: '`check()` and `uncheck()` end in the same state from either start',
          te: '`check()`, `uncheck()` ye start nundina same state lo mugusthayi',
        },
        {
          en: '`check()` reads the state back, so a box that ignores the click gives an error',
          te: '`check()` state ni malli chaduvutundi, so click ni pattinchukoni box error istundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'On TodoMVC, tick a todo with two clicks and then with two `check()` calls, and see which one still ends up ticked.',
        te: 'TodoMVC lo, oka todo ni rendu clicks tho, tarvatha rendu `check()` calls tho tick chesi, edi tick ga migulutundo chudu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `toggle.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `toggle.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/toggle.spec.ts', code: toggleSpec },
          command: 'npx playwright test toggle.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The first test stops: the second click switched the box off again. It looks like this.',
            te: 'Modati test aagipothundi: rendo click box ni malli off chesindi. Idi laage untundi.',
          },
          code: { lang: 'text', code: toggleClickTwice },
        },
        {
          text: {
            en: 'In the `click twice` test, change both `click()` calls to `check()`. Run again: the box ends ticked.',
            te: '`click twice` test lo rendu `click()` calls ni `check()` ga marchu. Malli run cheyyi: box tick ayyi mugusthundi.',
          },
          command: 'npx playwright test toggle.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'In the `check twice` test, add `await box.uncheck();` and then `await expect(box).not.toBeChecked();` at the end. Run again.',
            te: '`check twice` test lo, chivarlo `await box.uncheck();` tarvatha `await expect(box).not.toBeChecked();` add chey. Malli run cheyyi.',
          },
          command: 'npx playwright test toggle.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'In the last test, change `wantDone` to `false` and the final assertion to `.not.toBeChecked()`. Run once more. `setChecked(false)` on a box that is already off does nothing.',
            te: 'Chivari test lo `wantDone` ni `false` ga, chivari assertion ni `.not.toBeChecked()` ga marchu. Inkosari run cheyyi. Appatike off unna box meeda `setChecked(false)` emi cheyyadu.',
          },
          command: 'npx playwright test toggle.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `1 failed`, `2 passed`. The `click twice` test says `Expected: checked` and `Received: unchecked`. After the first change, and after each one that follows: `3 passed`.',
        te: 'First run: `1 failed`, `2 passed`. `click twice` test `Expected: checked`, `Received: unchecked` antundi. Modati marpu tarvatha, tarvata prathi daani tarvatha: `3 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The `click twice` test passes when I expected it to stop',
            te: '`click twice` test aagipovalani anukunte pass avthundi',
          },
          fix: {
            en: 'The page starts with one todo added in `beforeEach`, unticked. Two clicks tick it and untick it again, so the box ends off and the assertion stops. If it passed, check that you did not change `click` to `check` in the first test.',
            te: 'Page `beforeEach` lo add chesina oka todo tho start avthundi, tick lekunda. Rendu clicks tick chesi malli untick chesthayi, so box off ga mugusthundi, assertion aagipothundi. Pass ayithe, modati test lo `click` ni `check` ga marchaledu ani check chey.',
          },
        },
      ],
    },
  ],
});
