import { defineLesson } from '../../curriculum';
import { negationTaskSpec } from './specs';
import { bannerNotHaveText, savePassed } from './real-output';

/** The line that clicks Save, and the optional pieces around the assertion that decides. */
const saveHead = String.raw`^await page\.getByRole\('button', \{ name: 'Save' \}\)\.click\(\)\n(?:console\.log\(await page\.locator\('body'\)\.innerText\(\)\)\n)?`;
const saveLog = String.raw`(?:\nconsole\.log\(await page\.locator\('body'\)\.innerText\(\)\))?$`;
const absence = String.raw`(?:await expect\(page\.getByTestId\('(?:spinner|loading)'\)\)\.(?:toBeHidden\(\)|not\.toBeVisible\(\))\n)?(?:console\.log\(await page\.locator\('body'\)\.innerText\(\)\)\n)?`;
/** The same absence check as a second line, after the outcome, which is where the lesson says it belongs. */
const absenceAfter = String.raw`(?:\n(?:console\.log\(await page\.locator\('body'\)\.innerText\(\)\)\n)?await expect\(page\.getByTestId\('(?:spinner|loading)'\)\)\.(?:toBeHidden\(\)|not\.toBeVisible\(\)))?`;

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`.not` flips an assertion and keeps retrying until the flipped condition holds, so `.not.toBeVisible()` waits for something to go away. In Playwright 1.65.2, `.not.toBeVisible()` and `toBeHidden()` behave identically. Both pass at once for an element that is not in the page at all, which is exactly what a typo in the locator gives you. So a passing absence check may mean the element never existed, not that it went away. Other negations do the opposite: `.not.toHaveText()` on an element that is not there waits and times out with `element(s) not found`, because it needs an element to read. The safe habit is to assert the positive outcome, the message or the result that should be there. Keep absence checks as a second line.',
        te: '`.not` assertion ni flip chesi, flip ayina condition true ayye varaku retry chesthundi, so `.not.toBeVisible()` edaina poye varaku wait chesthundi. Playwright 1.65.2 lo, `.not.toBeVisible()`, `toBeHidden()` okelaage behave chesthayi. Rendu page lo asalu lenidaniki ventane pass avthayi, locator lo typo unte ide jarugutundi. So absence check pass ayindante element eppudu lekapovachu, poyindani kaadu. Migata negations deeniki ulta chesthayi: leni element meeda `.not.toHaveText()` wait chesi `element(s) not found` tho time out avthundi, endukante daaniki chaduvukodaniki element kavali. Safe alavaatu: positive outcome ni, undalsina message leka result ni, assert cheyyadam. Absence checks ni rendo line ga pettukodam.',
      },
      code: {
        lang: 'ts',
        code: `await expect(page.getByTestId('loader')).not.toBeVisible();     // passes at once if no loader is in the page
await expect(page.getByTestId('loader')).toBeHidden();            // the same behaviour, other wording
await expect(page.getByTestId('loader')).not.toHaveText('x');     // waits, then: element(s) not found

await expect(page.getByTestId('toast')).toHaveText('Profile updated');   // the outcome itself`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `assertTrue(driver.findElements(By.id("loader")).isEmpty());`,
        },
        playwright: {
          lang: 'ts',
          code: `await expect(page.locator('#loader')).toHaveCount(0);`,
        },
        note: {
          en: '`findElements(...).isEmpty()` is also true when the id has a typo, and `toHaveCount(0)` has the same property. The habit of checking the outcome carries over from Selenium unchanged.',
          te: 'Id lo typo unna `findElements(...).isEmpty()` true avthundi, `toHaveCount(0)` ki kuda same lakshanam. Outcome check cheyyadam Selenium nundi maarakunda vasthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A Save button shows a toast that disappears 600 ms later. Seven tests use `.not` or `toBeHidden()`. Which **pass** and which **stop**? Do `.not.toBeVisible()` and `toBeHidden()` ever behave differently? And in A and B, how long does the test take?',
        te: 'Save button oka toast chupistundi, adi 600 ms tarvatha poorthundi. Edu tests `.not` leka `toBeHidden()` vaadathayi. Edi **pass** avthundi, edi **aagipothundi**? `.not.toBeVisible()`, `toBeHidden()` eppudaina veru ga behave chesthayaa? A, B lo test ki entha sepu padutundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/toast.spec.ts',
        code: `// toastPage: a Save button. Clicking it adds <p data-testid="toast">Saved</p>.
// The toast removes itself 600 ms later, except in E and F, where it stays for good.

test('A: never existed, not.toBeVisible', async ({ page }) => {
  await page.setContent(toastPage(false));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toats')).not.toBeVisible();
});

test('B: never existed, toBeHidden', async ({ page }) => {
  await page.setContent(toastPage(false));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toats')).toBeHidden();
});

test('C: went away, not.toBeVisible', async ({ page }) => {
  await page.setContent(toastPage(false));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toast')).not.toBeVisible();
});

test('D: never existed, not.toHaveText', async ({ page }) => {
  await page.setContent(toastPage(false));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toats')).not.toHaveText('Saved');
});

test('E: still there, not.toBeVisible', async ({ page }) => {
  await page.setContent(toastPage(true));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toast')).not.toBeVisible();
});

test('F: still there, toBeHidden', async ({ page }) => {
  await page.setContent(toastPage(true));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toast')).toBeHidden();
});

test('G: three matches, not.toBeVisible', async ({ page }) => {
  await page.setContent('<p data-testid="toast">Saved</p><p data-testid="toast">Sent</p><p data-testid="toast">Shared</p>');
  await expect(page.getByTestId('toast')).not.toBeVisible();
});`,
      },
      nudge: {
        en: 'Look at the spelling of the test id in A, B and D. Does anything in the page have that id? Then ask what each assertion needs from the element.',
        te: 'A, B, D lo test id spelling chudu. Page lo daaniki aa id unna edaina undaa? Tarvatha prathi assertion element nundi emi kavalo alochinchu.',
      },
      reveal: {
        en: '**A, B and C pass. D, E, F and G stop.**\n\n**A and B** pass in about 100 ms, click included, though `toats` is a typo: nothing with that id exists, so "not visible" and "hidden" are true the moment they look. **C** waits for the real toast to go, about 600 ms.\n\n**D** stops after 5 seconds with `Expected: not "Saved"` and `Error: element(s) not found`. `.not.toHaveText()` needs an element to read, so it does not treat a missing element as passing. (`.not.toHaveClass()`, `.not.toHaveValue()`, `.not.toBeChecked()`, `.not.toBeEnabled()` and `.not.toBeEmpty()` behave the same way: I ran each against an element that is not there.)\n\n**E and F** are the same behaviour in different words. E says `Expected: not visible` and F says `Expected: hidden`, both say `Received: visible`, and both show the retry: `N × locator resolved to <p data-testid="toast">Saved</p>`. **G** stops at once with `strict mode violation`, and `toBeHidden()` does the same on three matches. So `.not.toBeVisible()` and `toBeHidden()` differ only in how the message is worded. `.not.toBeAttached()` and `toHaveCount(0)` also pass for something that was never there.',
        te: '**A, B, C pass avthayi. D, E, F, G aagipothayi.**\n\n**A, B** click tho paatu 100 ms lopule pass avthayi, `toats` typo ayina: aa id tho emi ledu, so "not visible", "hidden" chusina moment ke true. **C** nijamaina toast poye varaku, daadaapu 600 ms wait chesthundi.\n\n**D** 5 seconds tarvatha `Expected: not "Saved"`, `Error: element(s) not found` tho aagipothundi. `.not.toHaveText()` ki chaduvukodaniki element kavali, so leni element ni pass ga teesukodu. (`.not.toHaveClass()`, `.not.toHaveValue()`, `.not.toBeChecked()`, `.not.toBeEnabled()`, `.not.toBeEmpty()` kuda ala ye: prathi daanini lenidi meeda run chesaanu.)\n\n**E, F** okelaanti behaviour, veru maatallo. E `Expected: not visible`, F `Expected: hidden` antayi, rendu `Received: visible` antayi, rendu retry ni chupisthayi: `N × locator resolved to <p data-testid="toast">Saved</p>`. **G** ventane `strict mode violation` tho aagipothundi, moodu matches meeda `toBeHidden()` kuda ala ye. So `.not.toBeVisible()`, `toBeHidden()` message maatallo matrame veru. `.not.toBeAttached()`, `toHaveCount(0)` kuda eppudu lenidaniki pass avthayi.',
      },
    },

    /* 3. Do: fix an absence check that cannot tell */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Notice from the page text in the output that nothing is called `spinner` any more, so the absence check could only pass, and then choose what to assert instead. Either aim it at the id the page really has, or assert the outcome (the `Saved` status) that a hanging save never produces. Show gave a different locator and a different message, so there is no line to copy.',
      prompt: {
        en: 'Last week the team renamed the spinner\'s test id from `spinner` to `loading`. Since then, Save hangs in the real app: the page says "Saving..." for ever. The test below still passes. After a good save the page shows a message with the role `status` that says **Saved**. **Change the test** so that it would have stopped on the hanging app.',
        te: 'Poina vaaram team spinner test id ni `spinner` nundi `loading` ki marchindi. Appati nundi real app lo Save aagipothundi: page "Saving..." ani eppatiki chupistundi. Kinda test inkaa pass avthundi. Manchi save tarvatha page lo role `status` unna, **Saved** ani cheppe message vasthundi. Hang ayina app meeda **aagipoyela test ni marchu**.',
      },
      context: { lang: 'text', filename: 'terminal: save.spec.ts', code: savePassed },
      buggy: {
        lang: 'ts',
        filename: 'tests/save.spec.ts',
        code: `await page.getByRole('button', { name: 'Save' }).click();
await expect(page.getByTestId('spinner')).toBeHidden();
console.log(await page.locator('body').innerText());`,
      },
      check: {
        accept: [
          new RegExp(
            saveHead +
              absence +
              String.raw`(?:await expect\(page\.getByRole\('status'\)\)\.(?:toHaveText|toContainText)\('Saved'\)|await expect\(page\.getByText\('Saved'\)\)\.toBeVisible\(\))` +
              absenceAfter +
              saveLog,
          ),
          new RegExp(
            saveHead +
              String.raw`await expect\(page\.getByTestId\('loading'\)\)\.(?:toBeHidden\(\)|not\.toBeVisible\(\))` +
              saveLog,
          ),
        ],
        almost: [
          {
            when: /getByTestId\('spinner'\)/,
            say: {
              en: 'Almost — look at the locator in the check. The output shows what the page says after the click. Is anything on it called `spinner`?',
              te: 'Daggaraki vachav — check lo locator chudu. Click tarvatha page emi cheptundo output lo undi. Daanilo `spinner` ani edaina undaa?',
            },
          },
          {
            when: /not\.toHaveText/,
            say: {
              en: 'Almost — on an element that is not there, `.not.toHaveText()` waits and times out with `element(s) not found`, because it needs something to read.',
              te: 'Daggaraki vachav — leni element meeda `.not.toHaveText()` wait chesi `element(s) not found` tho time out avthundi, endukante daaniki chaduvukodaniki emi undali.',
            },
          },
          {
            when: /toBeAttached|toHaveCount\(0\)/,
            say: {
              en: 'Almost — that is another absence check, and it passes for anything that was never there. What does the page show after a save that worked?',
              te: 'Daggaraki vachav — idi inkoka absence check, eppudu lenidaniki kuda pass avthundi. Save work ayyaka page emi chupistundi?',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: the check has to stop on a page that still says "Saving...". Either point it at an id the page really has, or assert the `Saved` message.',
          te: 'Daggaraki vachav — ee part inkosari chudu: page inkaa "Saving..." ani cheppe appudu check aagipovali. Page ki nijanga unna id meeda pettu, leka `Saved` message ni assert chey.',
        },
      },
      hints: [
        {
          en: 'The output prints what the page says after the click. Compare it with the id in the check: does anything on the page match it?',
          te: 'Click tarvatha page emi cheptundo output print chesindi. Daanini check lo id tho compare chey: page lo edaina match avthunda?',
        },
        {
          en: 'Nothing on the page is called `spinner`, so an absence check on it can only pass. You can aim it at what the page really has, or assert what a working save should show, which the hanging app never will.',
          te: 'Page lo `spinner` ani emi ledu, so daani meeda absence check pass avvadam matrame jarugutundi. Page ki nijanga unna daani meeda pettochu, leka pani chese save emi chupinchaalo adi assert cheyyochu, hang ayina app adi eppudu chupinchadu.',
        },
        {
          code: `await page.getByRole('button', { name: 'Save' }).click();
await expect(page.getByRole('status')).toHaveText('Saved');
console.log(await page.locator('body').innerText());`,
          why: {
            en: 'On the hanging app there is no `status` element, so the assertion waits and stops with `element(s) not found`. It goes green only when the page really says Saved, whatever the spinner is called next month. Pointing the absence check at `loading` would also stop on this app.',
            te: 'Hang ayina app lo `status` element ledu, so assertion wait chesi `element(s) not found` tho aagipothundi. Page nijanga Saved ani cheppinappude green avthundi, spinner peru aa nela emaina. Absence check ni `loading` meeda pettina ee app meeda aagipothundi.',
          },
        },
      ],
      success: {
        en: 'The old line asked about something that was gone before the test started. This one stops on a page that still says "Saving...". The assertion on the `Saved` message is the only form that does not depend on what the spinner is called.',
        te: 'Paata line test start kaakamunde poyina daani gurinchi adigindi. Idi page inkaa "Saving..." ani cheppinappudu aagipothundi. `Saved` message meeda assertion matrame spinner peru meeda aadharapadani rupam.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why can an absence check pass when the thing never existed, and what do you assert instead? Mention what `.not.toHaveText()` does on an element that is not there.',
        te: 'Nee maatallo cheppu: asalu lenidaniki absence check enduku pass avvagaladu, mariyu daaniki badulu emi assert chestav? Leni element meeda `.not.toHaveText()` emi chesthundo kuda cheppu.',
      },
      starter: {
        en: 'toBeHidden is true when… so a typo… I would assert…',
        te: 'toBeHidden true avthundi… so typo… nenu assert chesedi…',
      },
      modelAnswer: {
        en: '`.not.toBeVisible()` and `toBeHidden()` mean the same thing in Playwright 1.65.2, and both are true for an element that is not in the page at all. So if the locator has a typo, or the app renamed the id, the check passes at once and for ever, and I would think the spinner went away when it never existed. `.not.toBeAttached()` and `toHaveCount(0)` have the same problem. `.not.toHaveText()` does not: on a missing element it waits and times out with `element(s) not found`. The better assertion is the positive outcome, such as the "Saved" message, which a hanging save can never produce. Absence checks are fine as a second line, once the outcome is asserted.',
        te: 'Playwright 1.65.2 lo `.not.toBeVisible()`, `toBeHidden()` okate, rendu page lo asalu lenidaniki true. So locator lo typo unna, app id marchina, check ventane eppatiki pass avthundi, spinner poyindani anukuntanu kaani adi asalu undale. `.not.toBeAttached()`, `toHaveCount(0)` ki kuda same samasya. `.not.toHaveText()` ki ledu: leni element meeda adi wait chesi `element(s) not found` tho time out avthundi. Manchi assertion positive outcome, "Saved" message laanti, hang ayina save adi eppudu ivvadu. Outcome assert chesaka, absence checks rendo line ga ok.',
      },
      keyIdeas: [
        {
          en: '`.not.toBeVisible()` and `toBeHidden()` behave the same, and both pass for an element that is not in the page',
          te: '`.not.toBeVisible()`, `toBeHidden()` okelaage behave chesthayi, rendu page lo lenidaniki pass avthayi',
        },
        {
          en: '`.not.toHaveText()` on a missing element times out with `element(s) not found`',
          te: 'Leni element meeda `.not.toHaveText()` `element(s) not found` tho time out avthundi',
        },
        {
          en: 'Assert the positive outcome first; an absence check is a second line',
          te: 'Mundu positive outcome assert chey; absence check rendo line',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'On TodoMVC, run an absence check that waits for something to go, one that passes on a typo while the button is on screen, and a `.not.toHaveText()` on something that is not there.',
        te: 'TodoMVC lo, edaina poye varaku wait chese absence check, button screen meeda unna typo tho pass ayye daanini, leni daani meeda `.not.toHaveText()` run cheyyi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `negation.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `negation.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/negation.spec.ts', code: negationTaskSpec },
          command: 'npx playwright test negation.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The middle test passes in under a second, while the real "Clear completed" button is on screen, because of the typo. The last one stops because there is nothing to read. It looks like this.',
            te: 'Madhya test oka second lopale pass avthundi, nijamaina "Clear completed" button screen meeda unna, typo valla. Chivari daani aagipothundi, endukante chaduvukodaniki emi ledu. Idi laage untundi.',
          },
          code: { lang: 'text', code: bannerNotHaveText },
        },
        {
          text: {
            en: 'Fix the first test: add `await clear.click();` between its two assertions, so `toBeHidden()` waits for the button to really go. Fix the last test: replace the `.not.toHaveText(...)` line with the check you mean, that there is no error banner at all. Run again.',
            te: 'Modati test fix cheyyi: rendu assertions madhya `await clear.click();` add chey, so `toBeHidden()` button nijanga poye varaku wait chesthundi. Chivari test fix cheyyi: `.not.toHaveText(...)` line ni nuvvu anukunna check tho replace chey, asalu error banner ledani. Malli run cheyyi.',
          },
          command: 'npx playwright test negation.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Now correct the typo in the middle test, `Clear completd`, to `Clear completed`, and run once more. That test now stops. Put a click on the button before its assertion to make it pass, and see what the typo had been hiding.',
            te: 'Ippudu madhya test lo typo `Clear completd` ni `Clear completed` ga sari chesi, malli oka sari run cheyyi. Aa test ippudu aagipothundi. Daani assertion mundu button meeda click pettandi, adi pass avthundi, typo emi daachindo chudu.',
          },
          command: 'npx playwright test negation.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `2 failed`, `1 passed`. The first test says `Expected: hidden` and `Received: visible`, and the last says `Expected: not "Something broke"` and `Error: element(s) not found`. After the first fix: `3 passed`. After correcting the typo, the middle test stops with `Received: visible`, which is what it should have said from the start.',
        te: 'First run: `2 failed`, `1 passed`. Modati test `Expected: hidden`, `Received: visible` antundi, chivari `Expected: not "Something broke"`, `Error: element(s) not found` antundi. Modati fix tarvatha: `3 passed`. Typo sari chesaka, madhya test `Received: visible` tho aagipothundi, adi modati nundi cheppalsindi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The first test still stops after I added the click',
            te: 'Click add chesina tarvatha kuda modati test aagipothundi',
          },
          fix: {
            en: 'Check that the click is on `clear`, the "Clear completed" button, and that it sits before the `toBeHidden()` line. The test ticks the first todo in `beforeEach`, so the button is there to click.',
            te: 'Click `clear` meeda, ante "Clear completed" button meeda undo, adi `toBeHidden()` line mundu undo check chey. Test `beforeEach` lo modati todo ni tick chesthundi, so click cheyyadaniki button undi.',
          },
        },
      ],
    },
  ],
});
