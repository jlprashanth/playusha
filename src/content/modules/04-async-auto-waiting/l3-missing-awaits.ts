import { defineLesson } from '../../curriculum';
import { racingSpec, teardownSpec } from './specs';
import { dashboardRacing } from './real-output';

export default defineLesson({
  id: 'm04-l03-missing-awaits',
  title: {
    en: 'The missing-await bugs: teardown and racing',
    te: 'Missing await bugs: teardown mariyu racing',
  },
  minutes: 22,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A missing `await` is not one bug but two. **Teardown**: the test reaches its last line and ends while an operation is still running, so Playwright closes the page under it and reports `Test ended`. **Racing**: the next line starts its own clock while the previous operation is still going, so a slow moment eats the time the next line was counting on. And a missing `await` does not always fail: if something later in the test keeps it open long enough, the same code passes, which is exactly what makes it flaky instead of broken.',
        te: 'Missing `await` okate bug kaadu, rendu bugs. **Teardown**: test last line ki vachi, oka operation inka run avthunnappude ayipothundi, so Playwright aa page ni daani kinda nundi close chesi `Test ended` ani cheptundi. **Racing**: previous operation inka jarugutunnappude next line tana clock start chesesthundi, so oka slow moment next line anukunna time ni thinesthundi. Mariyu missing `await` ellappudu fail avvadu: test lo tarvatha unna edaina daanini chaala sepu open ga pettithe same code pass avthundi, anduke adi broken kaadu flaky avthundi.',
      },
      code: {
        lang: 'ts',
        filename: 'the two shapes',
        code: `// TEARDOWN: nothing comes after it, so the test ends with the click still running
page.getByRole('button', { name: 'Save' }).click();

// RACING: the expect's 5-second clock starts while goto is still loading the page
page.goto('/dashboard');
await expect(heading).toBeVisible();`,
      },
    },

    /* 2. Predict: pass or fail, three tests */
    {
      kind: 'predict',
      question: {
        en: 'Each of these three tests has one missing `await`. For each one, say whether it **passes or fails**, and why. In C, the app takes 6 seconds to answer: would your answer change if it answered in 200 ms?',
        te: 'Ee moodu tests lo prathi daaniki oka `await` missing. Prathi daaniki **pass avthundo fail avthundo** cheppu, enduku kuda. C lo app answer ivvadaniki 6 seconds paduthundi: 200 ms lo answer ichhe nee answer maaruthunda?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/missing-awaits.spec.ts',
        code: `// savePage: a Save button that writes "Saved" into the page one second after it is clicked.

test('A: click, then nothing', async ({ page }) => {
  await page.setContent(savePage);
  page.getByRole('button', { name: 'Save' }).click();
});

test('B: click, then an assertion', async ({ page }) => {
  await page.setContent(savePage);
  page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByText('Saved')).toBeVisible();
});

// In C, a route makes the app take 6 seconds to answer.
test('C: goto, then an assertion', async ({ page }) => {
  page.goto('http://example.test/app');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});`,
      },
      nudge: {
        en: 'For each test, ask two things: when does the test function reach its end, and when does a clock start that the missing `await` should have delayed?',
        te: 'Prathi test ki rendu adugu: test function eppudu end ki vasthundi, mariyu missing `await` aapalsina clock eppudu start avthundi?',
      },
      reveal: {
        en: '**A fails** with `Error: locator.click: Test ended.` The test function returns on its last line without waiting for anything, so Playwright closes the page and the click, still looking for the button, is cut off.\n\n**B passes.** It has the same missing `await` as A, but the `expect` keeps retrying for about a second, which holds the test open while the click finishes and "Saved" appears. Nothing in the code protects the click: it just happens to be outlived.\n\n**C fails** with an `expect` timeout after 5 seconds: the expect\'s clock started while `goto` was only just beginning, and the page needed 6. With a 200 ms app it passes, and with `await` on `goto` it passes either way. So it passes on a fast day and fails on a slow one, which is the definition of flaky. Notice too that the error points at the `expect` line, not at the line that is missing its `await`.',
        te: '**A fail avthundi**, `Error: locator.click: Test ended.` tho. Test function last line daggara edi kosam wait cheyyakunda return avthundi, so Playwright page ni close chesthundi, inka button vethukuthunna click aagipothundi.\n\n**B pass avthundi.** Daaniki A laage missing `await` undi, kaani `expect` daadhapu oka second retry chesthune undi, adi click finish ayyi "Saved" kanipinche varaku test ni open ga pettindi. Code lo click ni kaapade ledu: adi test kante ekkuva sepu brathikindi anthe.\n\n**C fail avthundi**, 5 seconds tarvatha `expect` timeout tho: expect clock `goto` ippude begin avthunnappude start ayyindi, page ki 6 kavali. App 200 ms lo answer ichhe pass avthundi, `goto` ki `await` unte ye roju aina pass avthundi. So fast roju pass, slow roju fail, adi eh flaky ante. Gamaninchu, error `expect` line ni chupistundi, `await` miss ayina line ni kaadu.',
      },
    },

    /* 3. Do: find both missing awaits in unseen code */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Find the missing `await` that CAUSES the error even though the error points at a different line (the expect), and find the second one that has not bitten yet (the last line), while leaving the locator lines alone because nothing is looked up when they run. Show gave one shape of each; she has to find them in a new test.',
      prompt: {
        en: 'On the CI machine, where the dashboard takes about 6 seconds to answer, this test stops with the error below. It passes on your laptop. Two lines are missing `await`: one causes this error, and one has not caused a problem yet. **Fix both**, and leave the other lines alone.',
        te: 'CI machine lo dashboard answer ivvadaniki daadhapu 6 seconds paduthundi, akkada ee test kinda unna error tho aagipothundi. Nee laptop lo pass avthundi. Rendu lines ki `await` missing: okati ee error ki kaaranam, inkokati inka problem cheyyaledu. **Rendu fix cheyyi**, migatha lines ni alage unchu.',
      },
      context: { lang: 'text', filename: 'terminal: dashboard.spec.ts (CI)', code: dashboardRacing },
      buggy: {
        lang: 'ts',
        filename: 'tests/dashboard.spec.ts',
        code: `page.goto('http://example.test/app');
const heading = page.getByRole('heading', { name: 'Dashboard' });
await expect(heading).toBeVisible();
const refresh = page.getByRole('button', { name: 'Refresh' });
refresh.click();`,
      },
      check: {
        accept: [
          /^await page\.goto\('http:\/\/example\.test\/app'\)\nconst heading = page\.getByRole\('heading', \{ name: 'Dashboard' \}\)\nawait expect\(heading\)\.toBeVisible\(\)\nconst refresh = page\.getByRole\('button', \{ name: 'Refresh' \}\)\nawait refresh\.click\(\)$/,
        ],
        almost: [
          {
            when: /const \w+ = await page\.getByRole/,
            say: {
              en: 'Close. Nothing is looked up when a locator is made, so those two `const` lines have nothing to wait for. Which lines actually talk to the browser and start something?',
              te: 'Daggaraki vachav. Locator create chesinappudu emi vethakadu, so aa rendu `const` lines ki wait cheyyadaniki emi ledu. E lines nijamga browser tho maatladi edo start chesthayi?',
            },
          },
          {
            when: /^page\.goto/,
            say: {
              en: 'Almost — the error points at the `expect`, but look at what was still running when its 5-second clock started. The line before the locators is the one to look at again.',
              te: 'Daggaraki vachav — error `expect` ni chupistundi, kaani daani 5-second clock start ayinappudu inka em run avthundo chudu. Locators mundu unna line ni inkosari chudu.',
            },
          },
          {
            when: /\nrefresh\.click/,
            say: {
              en: 'The first one is fixed. Now look at the last line: nothing comes after it, so the test ends as soon as it starts. It has not bitten yet, but it will.',
              te: 'Modatidi fix ayyindi. Ippudu last line chudu: daani tarvatha emi ledu, so start ayyina ventane test ayipothundi. Inka problem raaledu, kaani vasthundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: only the lines that make the browser do something (`goto` and the click) need `await`, and the `expect` already has it. Keep the two `const` locator lines as they are.',
          te: 'Daggaraki vachav — ee part inkosari chudu: browser ni edo cheyyinche lines (`goto`, click) ki matrame `await` kavali, `expect` ki already undi. Rendu `const` locator lines ni alage unchu.',
        },
      },
      hints: [
        {
          en: 'The error points at the `expect`. But its 5-second clock started somewhere: what was still running when it did?',
          te: 'Error `expect` ni chupistundi. Kaani daani 5-second clock ekkado start ayyindi: appudu inka em run avthundi?',
        },
        {
          en: 'The clock started while `goto` was still loading the page, because nothing waited for it. Then look at the last line: it has nothing after it. Only the two lines that make the browser do something need `await`; the locator lines do not.',
          te: 'Clock start ayinappudu `goto` inka page load chesthune undi, endukante daani kosam evvaru wait cheyyaledu. Tarvatha last line chudu: daani tarvatha emi ledu. Browser ni edo cheyyinche rendu lines ki matrame `await` kavali; locator lines ki avasaram ledu.',
        },
        {
          code: `await page.goto('http://example.test/app');
const heading = page.getByRole('heading', { name: 'Dashboard' });
await expect(heading).toBeVisible();
const refresh = page.getByRole('button', { name: 'Refresh' });
await refresh.click();`,
          why: {
            en: 'With `await` on `goto`, the `expect` starts its clock only once the page has loaded, so a slow app costs time but not a timeout. With `await` on the click, the test cannot end while the click is running. The error came from one line, and the cause was the line before the locators.',
            te: '`goto` ki `await` unte, `expect` page load ayyaka matrame tana clock start chesthundi, so slow app time theesukuntundi kaani timeout raadu. Click ki `await` unte, click run avthunnappudu test ayipodu. Error oka line nundi vachindi, kaani kaaranam locators mundu unna line.',
          },
        },
      ],
      success: {
        en: 'The error pointed at the `expect` and the cause was a different line. That is the usual shape of a racing bug, so when a timeout looks undeserved, read the lines above it.',
        te: 'Error `expect` ni chupinchindi, kaaranam vere line. Racing bug ki idi usual shape, so timeout anyayam anipisthe daani mundu unna lines chadavandi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what is the difference between teardown and racing, and why can the same missing `await` pass in one test and fail in another?',
        te: 'Nee maatallo cheppu: teardown ki racing ki teda emiti, oke missing `await` oka test lo pass ayyi inkoka test lo enduku fail avvochu?',
      },
      starter: {
        en: 'Teardown is when… racing is when… and it can pass if…',
        te: 'Teardown ante… racing ante… mariyu adi pass avvochu entante…',
      },
      modelAnswer: {
        en: 'Teardown: the test function reaches its end while an operation is still running, so the page is closed under it and you get `Test ended`. Racing: the next line starts its own clock, like an `expect`\'s 5 seconds, while the previous operation is still going, so a slow moment uses up that time and the next line times out, and the error blames the next line. Neither is certain. A missing `await` only bites if nothing else keeps the test open long enough, or if the machine is slow enough. Something later that holds the test open, like an `expect` that retries, can let the same code pass, which is why it comes out flaky rather than always broken.',
        te: 'Teardown: test function end ki vachindi, oka operation inka run avthunnappude, so page daani kinda nundi close avthundi, `Test ended` vasthundi. Racing: next line, `expect` 5 seconds laanti, tana clock previous operation inka jarugutunnappude start chesthundi, so oka slow moment aa time ni vaadesi next line timeout avthundi, error next line ni chupistundi. Rendu certain kaadu. Missing `await` problem chesedi test ni inka edi chaala sepu open ga pettakapothe, leka machine chaala slow ayite matrame. Tarvatha test ni open ga pette edaina, retry chese `expect` laanti, unte same code pass avvochu, anduke adi ellappudu broken kaakunda flaky ga untundi.',
      },
      keyIdeas: [
        {
          en: 'Teardown: the test ends with work still in flight (`Test ended`)',
          te: 'Teardown: pani inka jarugutunnappude test ayipothundi (`Test ended`)',
        },
        {
          en: 'Racing: the next line starts its own clock too early',
          te: 'Racing: next line tana clock chaala mundu start chesthundi',
        },
        {
          en: 'It can pass when something later holds the test open, so it is flaky, not broken',
          te: 'Tarvatha edaina test ni open ga pettithe pass avvochu, so adi broken kaadu, flaky',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Make the teardown failure on purpose, make the same code pass by adding something after it, then turn a dial on a racing bug. Two files, and no website is needed.',
        te: 'Teardown failure ni kaavalane cheyyi, daani tarvatha edaina add chesi same code ni pass cheyyi, tarvatha racing bug meeda oka dial tippu. Rendu files, website avasaram ledu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `teardown.spec.ts`, paste this in and save. The click has no `await`, and nothing comes after it.',
            te: '`tests` folder lo `teardown.spec.ts` create chesi, idi paste chesi save cheyyi. Click ki `await` ledu, daani tarvatha emi ledu.',
          },
          code: { lang: 'ts', filename: 'tests/teardown.spec.ts', code: teardownSpec },
        },
        {
          text: {
            en: 'Run it and read the error. Which words tell you the test ended with the click still running?',
            te: 'Run chesi error chadhuvu. Click inka run avthunnappude test ayyindani e words cheptunnayi?',
          },
          command: 'npx playwright test teardown.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Now add this one line after the click, save, and run again. Do not touch the click: it still has no `await`.',
            te: 'Ippudu click tarvatha ee okka line add chesi, save chesi, malli run cheyyi. Click ni muttukodu: daaniki inka `await` ledu.',
          },
          code: { lang: 'ts', code: "  await expect(page.getByText('Saved')).toBeVisible();" },
          command: 'npx playwright test teardown.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The same click, with the same missing `await`, now passes. What is holding the test open? Then put `await` in front of the click as well and run again: it passes either way, and only one of the two versions is safe.',
            te: 'Same click, same missing `await`, ippudu pass avthundi. Test ni open ga pettedi edi? Tarvatha click mundu kuda `await` pettu, malli run cheyyi: rendu sarlu pass avthundi, kaani rendu versions lo okati matrame safe.',
          },
          command: 'npx playwright test teardown.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Second file: `racing.spec.ts`. `DELAY` is a dial for how slow the app is. Run it as it is first.',
            te: 'Rendo file: `racing.spec.ts`. `DELAY` app entha slow ga undo cheppe dial. Mundu alage run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/racing.spec.ts', code: racingSpec },
          command: 'npx playwright test racing.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Change `DELAY = 200` to `DELAY = 6000` and run it again. It takes about 6 seconds. Which line does the error blame, and is that the line with the bug?',
            te: '`DELAY = 200` ni `DELAY = 6000` ga maarchi malli run cheyyi. Daadhapu 6 seconds paduthundi. Error e line ni chupistundi, bug unna line adena?',
          },
          command: 'npx playwright test racing.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Add `await` in front of `page.goto` and run again with the same 6000.',
            te: '`page.goto` mundu `await` pettu, same 6000 tho malli run cheyyi.',
          },
          command: 'npx playwright test racing.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'The first run of `teardown.spec.ts` stops with `Error: locator.click: Test ended.` and `1 failed`. After you add the `expect` line it is `1 passed`, with the click still unawaited. `racing.spec.ts` passes at `DELAY = 200`, stops at 6000 with `expect(locator).toBeVisible() failed` and `Timeout: 5000ms` (the call log only says `waiting for getByRole(\'heading\', { name: \'Dashboard\' })`), and passes at 6000 once `goto` is awaited.',
        te: '`teardown.spec.ts` first run `Error: locator.click: Test ended.` tho aagipothundi, `1 failed`. `expect` line add chesaka `1 passed`, click inka await lekunda. `racing.spec.ts` `DELAY = 200` lo pass avthundi, 6000 lo `expect(locator).toBeVisible() failed`, `Timeout: 5000ms` tho aagipothundi (call log lo `waiting for getByRole(\'heading\', { name: \'Dashboard\' })` okkate untundi), `goto` await chesaka 6000 lo kuda pass avthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: '`teardown.spec.ts` already passes on the first run',
            te: '`teardown.spec.ts` first run lone pass avthundi',
          },
          fix: {
            en: 'Check that the click line has no `await` and that nothing comes after it inside the test.',
            te: 'Click line ki `await` lekunda, test lopala daani tarvatha emi lekunda undo check cheyyi.',
          },
        },
        {
          symptom: {
            en: '`racing.spec.ts` passes at 6000 before you add `await`',
            te: '`await` pettakamundhe `racing.spec.ts` 6000 lo pass avthundi',
          },
          fix: {
            en: 'Check that `DELAY` really says 6000 and that `page.goto` still has no `await` in front of it.',
            te: '`DELAY` nijamga 6000 ani undo, `page.goto` mundu inka `await` lekunda undo check cheyyi.',
          },
        },
      ],
    },
  ],
});
