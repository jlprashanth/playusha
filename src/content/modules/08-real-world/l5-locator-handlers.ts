import { defineLesson } from '../../curriculum';
import { bannerTaskSpec } from './specs';
import { bannerBlocked, consentStuck, readsDontRun } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A cookie banner can appear at any moment and cover the button the next step needs. Register a handler once with `page.addLocatorHandler()`, naming the banner and what to do about it. Before each action or assertion, Playwright checks whether the banner is on screen, and if it is, your handler runs first. If the banner does not show up, the handler never runs.',
        te: 'Cookie banner e kshanamlo ayina vachhi, next step ki kavalsina button ni kappeyochu. `page.addLocatorHandler()` tho oka sari handler register cheyyi, banner peru, daanitho emi cheyyalo cheppi. Prathi action leka assertion mundu banner screen meeda undo ledo Playwright chusthundi, unte mundu nee handler run avthundi. Banner raakapothe handler eppudu run avvadu.',
      },
      code: {
        lang: 'ts',
        code: `await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async () => {
  await page.getByRole('button', { name: 'Accept all' }).click();
});`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `try {
    driver.findElement(By.id("accept-cookies")).click();
} catch (NoSuchElementException ignored) {
    // no banner this time
}
driver.findElement(By.id("sign-in")).click();`,
        },
        playwright: {
          lang: 'ts',
          code: `await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async () => {
  await page.getByRole('button', { name: 'Accept all' }).click();
});
await page.getByRole('button', { name: 'Sign in' }).click();`,
        },
        note: {
          en: 'In Selenium the banner check is written by hand before each step the banner might cover, and it sees only the moment it runs. Playwright keeps one handler and looks for the banner before every action.',
          te: 'Selenium lo banner check ni banner kappeyagala prathi step mundu chethitho raastav, adi run ayye kshanam matrame chusthundi. Playwright oka handler pettukuni prathi action mundu banner kosam chusthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A cookie banner appears 600 ms after the page loads, and it covers the whole page. The **Sign in** button switches on after 1200 ms. Three tests try to sign in. Which **pass** and which **stop**? For the ones that stop, what does the last part of the call log say?',
        te: 'Page load ayina 600 ms tarvatha cookie banner vasthundi, page antha kappesthundi. **Sign in** button 1200 ms tarvatha on avthundi. Moodu tests sign in cheyyadaniki try chesthayi. Edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaatiki call log chivari bhagam emi antundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/banner.spec.ts',
        code: `// loginPage: a Welcome back heading, a Sign in button, and a Cookies dialog with an Accept all button.

test('A: no handler', async ({ page }) => {
  await page.setContent(loginPage);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('status')).toHaveText('Signed in');
});

test('B: look for the banner first', async ({ page }) => {
  await page.setContent(loginPage);
  const banner = page.getByRole('dialog', { name: 'Cookies' });
  if (await banner.isVisible()) {
    await banner.getByRole('button', { name: 'Accept all' }).click();
  }
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('status')).toHaveText('Signed in');
});

test('C: a handler', async ({ page }) => {
  await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async () => {
    await page.getByRole('button', { name: 'Accept all' }).click();
  });
  await page.setContent(loginPage);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('status')).toHaveText('Signed in');
});`,
      },
      nudge: {
        en: 'For B, when does the `isVisible()` question get asked, and when does the banner arrive? Module 4 had a name for a read like that.',
        te: 'B ki, `isVisible()` prashna eppudu adugutundi, banner eppudu vasthundi? Module 4 lo ilanti read ki oka peru undi.',
      },
      reveal: {
        en: '**Only C passes.**\n\n**A** waits 5 seconds and stops with `TimeoutError: locator.click: Timeout 5000ms exceeded.` The log first says `element is not enabled`, and then, over and over, `<div class="cookies">…</div> intercepts pointer events`.\n\n**B** stops the same way. `isVisible()` is asked once, a moment after the page loads, before the banner has arrived, so the answer is `false` and the banner is never clicked. It is a snapshot, as in Module 4.\n\n**C** passes. The click waits for the button to switch on, and Playwright looks for the banner before each try. Once the banner is on screen, it runs the handler, which clicks **Accept all**, and then the click goes through.',
        te: '**C matrame pass avthundi.**\n\n**A** 5 seconds wait chesi `TimeoutError: locator.click: Timeout 5000ms exceeded.` tho aagipothundi. Log mundu `element is not enabled` antundi, tarvatha malli malli `<div class="cookies">…</div> intercepts pointer events` antundi.\n\n**B** ade vidhanga aagipothundi. `isVisible()` oka sari, page load ayyaka oka kshanam tarvatha, banner raakamunde adugutundi, so answer `false`, banner click avvadu. Adi snapshot, Module 4 laage.\n\n**C** pass avthundi. Click button on ayye varaku wait chesthundi, prathi try mundu Playwright banner kosam chusthundi. Banner screen meeda kanipinchagane handler run avthundi, adi **Accept all** click chesthundi, tarvatha click vellipothundi.',
      },
    },

    /* 3. Do: a handler that leaves the banner open */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'The output ends in a click timeout, as it did for a missing handler, and the code has a handler, so she cannot fix it by adding one. She has to read the last lines of the log, see that the handler did run, and then see "waiting for … to be hidden" on a banner that is still visible. So the handler clicked a button that does not close the banner, and it has to carry on to the button that does. Show never says a handler must make the banner go away.',
      prompt: {
        en: 'On this site, the banner has one button, **Manage choices**. It opens a second panel inside the same banner, and that panel has a **Save and close** button. The handler runs, and the test still stops. **Change the handler** so the sign-in goes through.',
        te: 'Ee site lo banner ki oke button undi, **Manage choices**. Adi same banner lopala rendo panel teruchundi, aa panel lo **Save and close** button undi. Handler run avthundi, inkaa test aagipothundi. Sign-in vellela **handler marchu**.',
      },
      context: { lang: 'text', filename: 'terminal: consent.spec.ts', code: consentStuck },
      buggy: {
        lang: 'ts',
        filename: 'tests/consent.spec.ts',
        code: `await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async () => {
  await page.getByRole('button', { name: 'Manage choices' }).click();
});`,
      },
      check: {
        accept: [
          /^await page\.addLocatorHandler\(page\.getByRole\('dialog', \{ name: 'Cookies' \}\), async \(\) => \{\n+await page\.getByRole\('button', \{ name: 'Manage choices' \}\)\.click\(\)\n+await page\.(?:getByRole\('button', \{ name: 'Save and close' \}\)|getByText\('Save and close'\))\.click\(\)\n+\}(?:, \{ times: \d+ \})?\)$/,
          // The handler is also handed the banner's locator: `async (banner) =>`, used for one or both clicks.
          /^await page\.addLocatorHandler\(page\.getByRole\('dialog', \{ name: 'Cookies' \}\), async (?:\((\w+)\)|(\w+)) => \{\n+await (?:page|\1\2)\.getByRole\('button', \{ name: 'Manage choices' \}\)\.click\(\)\n+await (?:page|\1\2)\.(?:getByRole\('button', \{ name: 'Save and close' \}\)|getByText\('Save and close'\))\.click\(\)\n+\}(?:, \{ times: \d+ \})?\)$/,
        ],
        almost: [
          {
            when: /^await page\.addLocatorHandler\([\s\S]*\}\)\nawait page\.(?:getByRole\('button', \{ name: 'Save and close' \}\)|getByText\('Save and close'\))/,
            say: {
              en: 'Almost — look at where the second click sits. Outside the handler it comes too late: the Sign in click is already waiting on a banner that is still there.',
              te: 'Daggaraki vachav — rendo click ekkada undo chudu. Handler bayata ayithe chala aalasyam: Sign in click appatike inkaa unna banner kosam wait chesthundi.',
            },
          },
          {
            when: /^(?![\s\S]*Manage choices)[\s\S]*Save and close/,
            say: {
              en: 'Almost — look at the order the panels come in. **Save and close** is in the second panel, so it is not on screen until **Manage choices** has been clicked.',
              te: 'Daggaraki vachav — panels ye order lo vasthayo chudu. **Save and close** rendo panel lo undi, so **Manage choices** click chese varaku screen meeda undadu.',
            },
          },
          {
            when: /noWaitAfter/,
            say: {
              en: 'Almost — look at what the handler does to the banner. The log says Playwright expects the banner to be gone once the handler is done, and an option does not close it.',
              te: 'Daggaraki vachav — handler banner ki emi chesthundo chudu. Handler aipoyaka banner poyi undali ani Playwright anukuntundani log chepthundi, option daanini close cheyyadu.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: inside the handler, click **Manage choices**, and then the button in the second panel that closes the banner.',
          te: 'Daggaraki vachav — ee part inkosari chudu: handler lopala **Manage choices** click chesi, tarvatha banner ni close chese rendo panel lo unna button click chey.',
        },
      },
      hints: [
        {
          en: 'Read the last lines of the log. Did the handler run? And what is Playwright waiting for after it has finished?',
          te: 'Log chivari lines chadhuvu. Handler run ayyinda? Mugisaka Playwright daani kosam wait chesthundi?',
        },
        {
          en: 'The log says the handler finished and Playwright is waiting for the banner to be hidden, and it keeps finding it visible. After **Manage choices**, the banner is still on screen with its second panel. The handler has to do one more thing.',
          te: 'Handler mugisindani, Playwright banner hide ayye varaku wait chesthunnadani, adi visible ga undadam chusthunnadani log cheptundi. **Manage choices** tarvatha banner rendo panel tho screen meeda ne undi. Handler inkoka pani cheyyali.',
        },
        {
          code: `await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async () => {
  await page.getByRole('button', { name: 'Manage choices' }).click();
  await page.getByRole('button', { name: 'Save and close' }).click();
});`,
          why: {
            en: 'After the handler finishes, Playwright waits for the banner to be hidden before it goes back to the click. **Save and close** is the click that removes it, so the handler now ends with the banner gone.',
            te: 'Handler mugisaka, click ki vellakamunde Playwright banner hide ayye varaku wait chesthundi. **Save and close** daanini teesesedi, so handler ippudu banner poyaka mugusthundi.',
          },
        },
      ],
      success: {
        en: 'After a handler finishes, Playwright waits for the banner to be hidden, so a handler has to end with the banner gone. A banner can take as many clicks as it needs, as long as the last one closes it.',
        te: 'Handler mugisaka Playwright banner hide ayye varaku wait chesthundi, so handler banner poyaka mugiyali. Banner ki kavalsinanni clicks cheyyochu, chivaridi daanini close chesthe chalu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why does an `if (await banner.isVisible())` check not handle a banner that arrives late, and what does `addLocatorHandler()` do differently? When does the handler run, and what must it do?',
        te: 'Nee maatallo cheppu: late ga vache banner ni `if (await banner.isVisible())` check enduku handle cheyyadu, `addLocatorHandler()` emi veru ga chesthundi? Handler eppudu run avthundi, daaniki emi cheyyali?',
      },
      starter: {
        en: 'The check asks once… the handler is registered once and Playwright…',
        te: 'Check oka sari adugutundi… handler oka sari register avthundi, Playwright…',
      },
      modelAnswer: {
        en: 'An `isVisible()` check is a snapshot: it asks once, at one moment, and a banner that arrives a moment later is never seen. The test then clicks the covered button and times out with `intercepts pointer events`. `page.addLocatorHandler(locator, handler)` is registered once, before the steps that might be covered. Before each action or assertion, and again on each retry, Playwright checks whether the banner is on screen, and if it is, it runs the handler first and then goes back to the step. If the banner never shows, the handler never runs. After the handler finishes, Playwright waits for the banner to be hidden, so the handler has to end with the banner gone, even if that takes more than one click. A handler does not run for plain reads such as `isVisible()` or `textContent()`.',
        te: '`isVisible()` check snapshot: oka kshanam lo oka sari adugutundi, tarvatha oka kshanam lo vachhe banner ni eppudu chudadu. Test appudu kappina button click chesi `intercepts pointer events` tho timeout avthundi. `page.addLocatorHandler(locator, handler)` oka sari, kappabade steps mundu register avthundi. Prathi action leka assertion mundu, prathi retry lo kuda, banner screen meeda undo ledo Playwright chusthundi, unte mundu handler run chesi tarvatha step ki velthundi. Banner raakapothe handler eppudu run avvadu. Handler mugisaka banner hide ayye varaku Playwright wait chesthundi, so handler banner poyaka mugiyali, adi okka click kanna ekkuva teesukunna sare. `isVisible()`, `textContent()` laanti simple reads ki handler run avvadu.',
      },
      keyIdeas: [
        {
          en: 'An `isVisible()` check is a snapshot, so it misses a banner that arrives later',
          te: '`isVisible()` check snapshot, so tarvatha vachhe banner ni miss chesthundi',
        },
        {
          en: 'A handler is registered once and runs before actions and assertions, only when the banner is on screen',
          te: 'Handler oka sari register avthundi, actions, assertions mundu, banner screen meeda unnappudu matrame run avthundi',
        },
        {
          en: 'The handler has to leave the banner gone, because Playwright waits for it to be hidden',
          te: 'Handler banner poyela vadilali, endukante Playwright adi hide ayye varaku wait chesthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'One handler in `beforeEach`, shared by three tests. See it work, take it away and see the banner block the click, then look at the one thing it does not react to.',
        te: '`beforeEach` lo oka handler, moodu tests kalisi vaadatayi. Adi pani chesthundo chusi, teesesi banner click ni aapadam chusi, tarvatha adi spandinchani oka vishayam chudu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `banner-task.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `banner-task.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/banner-task.spec.ts', code: bannerTaskSpec },
          command: 'npx playwright test banner-task.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Two tests pass, with the handler in `beforeEach`. The third waits one second, then asks `isVisible()` whether the banner is gone. It is not, because nothing has acted or asserted, so Playwright never looked for the banner. It looks like this.',
            te: 'Handler `beforeEach` lo unnapudu rendu tests pass avthayi. Moododi oka second wait chesi, banner poyindo ledo `isVisible()` ni adugutundi. Poledu, endukante emi act cheyyaledu, assert cheyyaledu, so Playwright banner kosam eppudu chudaledu. Idi laage untundi.',
          },
          code: { lang: 'text', code: readsDontRun },
        },
        {
          text: {
            en: 'Now take the handler away. Delete the three lines of `page.addLocatorHandler(…)` in `beforeEach`, and run again. The `sign in` test stops after 5 seconds, with the banner in the way. It looks like this.',
            te: 'Ippudu handler ni teesey. `beforeEach` lo `page.addLocatorHandler(…)` moodu lines delete chesi, malli run cheyyi. `sign in` test 5 seconds tarvatha banner addu ga undi aagipothundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: bannerBlocked },
        },
        {
          text: {
            en: 'Put the three lines back, so the first two tests pass again. Then change the third test: replace its `isVisible()` line with this one, which makes Playwright act on the page, and run it.',
            te: 'Aa moodu lines malli pettu, so modati rendu tests malli pass avthayi. Tarvatha moodo test marchu: daani `isVisible()` line ni ee line tho replace chey, adi Playwright ni page meeda act cheyistundi, tarvatha run cheyyi.',
          },
          code: {
            lang: 'ts',
            code: `await expect(page.getByRole('dialog', { name: 'Cookies' })).toBeHidden();`,
          },
          command: 'npx playwright test banner-task.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `1 failed`, `2 passed`. The failure says `Expected: false` and `Received: true`. With the handler removed, `sign in` stops with `<div class="cookies">…</div> intercepts pointer events`. With the `toBeHidden()` line and the handler back: `3 passed`.',
        te: 'First run: `1 failed`, `2 passed`. Aagipoyindi `Expected: false`, `Received: true` antundi. Handler teesesthe, `sign in` `<div class="cookies">…</div> intercepts pointer events` tho aagipothundi. `toBeHidden()` line, handler tho: `3 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The third test still stops with `Received: true`',
            te: 'Moodo test inkaa `Received: true` tho aagipothundi',
          },
          fix: {
            en: 'Check that the `isVisible()` line is replaced and not kept next to the new one. The `toBeHidden()` line is an assertion, so Playwright looks for the banner before it checks.',
            te: '`isVisible()` line replace ayyindo, kotha daani pakkana alaage undipoledo chusuko. `toBeHidden()` line oka assertion, so check cheyyakamunde Playwright banner kosam chusthundi.',
          },
        },
      ],
    },
  ],
});
