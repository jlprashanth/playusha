import { defineLesson } from '../../curriculum';
import { keysTaskSpec } from './specs';
import { keysCountedZero, phoneFilled } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`fill()` clears the field and sets the whole value at once, and fires a single `input` event. `pressSequentially()` presses one key after another, so `keydown`, `keypress` and `keyup` fire for every character. A page that listens for keys needs the second, and most fields only need `fill()`. `type()` is the old name for `pressSequentially()` and is deprecated, so write the new name.',
        te: '`fill()` field ni clear chesi, motham value ni okesari petti, oke `input` event pampistundi. `pressSequentially()` oka key tarvatha inkoka key press chesthundi, so prathi character ki `keydown`, `keypress`, `keyup` fire avthayi. Keys vine page ki rendodi kavali, chaala fields ki `fill()` chaalu. `type()` `pressSequentially()` yokka paata peru, adi deprecated, so kotha peru raayi.',
      },
      code: {
        lang: 'ts',
        code: `await page.getByLabel('Name').fill('Anu');                                  // one input event
await page.getByLabel('Name').pressSequentially('Anu');                     // a key at a time
await page.getByLabel('Name').pressSequentially('Anu', { delay: 100 });     // 100 ms between keys`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `driver.findElement(By.id("name")).sendKeys("Anu");`,
        },
        playwright: {
          lang: 'ts',
          code: `await page.locator('#name').pressSequentially('Anu');`,
        },
        note: {
          en: '`sendKeys()` presses real keys one by one, which is what `pressSequentially()` does. `fill()` has no direct twin in Selenium, and it also clears the field first.',
          te: '`sendKeys()` nijamaina keys ni okokkati press chesthundi, `pressSequentially()` chese pani adhe. `fill()` ki Selenium lo direct twin ledu, adi mundu field ni kuda clear chesthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A search box keeps a character counter, updated on the `input` event, and builds its suggestion list when a key is **released** (`keyup`). Which of these four tests **pass** and which **stop**? And for any that stop, how long does the test wait, and what does the message say?',
        te: 'Search box oka character counter pedutundi, adi `input` event meeda update avthundi, suggestion list ni key **vadilesinappudu** (`keyup`) build chesthundi. Ee nalugu tests lo edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaati vishayam lo, test entha sepu wait chesthundi, message emi antundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/typing.spec.ts',
        code: `// searchPage: a Search box, a "Typed: n" counter that updates on 'input',
// and a <ul aria-label="Suggestions"> that is rebuilt on 'keyup'.

test('A: fill, then the counter', async ({ page }) => {
  await page.setContent(searchPage);
  await page.getByLabel('Search').fill('ink');
  await expect(page.getByTestId('count')).toHaveText('Typed: 3');
});

test('B: fill, then the suggestions', async ({ page }) => {
  await page.setContent(searchPage);
  await page.getByLabel('Search').fill('ink');
  await expect(page.getByRole('listitem')).toHaveText('ink notebook');
});

test('C: pressSequentially, then the suggestions', async ({ page }) => {
  await page.setContent(searchPage);
  await page.getByLabel('Search').pressSequentially('ink');
  await expect(page.getByRole('listitem')).toHaveText('ink notebook');
});

test('D: fill, one key, then the suggestions', async ({ page }) => {
  await page.setContent(searchPage);
  await page.getByLabel('Search').fill('ink');
  await page.getByLabel('Search').press('End');
  await expect(page.getByRole('listitem')).toHaveText('ink notebook');
});`,
      },
      nudge: {
        en: 'For each test, ask which events the page hears. Does `fill()` send a key being released? Does `press()`?',
        te: 'Prathi test ki, page ye events vintundo adugu. `fill()` key vadilesina event pampistunda? `press()` pampistunda?',
      },
      reveal: {
        en: '**A, C and D pass. B stops.**\n\n**B** stops after 5 seconds with `Error: element(s) not found`. `fill()` sets the value and fires `input`, so the counter in A is right, but no key was released, so the `keyup` handler never ran and the list was never built. **C** presses `i`, `n` and `k` one at a time, so `keyup` fires three times and the list appears.\n\n**D** passes too, and it shows what is going on. `fill()` left the text in place, and one `press(\'End\')` sent a key release, which was enough for that page to build its list. The test goes green, though it never typed the way a user does.',
        te: '**A, C, D pass avthayi. B aagipothundi.**\n\n**B** 5 seconds tarvatha `Error: element(s) not found` tho aagipothundi. `fill()` value petti `input` fire chesthundi, anduke A lo counter sarigga undi, kani e key vadalaledu, so `keyup` handler run avvaledu, list build avvaledu. **C** `i`, `n`, `k` ni okokkati press chesthundi, so `keyup` moodu sarlu fire ayyi list vasthundi.\n\n**D** kuda pass avthundi, adi emi jarugutundo chupistundi. `fill()` text ni alaage unchindi, oka `press(\'End\')` key release pampindi, aa page ki list build cheyyadaniki adhe chaalu. Test green avthundi, kani user type chese laaga asalu type cheyyaledu.',
      },
    },

    /* 3. Do: choose what to send */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Notice that the formatter runs on key events and that `fill()` sends none, so the unformatted digits in the output are the test not exercising the page. Then choose between a change that only makes the assertion pass (filling the formatted text), one that makes the page run its formatter (sending keys), and two that leave `fill()` as it is. Show names `pressSequentially()` but never says when a phone field needs it.',
      prompt: {
        en: 'The phone field formats the number each time a key is released: `9876543210` becomes `(987) 654-3210`. The test fills the digits, reads the field back and gets the digits unformatted. **Which change makes the test check what a user gets?**',
        te: 'Phone field key vadilesina prathi sari number ni format chesthundi: `9876543210` `(987) 654-3210` avthundi. Test digits fill chesi field ni chaduvutundi, format avvani digits vasthayi. **Ye change tho test user ki vachedi check chesthundi?**',
      },
      context: { lang: 'text', filename: 'terminal: phone.spec.ts', code: phoneFilled },
      options: [
        {
          label: {
            en: 'Fill the formatted text: `fill(\'(987) 654-3210\')`',
            te: 'Format ayina text fill chey: `fill(\'(987) 654-3210\')`',
          },
          correct: false,
          feedback: {
            en: 'Almost — the assertion would pass, but the page\'s formatter never ran: the field holds whatever was filled in. This test would stay green if the formatting code were deleted.',
            te: 'Daggaraki vachav — assertion pass avthundi, kani page formatter eppudu run avvaledu: field lo fill chesindi ade untundi. Formatting code delete chesina ee test green ga unte untundi.',
          },
        },
        {
          label: {
            en: 'Press the digits as keys: `pressSequentially(\'9876543210\')`',
            te: 'Digits ni keys laaga press chey: `pressSequentially(\'9876543210\')`',
          },
          correct: true,
          feedback: {
            en: 'Each digit is a key press and release, so the page\'s `keyup` handler runs ten times and the field formats itself the way it does for a user.',
            te: 'Prathi digit oka key press, release, so page `keyup` handler paduni sarlu run ayyi field user ki laage format chesukuntundi.',
          },
        },
        {
          label: {
            en: 'Keep `fill(\'9876543210\', { force: true })`',
            te: '`fill(\'9876543210\', { force: true })` alaage unchu',
          },
          correct: false,
          feedback: {
            en: 'Almost — `force` skips the checks before the action. Playwright found the field fine, and `fill()` still sends no key events, so the value stays the plain digits.',
            te: 'Daggaraki vachav — `force` action mundu checks ni skip chesthundi. Playwright field ni dorikinchukundi, `fill()` ippatiki key events pampadu, so value plain digits ga ne untundi.',
          },
        },
        {
          label: {
            en: 'Keep `fill(\'9876543210\')` and give the assertion `{ timeout: 15000 }`',
            te: '`fill(\'9876543210\')` alaage unchi, assertion ki `{ timeout: 15000 }` ivvu',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the retry line in the output: every retry reads the same digits. Nothing is slow. The formatter never ran, so more time will not change what the field holds.',
            te: 'Daggaraki vachav — output lo retry line chudu: prathi retry ade digits chaduvutundi. Emi slow ga ledu. Formatter run avvaledu, so ekkuva time ichina field lo value maradu.',
          },
        },
      ],
      hints: [
        {
          en: 'The output has the digits exactly as they were filled. What makes the page format them, and does `fill()` cause it?',
          te: 'Output lo digits fill chesinatte unnayi. Page vaatini ela format chesthundi, `fill()` daanini jarigistunda?',
        },
        {
          en: 'The page formats on `keyup`. Only a call that presses keys sends it. The option that fills the formatted text passes the assertion, but only by skipping what the test is about.',
          te: 'Page `keyup` meeda format chesthundi. Keys press chese call matrame adi pampistundi. Format ayina text fill chese option assertion pass chesthundi, kani test enduku undo daanini skip chesi.',
        },
        {
          text: {
            en: 'Send the digits as keys: `await page.getByLabel(\'Phone\').pressSequentially(\'9876543210\');`',
            te: 'Digits ni keys laaga pampu: `await page.getByLabel(\'Phone\').pressSequentially(\'9876543210\');`',
          },
          why: {
            en: 'Ten key presses, ten `keyup` events, and the formatter runs after each one, so the field ends as `(987) 654-3210`, as it would for a user.',
            te: 'Padi key presses, padi `keyup` events, prathidaani tarvatha formatter run avthundi, so field `(987) 654-3210` ga mugusthundi, user ki laage.',
          },
        },
      ],
      success: {
        en: 'The page formats on key events, and `pressSequentially()` is the call that sends them. `fill()` stays the right call for fields that only read their value, like the counter in the last step.',
        te: 'Page key events meeda format chesthundi, vaatini pampedi `pressSequentially()`. Value ni maatrame chaduvu fields ki, ante chivari step lo counter laanti vaatiki, `fill()` sarain call ga untundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what is the difference between `fill()` and `pressSequentially()` for the page, which one do you reach for first, and what do you do when you meet `type()` in old test code?',
        te: 'Nee maatallo cheppu: page ki `fill()`, `pressSequentially()` madhya difference emi, mundu edi vaadatav, paata test code lo `type()` chuste emi chestav?',
      },
      starter: {
        en: 'fill sets… but a page that listens for keys…',
        te: 'fill petthundi… kani keys vine page…',
      },
      modelAnswer: {
        en: '`fill()` clears the field and sets the whole value in one step, firing a single `input` event, and no key events at all. `pressSequentially()` presses every character as a key, so `keydown`, `keypress` and `keyup` fire for each one. I reach for `fill()` first because it is faster and enough for most fields. When the page builds suggestions, masks a number or checks each key, `fill()` leaves that code untouched and the test can go green without exercising it, so I use `pressSequentially()`. `type()` is the deprecated name for `pressSequentially()`, so I rename it.',
        te: '`fill()` field ni clear chesi motham value ni oke step lo petti, oke `input` event pampistundi, key events asalu pampadu. `pressSequentially()` prathi character ni key laaga press chesthundi, so prathidaaniki `keydown`, `keypress`, `keyup` fire avthayi. Mundu `fill()` vaadatanu, endukante vegam, chaala fields ki chaalu. Page suggestions build chesinappudu, number ni mask chesinappudu, prathi key ni check chesinappudu, `fill()` aa code ni muttukodu, so test daanini run cheyyakunda green avvachu, anduke `pressSequentially()` vaadatanu. `type()` `pressSequentially()` yokka deprecated peru, so daanini rename chesthanu.',
      },
      keyIdeas: [
        {
          en: '`fill()` sets the value and fires one `input` event, with no key events',
          te: '`fill()` value petti oke `input` event pampistundi, key events undavu',
        },
        {
          en: '`pressSequentially()` is for pages that react to individual keys',
          te: '`pressSequentially()` prathi key ki react ayye pages kosam',
        },
        {
          en: '`type()` is the deprecated name for `pressSequentially()`',
          te: '`type()` ante `pressSequentially()` yokka deprecated peru',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Count the key events a page really receives from `fill()` and from `pressSequentially()`, and watch the keys arrive.',
        te: '`fill()` nundi, `pressSequentially()` nundi page ki nijanga enni key events vasthayo lekkapettu, keys ela vasthayo chudu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `keys-task.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `keys-task.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/keys-task.spec.ts', code: keysTaskSpec },
          command: 'npx playwright test keys-task.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The `fill` test stops, because the page counts `keydown` events and `fill()` sends none. It looks like this.',
            te: '`fill` test aagipothundi, endukante page `keydown` events lekkistundi, `fill()` ekkatidi pampadu. Idi laage untundi.',
          },
          code: { lang: 'text', code: keysCountedZero },
        },
        {
          text: {
            en: 'In the second test, add `{ delay: 300 }` as a second argument to `pressSequentially`, and run with `--headed` to watch the letters and the counter arrive one at a time.',
            te: 'Rendo test lo `pressSequentially` ki rendo argument ga `{ delay: 300 }` add chesi, `--headed` tho run chesi letters, counter okokkati ravadam chudu.',
          },
          command: 'npx playwright test keys-task.spec.ts --project=chromium --headed',
        },
        {
          text: {
            en: 'In the same test, change `pressSequentially` to `type`. In VS Code the name is struck through, and hovering says it is deprecated and points to `pressSequentially`. Run it: it still passes.',
            te: 'Ade test lo `pressSequentially` ni `type` ga marchu. VS Code lo aa peru meeda geetha padutundi, hover chesthe adi deprecated ani, `pressSequentially` vaipu chupistundi. Run cheyyi: inkaa pass avthundi.',
          },
          command: 'npx playwright test keys-task.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `1 failed`, `1 passed`. The `fill` test says `Expected: "Keys: 3"` and `Received: "Keys: 0"`. With the delay and `--headed`, you see the letters appear one by one. With `type`, the test still passes and the editor draws a line through the name.',
        te: 'First run: `1 failed`, `1 passed`. `fill` test `Expected: "Keys: 3"`, `Received: "Keys: 0"` antundi. Delay, `--headed` tho letters okokkati raavadam chustav. `type` tho test inkaa pass avthundi, editor aa peru meeda geetha geesthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'With `--headed`, the browser opens and closes too fast to see anything',
            te: '`--headed` tho browser chaala vegam ga teruchukoni mustundi, emi kanipinchadu',
          },
          fix: {
            en: 'Make the delay longer, for example `{ delay: 800 }`. The delay is in milliseconds, between one key and the next.',
            te: 'Delay ekkuva pettu, ex: `{ delay: 800 }`. Delay milliseconds lo, oka key ki inkoka key ki madhya.',
          },
        },
      ],
    },
  ],
});
