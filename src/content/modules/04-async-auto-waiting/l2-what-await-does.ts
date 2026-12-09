import { defineLesson } from '../../curriculum';
import { popupSpec } from './specs';
import { termsTimeout } from './real-output';

export default defineLesson({
  id: 'm04-l02-what-await-does',
  title: {
    en: 'What `await` actually does',
    te: '`await` asalu emi chesthundi',
  },
  minutes: 14,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Calling a Playwright method starts the work: the click begins the moment its line runs, with or without `await`. And `await` does not make Playwright patient, because waiting for the button to be ready is built into `click()` itself. What `await` does is bind that operation to your test. Your test does not move to the next line, does not finish, and does not lose the operation\'s error, until the operation is done.',
        te: 'Playwright method ni call chesthe pani start avthundi: aa line run ayye moment lo click begin avthundi, `await` unna lekapoyina. Mariyu `await` Playwright ni patient ga cheyyadu, endukante button ready avvadaniki wait cheyyadam `click()` lopale built-in. `await` chese pani aa operation ni nee test ki bind cheyyadam. Operation aipoye varaku nee test next line ki velladu, finish avvadu, aa operation error ni kolpovadu.',
      },
      selenium: {
        java: {
          lang: 'java',
          code: `Future<?> saving = executor.submit(() -> page.click("#save"));   // started now
// ... it runs while these lines run ...
saving.get();   // wait here until it is done, and rethrow its error`,
        },
        playwright: {
          lang: 'ts',
          code: `const saving = page.click('#save');   // started now
// ... it runs while these lines run ...
await saving;   // wait here until it is done, and throw its error`,
        },
        note: {
          en: 'In Java, `Future.get()` is the closest thing to `await`: the work starts at the call, and `get()` is where you wait for it and receive its exception. Every Playwright call in TypeScript is already the first half of that.',
          te: 'Java lo `Future.get()` `await` ki daggaraga undi: pani call daggara start avthundi, `get()` daani kosam wait chesi daani exception andukune chota. TypeScript lo prathi Playwright call aa first half eh.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'This test never awaits the click. Does the click happen at all? Does the test pass? And if it does, what did `await` ever add to a click?',
        te: 'Ee test click ni ekkada await cheyyadu. Click asalu jarugutunda? Test pass avthunda? Pass ayite, click ki `await` emi add chesindi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/click.spec.ts',
        code: `test('click without await', async ({ page }) => {
  await page.setContent(\`<button onclick="document.title = 'clicked'">Go</button>\`);
  page.getByRole('button', { name: 'Go' }).click();
  await expect(page).toHaveTitle('clicked');
});`,
      },
      nudge: {
        en: 'When does the click start: on line 3, or only if line 3 has `await`?',
        te: 'Click eppudu start avthundi: line 3 lo, leka line 3 ki `await` unte matrame aa?',
      },
      reveal: {
        en: 'It passes. The click started the moment line 3 ran, because calling the method is what starts it. `await` was never what made the click happen.\n\nWhat `await` would have added is a tie between the click and your test: line 4 would not start until the click was done, and an error in the click would be thrown on line 3. Here the test passes for a different reason, the `expect` on line 4 keeps checking until the title changes, and that holds the test open long enough for the click to finish. Keep that in mind: the next lesson is about what happens when nothing holds it open.',
        te: 'Pass avthundi. Line 3 run ayye moment lo click start ayindi, endukante method ni call cheyyadame daanini start chesedi. Click jariginchindi `await` kaadu.\n\n`await` add chesedi click ki, nee test ki madhya oka tie: click aipoye varaku line 4 start avvadu, click lo error unte adi line 3 lo throw avthundi. Ikkada test vere kaaranam valla pass ayyindi: line 4 lo `expect` title maarey varaku check chesthune untundi, adi test ni click finish ayye antha sepu open ga pettindi. Idi gurtupettuko: next lesson emi open ga pettakapothe emi jarugutundo daani gurinchi.',
      },
    },

    /* 3. Do: start before, wait after */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Realise that the popup event can only be heard by a listener that started before the click, while the test must only wait for it after the click. That separates starting an operation from awaiting it, and it is not something Show demonstrated.',
      prompt: {
        en: 'This test checks the **Terms** page that opens in a new tab. The click works and the tab does open, yet the test stops with the error below. **Fix the first two lines** so the popup is found, and keep the `expect` as it is.',
        te: 'Ee test kotha tab lo open ayye **Terms** page ni check chesthundi. Click pani chesthundi, tab open avthundi, kaani test kinda unna error tho aagipothundi. Popup dorikela **modati rendu lines fix cheyyi**, `expect` ni alage unchu.',
      },
      context: { lang: 'text', filename: 'terminal: terms.spec.ts', code: termsTimeout },
      buggy: {
        lang: 'ts',
        filename: 'tests/terms.spec.ts',
        code: `await page.getByRole('link', { name: 'Terms' }).click();
const popup = await page.waitForEvent('popup');
await expect(popup).toHaveURL(/terms/);`,
      },
      check: {
        accept: [
          /^const (\w+) = page\.waitForEvent\('popup'\)\nawait page\.getByRole\('link', \{ name: 'Terms' \}\)\.click\(\)\nconst popup = await \1\nawait expect\(popup\)\.toHaveURL\(\/terms\/\)$/,
          /^const \[popup\] = await Promise\.all\(\[\s*page\.waitForEvent\('popup'\),\s*page\.getByRole\('link', \{ name: 'Terms' \}\)\.click\(\),?\s*\]\)\nawait expect\(popup\)\.toHaveURL\(\/terms\/\)$/,
          /^const \[, popup\] = await Promise\.all\(\[\s*page\.getByRole\('link', \{ name: 'Terms' \}\)\.click\(\),\s*page\.waitForEvent\('popup'\),?\s*\]\)\nawait expect\(popup\)\.toHaveURL\(\/terms\/\)$/,
        ],
        almost: [
          {
            when: /await page\.waitForEvent\('popup'\)[\s\S]*\.click\(\)/,
            say: {
              en: 'Almost — look at the order. A line that waits for the popup before the click has run would wait forever, because the click is what opens it. The listening has to start first, but your test should only wait after the click.',
              te: 'Daggaraki vachav — order chudu. Click run avvakamundu popup kosam wait chese line eppatiki wait chesthune untundi, endukante popup ni open chesedi click. Listening mundu start avvali, kaani nee test click tarvatha matrame wait cheyyali.',
            },
          },
          {
            when: /click\(\)\n(const popup = )?(await )?page\.waitForEvent/,
            say: {
              en: 'Almost — `waitForEvent` only hears events that happen after it starts. By the time the click line is done, the popup has already opened. What has to start before the click?',
              te: 'Daggaraki vachav — `waitForEvent` adi start ayyaka jarige events ni matrame vintundi. Click line aipoyevariki popup open ayipoyindi. Click mundu emi start avvali?',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: you need the listener to start before the click, and the wait for its result to come after it. Keep `const popup`, and keep `await` on the click.',
          te: 'Daggaraki vachav — ee part inkosari chudu: listener click mundu start avvali, daani result kosam wait click tarvatha raavali. `const popup` unchu, click meeda `await` unchu.',
        },
      },
      hints: [
        {
          en: 'The click works and the popup opens. So what is `waitForEvent` waiting for, and at what moment does it start listening?',
          te: 'Click pani chesthundi, popup open avthundi. Mari `waitForEvent` deni kosam wait chesthundi, eppudu listening start chesthundi?',
        },
        {
          en: '`waitForEvent` can only hear a popup that opens after it has started. By the time the click line has finished, the popup is already open. So start the listening first without waiting, click, and only then wait for what was heard. Starting and waiting are two separate things.',
          te: '`waitForEvent` adi start ayyaka open ayye popup ni matrame vinagalam. Click line aipoyevariki popup already open. So mundu wait cheyyakunda listening start cheyyi, click cheyyi, tarvatha matrame vinnadi kosam wait cheyyi. Start cheyyadam, wait cheyyadam rendu vere vishayalu.',
        },
        {
          code: `const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Terms' }).click();
const popup = await popupPromise;
await expect(popup).toHaveURL(/terms/);`,
          why: {
            en: 'The first line starts the listening and gives you a Promise, with no `await`, so the test carries straight on to the click. `await popupPromise` is where the test attaches itself to the result. `Promise.all([listen, click])` does the same thing in one line.',
            te: 'First line listening start chesi Promise istundi, `await` lekunda, so test ventane click ki veltundi. `await popupPromise` test result ki attach ayye chota. `Promise.all([listen, click])` ade pani oke line lo chesthundi.',
          },
        },
      ],
      success: {
        en: 'That is the model in one picture: the call is where the work starts, `await` is where your test joins it. Usually they are the same line; here they could not be.',
        te: 'Model ni oka picture lo cheppali ante: call pani start ayye chota, `await` nee test daanitho join ayye chota. Sadharanga rendu oke line lo untayi; ikkada kudaledu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: if `await` does not make the click wait for the button, what does it do? And why did the popup listener have to start before the click?',
        te: 'Nee maatallo cheppu: `await` click ni button kosam wait cheyyinchakapothe, adi emi chesthundi? Popup listener click mundu enduku start avvali?',
      },
      starter: {
        en: 'The call starts the work. `await` is…',
        te: 'Call pani start chesthundi. `await` ante…',
      },
      modelAnswer: {
        en: 'The call is what starts the work, and `click()` already waits for the button to be ready by itself. `await` ties the operation to your test: the next line does not run, and the test does not finish, until the operation is done, and if the operation throws, the error lands on that line. The popup listener has to start before the click because `waitForEvent` only hears things that happen after it starts, and the popup opens during the click. So you start the listener without awaiting it, click, and await the listener afterwards.',
        te: 'Call eh pani start chesedi, mariyu `click()` button ready avvadaniki tane wait chesthundi. `await` aa operation ni nee test ki tie chesthundi: operation aipoye varaku next line run avvadu, test finish avvadu, operation throw chesthe error aa line meeda padutundi. Popup listener click mundu start avvali, endukante `waitForEvent` adi start ayyaka jarigevi matrame vintundi, popup click time lo open avthundi. So listener ni await cheyyakunda start chesi, click chesi, tarvatha listener ni await chestav.',
      },
      keyIdeas: [
        {
          en: 'Calling the method starts the work; `await` does not',
          te: 'Method ni call cheyyadam pani start chesthundi; `await` kaadu',
        },
        {
          en: '`await` ties the operation to the test: order, lifetime and errors',
          te: '`await` operation ni test ki tie chesthundi: order, lifetime, errors',
        },
        {
          en: 'Start a listener before the action, await it after',
          te: 'Listener ni action mundu start chesi, tarvatha await cheyyi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Run three ways of catching the same popup and see which one hears it. The page is built inside the test, so no website is needed.',
        te: 'Oke popup ni pattukune moodu paddhatulu run chesi, edi vintundo chudu. Page test lopale build avthundi, website avasaram ledu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make a new file called `popup.spec.ts`, paste this in and save. Read it first: in which test does the listening start before the click?',
            te: '`tests` folder lo `popup.spec.ts` ane kotha file create chesi, idi paste chesi save cheyyi. Mundu chaduvu: e test lo listening click mundu start avthundi?',
          },
          code: { lang: 'ts', filename: 'tests/popup.spec.ts', code: popupSpec },
        },
        {
          text: {
            en: 'Say which of the three you think go red, then run it:',
            te: 'Moodu lo e tests red avthayo cheppuko, tarvatha run cheyyi:',
          },
          command: 'npx playwright test popup.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'In the second test, which line starts the listening, and which line makes the test wait for it? They are two different lines.',
            te: 'Rendo test lo, e line listening start chesthundi, e line daani kosam test ni wait cheyyistundi? Avi rendu vere lines.',
          },
        },
      ],
      expect: {
        en: 'The first test stops after 3 seconds with `TimeoutError: page.waitForEvent: Timeout 3000ms exceeded while waiting for event "popup"`. The other two pass: `1 failed`, `2 passed`.',
        te: 'Modati test 3 seconds tarvatha `TimeoutError: page.waitForEvent: Timeout 3000ms exceeded while waiting for event "popup"` tho aagipothundi. Migatha rendu pass avthayi: `1 failed`, `2 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'All three tests pass',
            te: 'Moodu tests pass avthunnayi',
          },
          fix: {
            en: 'Check the first test: the `waitForEvent` line has to come after the `click()` line, with nothing started before the click.',
            te: 'Modati test check cheyyi: `waitForEvent` line `click()` line tarvatha undali, click mundu emi start avvakudadu.',
          },
        },
      ],
    },
  ],
});
