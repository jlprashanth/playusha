import { defineLesson } from '../../curriculum';
import { selectTaskSpec } from './specs';
import { divIsNotSelect, planProNotFound } from './real-output';

/** The page the Do step's test runs against: the markup she needs, above the run. */
const planMarkup = `<label>Plan
  <select>
    <option value="free">Free</option>
    <option value="pro-m">Pro (monthly)</option>
    <option value="pro-y">Pro (annual)</option>
  </select>
</label>`;

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`selectOption()` works only on a real `<select>` element, and it waits until the option exists. A string is matched against each option\'s `value` and against its visible label, always as a whole. `{ label }`, `{ value }` and `{ index }` say which one you mean, and an array picks several in a `multiple` select. Used on anything that is not a `<select>`, it throws an error.',
        te: '`selectOption()` nijamaina `<select>` element meeda maatrame pani chesthundi, option vachche varaku wait chesthundi. String ni prathi option `value` tho, daani kanipinche label tho, eppudu motham ga match chesthundi. `{ label }`, `{ value }`, `{ index }` edi ante cheptayi, array `multiple` select lo chaala vaatini enchukuntundi. `<select>` kaani daani meeda vaadithe error vasthundi.',
      },
      code: {
        lang: 'ts',
        code: `await page.getByLabel('Country').selectOption('IN');                  // the value
await page.getByLabel('Country').selectOption({ label: 'India' });    // the visible text
await page.getByLabel('Toppings').selectOption(['ham', 'olives']);    // a multiple select`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `new Select(driver.findElement(By.id("country"))).selectByVisibleText("India");`,
        },
        playwright: {
          lang: 'ts',
          code: `await page.locator('#country').selectOption({ label: 'India' });`,
        },
        note: {
          en: 'Both need a real `<select>`: Selenium\'s `Select` class throws `UnexpectedTagNameException` on any other tag, and `selectOption()` throws too.',
          te: 'Rendinti ki nijamaina `<select>` kavali: Selenium `Select` class vere tag meeda `UnexpectedTagNameException` isthundi, `selectOption()` kuda error isthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A shipping `<select>` has the options **Choose…**, **Standard (5-7 days)** with value `std`, and **Express (2 days)** with value `exp`. Which of these five ways to pick Express **pass** and which **stop**? For the ones that stop, what does the output say?',
        te: 'Shipping `<select>` lo options: **Choose…**, value `std` unna **Standard (5-7 days)**, value `exp` unna **Express (2 days)**. Express ni enchukune ee aidu daarulalo edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaatilo output emi antundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/select.spec.ts',
        code: `// shippingPage: <label>Shipping <select> with the three options above.

await page.getByLabel('Shipping').selectOption('exp');                          // A: by value
await page.getByLabel('Shipping').selectOption('Express (2 days)');             // B: by the whole label
await page.getByLabel('Shipping').selectOption('Express');                      // C: by the first word
await page.getByLabel('Shipping').selectOption({ index: 2 });                   // D: by position
await page.getByLabel('Shipping').selectOption({ label: 'express (2 days)' });  // E: capital letters changed

// each one is its own test, and each ends by checking the "chosen" text on the page`,
      },
      nudge: {
        en: 'When you pass a string, is it compared with the start of the label, a part of it, or the whole of it? And do capital letters count?',
        te: 'String istunnappudu, adi label modati daanitho, oka part tho, leka motham tho compare avthunda? Capital letters lekkaloki vasthaya?',
      },
      reveal: {
        en: '**A, B and D pass. C and E stop.**\n\nBoth stop after 5 seconds with `TimeoutError: locator.selectOption: Timeout 5000ms exceeded`. The call log shows `locator resolved to <select>…</select>` once, and then the same two lines over and over: `waiting for element to be visible and enabled` and `did not find some options`. Playwright found the `<select>` and kept looking for an option to match.\n\nSo a string has to be the **whole** value or the **whole** label (`Express` is neither), and labels are case sensitive, which is why E stops. On a project without `actionTimeout`, the same call keeps retrying until the 30-second test timeout. The output is then `Test timeout of 30000ms exceeded.`, and the call log is usually missing: whether it is printed at all is a race, and here it was missing every time. The spec files in this module set `actionTimeout: 5000` for that reason.',
        te: '**A, B, D pass avthayi. C, E aagipothayi.**\n\nRendu 5 seconds tarvatha `TimeoutError: locator.selectOption: Timeout 5000ms exceeded` tho aagipothayi. Call log `locator resolved to <select>…</select>` oka sari chupinchi, tarvatha ade rendu lines malli malli chupistundi: `waiting for element to be visible and enabled`, `did not find some options`. Playwright `<select>` ni kanukkundi, match ayye option kosam vethukuthune undi.\n\nSo string motham value leka motham label avvali (`Express` rendu kaadu), labels case sensitive, anduke E aagipothundi. `actionTimeout` lekunda project lo, ade call 30-second test timeout varaku retry chesthundi. Appudu output `Test timeout of 30000ms exceeded.`, call log chaala sarlu undadu: adi print avthundo ledo race, ikkada prathi sari ledu. Ee module lo spec files anduke `actionTimeout: 5000` pedathayi.',
      },
    },

    /* 3. Do: write the call from the markup */
    {
      kind: 'do',
      task: 'write',
      decision:
        'Read the markup and the output together: the string `Pro` is the start of two labels and the whole of none, so nothing matches. She has to pick the one option the test needs and write its value or its whole label, or its position. The Show step used a different select, so there is no line to copy.',
      prompt: {
        en: 'The test needs the **annual** plan, and `selectOption(\'Pro\')` finds nothing. The page and the run are below. **Write the one line** that picks the annual plan.',
        te: 'Test ki **annual** plan kavali, `selectOption(\'Pro\')` emi dorakadu. Page, run kinda unnayi. Annual plan ni enchukune **oka line raayi**.',
      },
      context: {
        lang: 'text',
        filename: 'plan.spec.ts: the page, and the run',
        code: `${planMarkup}\n\n${planProNotFound}`,
      },
      answerLang: 'ts',
      placeholder: "await page.getByLabel('Plan')…",
      check: {
        accept: [
          /^await page\.(?:getByLabel\('Plan'(?:, \{ exact: true \})?\)|getByRole\('combobox', \{ name: 'Plan'(?:, exact: true)? \}\)|locator\('select'\))\.selectOption\((?:'Pro \(annual\)'|'pro-y'|\{ ?label: ?'Pro \(annual\)' ?\}|\{ ?value: ?'pro-y' ?\}|\{ ?index: ?2 ?\})\)(?:\nawait expect\(page\.getByTestId\('price'\)\)\.toHaveText\('\$120 a year'\))?$/,
        ],
        almost: [
          {
            when: /selectOption\('Pro'\)|selectOption\(\{ ?label: ?'Pro' ?\}\)/,
            say: {
              en: 'Almost — `Pro` is the start of two labels and the whole of none. A string has to be a whole value or a whole label. Read the markup.',
              te: 'Daggaraki vachav — `Pro` rendu labels modati bhagam, ye okka daaniki motham kaadu. String motham value leka motham label avvali. Markup chaduvu.',
            },
          },
          {
            when: /Pro \(Annual\)|Pro \(ANNUAL\)/,
            say: {
              en: 'Almost — capital letters count. Compare the letters of the label with the markup.',
              te: 'Daggaraki vachav — capital letters lekkaloki vasthayi. Label letters ni markup tho compare chey.',
            },
          },
          {
            when: /value: ?'Pro/,
            say: {
              en: 'Almost — `value` is the attribute in the markup, which is not the text on screen. Which one are you writing?',
              te: 'Daggaraki vachav — `value` markup lo attribute, screen meeda text kaadu. Nuvvu edi raastunnav?',
            },
          },
          {
            when: /\.click\(\)/,
            say: {
              en: 'Almost — on a real `<select>`, `selectOption()` is the call. The options of a native select are not elements a click can reach: Playwright finds the text and reports `element is not visible`.',
              te: 'Daggaraki vachav — nijamaina `<select>` meeda `selectOption()` call. Native select options click cheraleni elements: Playwright text dorikinchukuni `element is not visible` antundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: one line, on the Plan select, using `selectOption`, with a value or label that is in the markup exactly as written.',
          te: 'Daggaraki vachav — ee part inkosari chudu: oka line, Plan select meeda, `selectOption` tho, markup lo unnadi unnatte value leka label tho.',
        },
      },
      hints: [
        {
          en: 'Look at the three `<option>` lines. Which attribute holds a short code, and what text sits between the tags?',
          te: 'Moodu `<option>` lines chudu. Ye attribute lo chinna code undi, tags madhya ye text undi?',
        },
        {
          en: 'You can pass the whole `value`, which is `pro-y`, or the whole label, `Pro (annual)`, with capital letters as written. A position also works.',
          te: 'Motham `value` ivvochu, adi `pro-y`, leka motham label, `Pro (annual)`, capital letters unnattu. Position kuda pani chesthundi.',
        },
        {
          code: `await page.getByLabel('Plan').selectOption('Pro (annual)');`,
          why: {
            en: 'The whole label matches the third option, so Playwright selects it and fires the `change` event the page is listening to. `selectOption(\'pro-y\')` would do the same through the value.',
            te: 'Motham label moodo option ki match avthundi, so Playwright daanini select chesi page vintunna `change` event fire chesthundi. `selectOption(\'pro-y\')` value dwaara ade chesthundi.',
          },
        },
      ],
      success: {
        en: 'The value, the whole label and the position all reach the same option. The string has to be written as the markup has it, which is why reading the `<option>` lines first saves a retry loop.',
        te: 'Value, motham label, position anni ade option ki cheruthayi. String markup lo unnattu raayali, anduke mundu `<option>` lines chaduvuthe retry loop tapputhundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: how does `selectOption()` decide which option you mean when you give it a string, and what happens when the element is not a real `<select>`?',
        te: 'Nee maatallo cheppu: string ichinappudu `selectOption()` ye option ani ela nirnayisthundi, element nijamaina `<select>` kaakapothe emi avthundi?',
      },
      starter: {
        en: 'A string is compared with… and if the element is a div…',
        te: 'String ni compare chesthundi… element div aithe…',
      },
      modelAnswer: {
        en: 'A string is compared with the `value` of every option and with its visible label, and it has to match the whole of one of them, with the same capital letters. `Express` does not match `Express (2 days)`, so the call keeps retrying with `did not find some options` until the timeout. `{ label }`, `{ value }` and `{ index }` make the choice explicit, and an array selects several in a `multiple` select. It works only on a real `<select>`: on a `div` or a `button` it stops at once with `Element is not a <select> element`, even if the thing looks like a dropdown.',
        te: 'String prathi option `value` tho, daani kanipinche label tho compare avthundi, okati motham ga, same capital letters tho match avvali. `Express`, `Express (2 days)` tho match kaadu, so call `did not find some options` tho timeout varaku retry chesthundi. `{ label }`, `{ value }`, `{ index }` enchukovadanni spashtam chesthayi, array `multiple` select lo chaala vaatini select chesthundi. Idi nijamaina `<select>` meeda maatrame: `div` leka `button` meeda adi dropdown laa unna kuda ventane `Element is not a <select> element` tho aagipothundi.',
      },
      keyIdeas: [
        {
          en: 'A string must match a whole value or a whole label, with the same capital letters',
          te: 'String motham value leka motham label ki, same capital letters tho match avvali',
        },
        {
          en: '`{ label }`, `{ value }`, `{ index }` and arrays make the choice explicit',
          te: '`{ label }`, `{ value }`, `{ index }`, arrays enchukovadanni spashtam chesthayi',
        },
        {
          en: 'It works only on a real `<select>`, and says so at once on anything else',
          te: 'Idi nijamaina `<select>` meeda maatrame, migatha vaatimeeda ventane cheptundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Pick from a single select, then a multiple one, and then aim `selectOption()` at a `div` that looks like a select.',
        te: 'Oka single select nundi, tarvatha multiple select nundi enchuko, tarvatha select laa unna `div` meeda `selectOption()` target cheyyi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `select-task.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `select-task.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/select-task.spec.ts', code: selectTaskSpec },
          command: 'npx playwright test select-task.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The last test stops at once. The element has the role `combobox`, but it is a `div`. It looks like this.',
            te: 'Chivari test ventane aagipothundi. Element role `combobox`, kani adi `div`. Idi laage untundi.',
          },
          code: { lang: 'text', code: divIsNotSelect },
        },
        {
          text: {
            en: 'In the second test, change only the `selectOption(...)` call: replace its `[\'s\', \'l\']` with the labels, `[\'Small\', \'Large\']`. Leave `toHaveValues([\'s\', \'l\'])` as it is, because it always compares each option\'s `value`, never its label. Run again: `selectOption()` compares strings with values and labels.',
            te: 'Rendo test lo `selectOption(...)` call ni matrame marchu: daani `[\'s\', \'l\']` ni labels tho, `[\'Small\', \'Large\']`, replace chey. `toHaveValues([\'s\', \'l\'])` ni alaage vadileyi, endukante adi eppudu prathi option `value` tho ne compare chesthundi, label tho kaadu. Malli run cheyyi: `selectOption()` strings ni values tho, labels tho compare chesthundi.',
          },
          command: 'npx playwright test select-task.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `1 failed`, `2 passed`. The last test says `Error: locator.selectOption: Error: Element is not a <select> element`, with the retry line `locator resolved to <div role="combobox" aria-label="Fit">Regular</div>`. After the label change, the second test still passes.',
        te: 'First run: `1 failed`, `2 passed`. Chivari test `Error: locator.selectOption: Error: Element is not a <select> element` antundi, retry line `locator resolved to <div role="combobox" aria-label="Fit">Regular</div>`. Label marpu tarvatha rendo test inkaa pass avthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'My run ends with `Test timeout of 30000ms exceeded.` and nothing else',
            te: 'Naa run `Test timeout of 30000ms exceeded.` tho mugustundi, inkemi ledu',
          },
          fix: {
            en: 'The file lost its `test.use({ actionTimeout: 5000 });` line, so the call retried for the whole 30 seconds. Put the line back, under the import, and run again.',
            te: 'File lo `test.use({ actionTimeout: 5000 });` line poyindi, so call motham 30 seconds retry chesindi. Aa line ni import kinda malli pettu, malli run cheyyi.',
          },
        },
      ],
    },
  ],
});
