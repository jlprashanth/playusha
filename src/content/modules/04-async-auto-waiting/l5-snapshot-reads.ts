import { defineLesson } from '../../curriculum';
import { snapshotSpec } from './specs';
import { rowsSnapshot } from './real-output';

export default defineLesson({
  id: 'm04-l05-snapshot-reads',
  title: {
    en: 'What does not auto-wait: snapshot reads',
    te: 'Auto-wait cheyyanivi: snapshot reads',
  },
  minutes: 15,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Some methods take a **snapshot**: they read the page once, at the moment they run, and hand you the value. `count()`, `all()`, `isVisible()` and `textContent()` are snapshots, and `textContent()` is patient about only one thing, waiting for the element to exist, never for its text to become what you expect. A plain `expect(value)` on a snapshot checks that one reading and cannot retry, so `expect(await x.textContent())` is flaky, while `await expect(x).toHaveText()` keeps re-reading the locator, which is a recipe, until it matches or its 5 seconds run out. Use a snapshot to ask what the page is at this moment, and a web-first assertion to wait for what it should become.',
        te: 'Konni methods **snapshot** teesukuntayi: page ni okasari, run ayye moment lo chadivi, value ni istayi. `count()`, `all()`, `isVisible()`, `textContent()` snapshots, `textContent()` oka vishayam lo matrame patient: element exist avvadaniki wait cheyyadam, daani text nuvvu anukunnadi avvadaniki ennadu wait cheyyadu. Snapshot meeda plain `expect(value)` aa okka reading ni check chesthundi, retry cheyyaledu, anduke `expect(await x.textContent())` flaky, `await expect(x).toHaveText()` matram locator ni, adi recipe, match ayye varaku leka daani 5 seconds aipoye varaku malli malli chaduvuthundi. Page ippudu ela undo adagadaniki snapshot vaadu, adi ela avvalo daani kosam wait cheyyadaniki web-first assertion vaadu.',
      },
      selenium: {
        java: {
          lang: 'java',
          code: `assertEquals("3 orders", driver.findElement(By.id("status")).getText());`,
        },
        playwright: {
          lang: 'ts',
          code: `await expect(page.locator('#status')).toHaveText('3 orders');`,
        },
        note: {
          en: '`getText()` reads once and `assertEquals` compares once, which is why Selenium tests wrapped them in a `WebDriverWait`. A Playwright `expect` on a locator is that wait and that comparison in one.',
          te: '`getText()` okasari chadivi, `assertEquals` okasari compare chesthundi, anduke Selenium tests daanini `WebDriverWait` lo wrap chesevi. Locator meeda Playwright `expect` aa wait, aa comparison rendu okate.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'Four tests. For each, say whether it **passes or fails**, and what the snapshot sees at the moment it is taken. Test 4 is the odd one: think about what `textContent()` does when the element is not there yet.',
        te: 'Naalugu tests. Prathi daaniki **pass avthundo fail avthundo** cheppu, snapshot teesukunna moment lo adi emi chusthundo kuda. Test 4 vichitram ga undi: element inka lekapothe `textContent()` emi chesthundo alochinchu.',
      },
      code: {
        lang: 'ts',
        filename: 'tests/snapshots.spec.ts',
        code: `// ordersPage: a Search button. 800 ms after the click, the paragraph changes from
// "Searching..." to "3 orders", and three rows are added to a table that starts with one header row.

test('1: read the text once', async ({ page }) => {
  await page.setContent(ordersPage);
  await page.getByRole('button', { name: 'Search' }).click();
  expect(await page.locator('p').textContent()).toBe('3 orders');
});

test('2: count once', async ({ page }) => {
  await page.setContent(ordersPage);
  await page.getByRole('button', { name: 'Search' }).click();
  expect(await page.getByRole('row').count()).toBe(4);
});

test('3: keep checking', async ({ page }) => {
  await page.setContent(ordersPage);
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('p')).toHaveText('3 orders');
  await expect(page.getByRole('row')).toHaveCount(4);
});

// In test 4, the page has no #result at all until 800 ms after the click, and then it says "3 orders".
test('4: read the text of an element that is not there yet', async ({ page }) => {
  await page.setContent(resultPage);
  await page.getByRole('button', { name: 'Search' }).click();
  expect(await page.locator('#result').textContent()).toBe('3 orders');
});`,
      },
      nudge: {
        en: 'In tests 1 and 2, what does the page look like at the instant the snapshot is taken, just after the click? In test 4, does the element exist at that instant?',
        te: 'Tests 1, 2 lo, click tarvatha snapshot teesukune instant lo page ela untundi? Test 4 lo aa instant lo element undaa?',
      },
      reveal: {
        en: '**1 fails**: `Expected: "3 orders"`, `Received: "Searching..."`. The click returns as soon as it is done, 800 ms before the page updates, so the snapshot catches the old text.\n\n**2 fails**: `Expected: 4`, `Received: 1`. At that instant only the header row exists.\n\n**3 passes.** `toHaveText` and `toHaveCount` are web-first assertions: they re-read the locator, a recipe, again and again, until it matches or 5 seconds pass.\n\n**4 passes**, and that is the surprise. `textContent()` waits for the element to exist, so it waited for `#result`, which only appears with its final text. Change the page so `#result` appears first and fills in later, and test 4 would fail like test 1. It passes because of how this page happens to be built, which is why it is safer not to depend on it. Also notice the failures in 1 and 2: a plain `expect` error has no `Timeout:` line and no call log, because nothing was retried.',
        te: '**1 fail avthundi**: `Expected: "3 orders"`, `Received: "Searching..."`. Click ayyaka ventane return avthundi, page update ayye 800 ms mundu, so snapshot paata text ni pattukuntundi.\n\n**2 fail avthundi**: `Expected: 4`, `Received: 1`. Aa instant lo header row matrame undi.\n\n**3 pass avthundi.** `toHaveText`, `toHaveCount` web-first assertions: avi locator ni, recipe ni, match ayye varaku leka 5 seconds aipoye varaku malli malli chaduvuthayi.\n\n**4 pass avthundi**, adi eh surprise. `textContent()` element exist avvadaniki wait chesthundi, so `#result` kosam wait chesindi, adi final text tho matrame vasthundi. Page ni `#result` mundu vachi tarvatha fill ayyela marchithe, test 4 test 1 laage fail avthundi. Ee page build ayina vidhanam valla matrame pass ayyindi, anduke daanipai aadhaarapadakapovadam safe. Inkoka vishayam, 1, 2 failures gamaninchu: plain `expect` error lo `Timeout:` line ledu, call log ledu, endukante emi retry avvaledu.',
      },
    },

    /* 3. Do: turn a snapshot-in-expect into a web-first assertion */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Replace a one-time `count()` inside a plain `expect` with the retrying assertion for counts, `toHaveCount`, keep the expected number 4 (the header row counts), and remember the `await` from Lesson 3. Show only demonstrated `toHaveText`; she has to carry the idea to a count.',
      prompt: {
        en: 'A teammate wrote this check on the search results, and it stops with the error below. They say: "The app is slow, I will add a sleep." The table has a header row. **Rewrite the last line** so it waits for the rows instead of counting them once.',
        te: 'Oka teammate search results meeda ee check raasaru, adi kinda unna error tho aagipothundi. Vaallu antunnaru: "App slow, sleep add chesthaanu." Table lo header row undi. Rows ni okasari lekkinchadam kaakunda, wait chese laa **last line malli raayi**.',
      },
      context: { lang: 'text', filename: 'terminal: rows.spec.ts', code: rowsSnapshot },
      buggy: {
        lang: 'ts',
        filename: 'tests/rows.spec.ts',
        code: `await page.getByRole('button', { name: 'Search' }).click();
const rows = page.getByRole('row');
expect(await rows.count()).toBe(4);`,
      },
      check: {
        accept: [
          /^await page\.getByRole\('button', \{ name: 'Search' \}\)\.click\(\)\nconst rows = page\.getByRole\('row'\)\nawait expect\(rows\)\.toHaveCount\(4\)$/,
          /^await page\.getByRole\('button', \{ name: 'Search' \}\)\.click\(\)\nconst rows = page\.getByRole\('row'\)\nawait expect\(page\.getByRole\('row'\)\)\.toHaveCount\(4\)$/,
          /^await page\.getByRole\('button', \{ name: 'Search' \}\)\.click\(\)\nawait expect\(page\.getByRole\('row'\)\)\.toHaveCount\(4\)$/,
        ],
        almost: [
          {
            when: /(^|\n)expect\(.*toHaveCount/,
            say: {
              en: 'That is the right assertion, but it is missing something from Lesson 3. Without it, the test can end while the assertion is still retrying.',
              te: 'Idi correct assertion, kaani Lesson 3 nundi edo missing. Adi lekapothe assertion inka retry avthunnappude test ayipovachu.',
            },
          },
          {
            when: /\.count\(\)/,
            say: {
              en: 'Almost — `count()` is the part to look at again. It reads the table once, at that instant, whatever you wrap around it. Which assertion keeps reading the locator?',
              te: 'Daggaraki vachav — `count()` ee part inkosari chudu. Daani chuttu edi wrap chesina, adi table ni aa instant lo okasari chaduvuthundi. Locator ni chaduvutune unde assertion edi?',
            },
          },
          {
            when: /waitForTimeout/,
            say: {
              en: 'Almost — a pause waits for a time, not for the rows. The assertion can wait for the rows themselves. Which one counts elements?',
              te: 'Daggaraki vachav — pause oka time kosam wait chesthundi, rows kosam kaadu. Assertion rows kosame wait cheyyagaladu. Elements ni lekkinche daani edi?',
            },
          },
          {
            when: /toHaveCount\(3\)/,
            say: {
              en: 'Almost — look at the number. `getByRole(\'row\')` also matches the header row, and the log said `Expected: 4`.',
              te: 'Daggaraki vachav — number chudu. `getByRole(\'row\')` header row ni kuda match chesthundi, log lo `Expected: 4` undi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: the last line should be an `await expect(...)` on the locator, using the assertion that counts elements, with the same number as before.',
          te: 'Daggaraki vachav — ee part inkosari chudu: last line locator meeda `await expect(...)` undali, elements ni lekkinche assertion tho, mundu unna number ne.',
        },
      },
      hints: [
        {
          en: 'The error has no `Timeout:` line and no call log. What does that tell you about whether anything was retried?',
          te: 'Error lo `Timeout:` line ledu, call log ledu. Emi retry avvaledani adi emi cheptundi?',
        },
        {
          en: '`count()` reads once, so wrapping it in a plain `expect` checks one reading. You want an assertion on the locator itself that keeps reading, and it needs `await` in front. There is one made for counting elements.',
          te: '`count()` okasari chaduvuthundi, so daanini plain `expect` lo pettina okka reading ne check chesthundi. Locator meeda ne, chaduvutune unde assertion kavali, daaniki mundu `await` kavali. Elements ni lekkinchadaniki oka assertion undi.',
        },
        {
          code: `await page.getByRole('button', { name: 'Search' }).click();
const rows = page.getByRole('row');
await expect(rows).toHaveCount(4);`,
          why: {
            en: '`toHaveCount(4)` re-reads the locator until there are 4 rows or 5 seconds pass, so the 800 ms the app takes is absorbed. The expected number stays 4, because the header row is a row too.',
            te: '`toHaveCount(4)` 4 rows undeva varaku leka 5 seconds aipoye varaku locator ni malli chaduvuthundi, so app teesukune 800 ms adjust avthundi. Expected number 4 ne, endukante header row kuda oka row.',
          },
        },
      ],
      success: {
        en: 'The page did not change; the test stopped taking one reading and started watching. A sleep would have guessed a time, and this waits for the rows themselves.',
        te: 'Page maaralaledu; test okka reading teesukodam aapi chusthune undadam start chesindi. Sleep oka time ni guess chesedi, idi rows kosame wait chesthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why is `expect(await x.textContent())` flaky when `await expect(x).toHaveText()` is not?',
        te: 'Nee maatallo cheppu: `await expect(x).toHaveText()` flaky kaadu, kaani `expect(await x.textContent())` enduku flaky?',
      },
      starter: {
        en: 'textContent() reads… so expect can only… but toHaveText…',
        te: 'textContent() chaduvuthundi… so expect… kaani toHaveText…',
      },
      modelAnswer: {
        en: '`textContent()` is a snapshot: it reads the text once, at that moment, and gives back a plain string. `expect` on a plain string can only compare it once, and has nothing left to retry, so if the page has not updated yet, the test fails, and on a faster day the same test passes. `await expect(x).toHaveText()` is given the locator, which is a recipe, so every retry re-reads the page as it is then, until the text matches or 5 seconds run out. Snapshots are for asking what the page is now; web-first assertions are for waiting until it is what it should be.',
        te: '`textContent()` snapshot: text ni aa moment lo okasari chadivi, plain string istundi. Plain string meeda `expect` daanini okasari matrame compare cheyyagaladu, retry cheyyadaniki emi migalaledu, so page inka update avvakapothe test fail avthundi, fast roju same test pass avthundi. `await expect(x).toHaveText()` ki locator istharu, adi recipe, so prathi retry page ni appudu unna state lo malli chaduvuthundi, text match ayye varaku leka 5 seconds aipoye varaku. Snapshots page ippudu ela undo adagadaniki; web-first assertions adi ela undaalo ala ayye varaku wait cheyyadaniki.',
      },
      keyIdeas: [
        {
          en: '`textContent()`, `count()`, `all()` and `isVisible()` read the page once',
          te: '`textContent()`, `count()`, `all()`, `isVisible()` page ni okasari chaduvuthayi',
        },
        {
          en: 'A plain `expect` on the value cannot retry, so it depends on timing',
          te: 'Value meeda plain `expect` retry cheyyaledu, so adi timing meeda aadharapadutundi',
        },
        {
          en: 'A web-first assertion gets the locator and re-reads it until it matches',
          te: 'Web-first assertion ki locator istharu, adi match ayye varaku malli chaduvuthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Run two snapshot checks and one retrying check on the same page, read what the errors do not say, then fix the two. No website is needed.',
        te: 'Oke page meeda rendu snapshot checks, oka retrying check run chesi, errors emi cheppavo chadhuvu, tarvatha aa rendu fix cheyyi. Website avasaram ledu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `snapshots.spec.ts`, paste this in and save, then run it.',
            te: '`tests` folder lo `snapshots.spec.ts` create chesi, idi paste chesi save chesi, run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/snapshots.spec.ts', code: snapshotSpec },
          command: 'npx playwright test snapshots.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Read the errors for A and B. What is missing from them that the errors in Module 2 always had?',
            te: 'A, B errors chadhuvu. Module 2 errors lo eppudu unde edi ivi lo ledu?',
          },
        },
        {
          text: {
            en: 'Fix A and B. In A, replace the `expect(await …)` line with the first line below; in B, with the second. Save and run again.',
            te: 'A, B fix cheyyi. A lo `expect(await …)` line ni kinda first line tho, B lo second tho replace cheyyi. Save chesi malli run cheyyi.',
          },
          code: {
            lang: 'ts',
            code: `  await expect(page.locator('p')).toHaveText('3 orders');
  await expect(page.getByRole('row')).toHaveCount(4);`,
          },
          command: 'npx playwright test snapshots.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'The first run shows `2 failed`, `1 passed`. A says `Expected: "3 orders"` and `Received: "Searching..."`, B says `Expected: 4` and `Received: 1`, and neither has a `Timeout:` line or a call log, because nothing was retried. Test C passes. After the fix: `3 passed`.',
        te: 'First run `2 failed`, `1 passed` chupistundi. A `Expected: "3 orders"`, `Received: "Searching..."` antundi, B `Expected: 4`, `Received: 1` antundi, rendu lo `Timeout:` line leka call log ledu, endukante emi retry avvaledu. Test C pass avthundi. Fix tarvatha: `3 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'Test A or B still fails after the fix with a `Timeout` error',
            te: 'Fix tarvatha kuda test A leka B `Timeout` error tho aagipothundi',
          },
          fix: {
            en: 'Check that the new line starts with `await expect(` and that you replaced the whole old line, not just part of it. The expected text is `3 orders` and the expected count is `4`.',
            te: 'Kotha line `await expect(` tho start avthundo, paata line motham replace chesavo (konchem matrame kaadu) check cheyyi. Expected text `3 orders`, expected count `4`.',
          },
        },
      ],
    },
  ],
});
