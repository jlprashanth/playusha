import { defineLesson } from '../../curriculum';
import { deadAppWeakSpec } from './specs';
import { checkoutPassed, deadAppHeading } from './real-output';

/** The three lines before the last one in the Do step, with the optional debug line. */
const checkoutHead = String.raw`^await page\.getByLabel\('Discount code'\)\.fill\('SAVE5'\)\nawait page\.getByRole\('button', \{ name: 'Apply' \}\)\.click\(\)\n(?:console\.log\(await page\.getByTestId\('total'\)\.textContent\(\)\)\n)?await expect\(page\.getByTestId\('total'\)\)`;

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A script does things; a test also **claims** something about the result, and the assertion is that claim. A weak assertion, like "the page loaded" or "this element exists", is true whether the app works or not. So the test goes green over a broken app, which is worse than having no test because people trust it. An assertion retries until its condition is true for the first time and passes at that moment. So it should describe the **final outcome** (a total, a message, a count) and not something that was already true at the start. Ask of every assertion: what would the page have to look like for this to stop?',
        te: 'Script panulu chesthundi; test ayithe result gurinchi oka **claim** kuda chesthundi, aa claim ye assertion. "Page load ayindi", "ee element undi" laanti weak assertion app work ayina avvakapoyina true ye. So broken app meeda kuda test green avthundi, adi test lekapovadam kante worse, endukante andaru daanini nammutaru. Assertion condition modatisari true ayye varaku retry chesi aa moment lo pass avthundi. Anduke adi **final outcome** ni (total, message, count) cheppali, modalle already true ga unna daanini kaadu. Prathi assertion ni adugu: idi aagipovalante page ela undali?',
      },
      code: {
        lang: 'ts',
        code: `// weak: true with or without a working checkout
await expect(page.getByTestId('order-summary')).toBeVisible();

// strong: true only when the order really went through
await expect(page.getByTestId('order-summary')).toHaveText('Order #1042 confirmed');`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `assertTrue(driver.findElement(By.id("summary")).isDisplayed());`,
        },
        playwright: {
          lang: 'ts',
          code: `await expect(page.locator('#summary')).toBeVisible();`,
        },
        note: {
          en: 'Both lines only say that something is on screen. The weakness is the same in Selenium; `assertEquals` on the text is the strong form there, and `toHaveText` is the strong form here, with the waiting built in.',
          te: 'Rendu lines edo screen meeda undani matrame cheptayi. Weakness Selenium lo kuda same; akkada text meeda `assertEquals` strong form, ikkada `toHaveText` strong form, waiting built-in ga.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A cart page has a bug: after clicking "Add notebook ($10)" twice, the item count goes up, but the total stays at `$0.00`. Four tests run against it. Which **pass** and which **stop**? For the one that stops, what do you think its message says?',
        te: 'Oka cart page lo bug undi: "Add notebook ($10)" rendu sarlu click chesthe item count peruguthundi, kaani total `$0.00` ne untundi. Daani meeda nalugu tests run avthayi. Edi **pass** avthundi, edi **aagipothundi**? Aagipoye daani message lo emi untundo oka guess cheyyi.',
      },
      code: {
        lang: 'ts',
        filename: 'tests/cart.spec.ts',
        code: `// cartPage: a heading "Cart", a button "Add notebook ($10)", then two paragraphs:
// data-testid="items" starts as "Items: 0", data-testid="total" starts as "Total: $0.00".
// Each click raises the items by one. The code never updates the total: that is the bug.

test('A: the page loaded', async ({ page }) => {
  await page.setContent(cartPage);
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible();
});

test('B: the total is on the page', async ({ page }) => {
  await page.setContent(cartPage);
  await expect(page.getByTestId('total')).toBeAttached();
});

test('C: two clicks, two items', async ({ page }) => {
  await page.setContent(cartPage);
  await page.getByRole('button', { name: 'Add notebook' }).click();
  await page.getByRole('button', { name: 'Add notebook' }).click();
  await expect(page.getByTestId('items')).toHaveText('Items: 2');
});

test('D: two clicks, a total of $20', async ({ page }) => {
  await page.setContent(cartPage);
  await page.getByRole('button', { name: 'Add notebook' }).click();
  await page.getByRole('button', { name: 'Add notebook' }).click();
  await expect(page.getByTestId('total')).toHaveText('Total: $20.00');
});`,
      },
      nudge: {
        en: 'For each test, ask: if the total were broken in some other way, would this assertion still be true?',
        te: 'Prathi test ki adugu: total inkoka vidhanam ga broken ayina, ee assertion inka true ga untunda?',
      },
      reveal: {
        en: '**A, B and C pass; D stops.** A and B are true whatever the total says: the heading is there, and the total element is in the page even when its text is not what it should be. C is a real check, but of the item count, which works.\n\nD is the only one that names the bug. Its message, as Playwright 1.65.2 printed it, has three things worth reading: `Expected: "Total: $20.00"`, `Received: "Total: $0.00"`, and a call-log line like `14 × locator resolved to <p data-testid="total">Total: $0.00</p>` followed by `unexpected value "Total: $0.00"`. That `N ×` line is the proof of the retry model: for 5 seconds Playwright looked at the page again and again, and the total never became what you asked for. The first three passed in an instant, because the first time they looked, they were already true.',
        te: '**A, B, C pass avthayi; D aagipothundi.** A, B total emi cheppina true ye: heading undi, total element text undalsinadi kaakapoyina page lo undi. C real check, kaani item count di, adi work avthundi.\n\nBug peru cheppedi D okkate. Daani message (Playwright 1.65.2 print chesinatte) lo moodu chadavalsina vishayalu unnayi: `Expected: "Total: $20.00"`, `Received: "Total: $0.00"`, mariyu `14 × locator resolved to <p data-testid="total">Total: $0.00</p>` laanti call-log line, tarvatha `unexpected value "Total: $0.00"`. Aa `N ×` line retry model ki proof: 5 seconds paatu Playwright page ni malli malli chusindi, total nuvvu adigindi eppudu avvaledu. Modati moodu oka instant lo pass ayyayi, endukante modatisari chusinappude avi already true.',
      },
    },

    /* 3. Do: write the assertion that would have caught it */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Work out what the page should say, from a rule given in words (SAVE5 takes $5 off a $50 order), and write it as the full text the element really holds. The output shows the element starts with `Total: `, so a bare `$45.00` would only fit `toContainText`. Show gave a different example (an order confirmation), so she cannot copy a line.',
      prompt: {
        en: 'This test passes. In the real app, the discount code **SAVE5 takes $5 off** the $50 order, but the app ignores the code, and the test cannot tell. Look at what the output printed, then **replace the last line** with an assertion that would have stopped on this broken app.',
        te: 'Ee test pass avthundi. Real app lo discount code **SAVE5 $50 order meeda $5 teesesthundi**, kaani app aa code ni pattinchukovatledu, test ki adi telvadu. Output emi print chesindo chudu, tarvatha **last line ni** ee broken app meeda aagipoyela oka assertion tho **marchu**.',
      },
      context: { lang: 'text', filename: 'terminal: checkout.spec.ts', code: checkoutPassed },
      buggy: {
        lang: 'ts',
        filename: 'tests/checkout.spec.ts',
        code: `await page.getByLabel('Discount code').fill('SAVE5');
await page.getByRole('button', { name: 'Apply' }).click();
console.log(await page.getByTestId('total').textContent());
await expect(page.getByTestId('total')).toBeVisible();`,
      },
      check: {
        accept: [
          new RegExp(
            checkoutHead +
              String.raw`\.(?:toHaveText\('Total: \$45\.00'\)|toContainText\('(?:Total: )?\$?45\.00'\)|toHaveText\(/(?:Total: )?(?:\\\$)?45\\\.00/\)|toContainText\(/(?:Total: )?(?:\\\$)?45\\\.00/\))$`,
          ),
        ],
        almost: [
          {
            when: /toBeVisible|toBeAttached|toBeEnabled/,
            say: {
              en: 'Almost — look at the last line. That assertion would still pass if the discount code did nothing. What should the page say about the total?',
              te: 'Daggaraki vachav — last line chudu. Discount code emi cheyyakapoyina ee assertion pass avthundi. Total gurinchi page emi cheppali?',
            },
          },
          {
            when: /50\.00/,
            say: {
              en: 'Almost — `$50.00` is what the broken app shows now. The assertion has to say what the page **should** show once SAVE5 has taken $5 off.',
              te: 'Daggaraki vachav — `$50.00` ippudu broken app chupinche value. SAVE5 $5 teesaka page emi chupinchali, adi assertion cheppali.',
            },
          },
          {
            when: /toHaveText\('\$?45(\.00)?'\)/,
            say: {
              en: 'Almost — the number is right. Look at how much of the text `toHaveText` compares when you give it a string, and at what the output printed in front of the amount.',
              te: 'Daggaraki vachav — number correct. `toHaveText` ki string ichinappudu text lo entha bhaagam compare chesthundo, output lo amount mundu emi print ayyindo chudu.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: the last line should be an `await expect(...)` on the total that compares its text with what it should be after $5 comes off $50.',
          te: 'Daggaraki vachav — ee part inkosari chudu: last line total meeda `await expect(...)` undali, $50 nundi $5 teesaka undalsina daanitho text ni compare cheyyali.',
        },
      },
      hints: [
        {
          en: 'The output shows what the total says now. What should it say after the code is applied?',
          te: 'Total ippudu emi cheppindo output lo undi. Code apply ayyaka adi emi cheppali?',
        },
        {
          en: 'The page should say $45.00, and the output shows the text starts with `Total: `. You need an assertion on the total that compares its text, and the text you give it has to fit how that assertion compares.',
          te: 'Page `$45.00` cheppali, text `Total: ` tho start avthundani output chupisthundi. Total meeda text ni compare chese assertion kavali, nuvvu ichche text aa assertion compare chese vidhananiki saripovali.',
        },
        {
          code: `await page.getByLabel('Discount code').fill('SAVE5');
await page.getByRole('button', { name: 'Apply' }).click();
console.log(await page.getByTestId('total').textContent());
await expect(page.getByTestId('total')).toHaveText('Total: $45.00');`,
          why: {
            en: 'On this broken app it stops with `Expected: "Total: $45.00"` and `Received: "Total: $50.00"`, and it will go green the day the app applies the code. `toContainText(\'$45.00\')` works too, because it needs only part of the text.',
            te: 'Ee broken app meeda `Expected: "Total: $45.00"`, `Received: "Total: $50.00"` tho aagipothundi, app code ni apply chesina roju green avthundi. `toContainText(\'$45.00\')` kuda work avthundi, endukante daaniki text lo konta bhaagam chaalu.',
          },
        },
      ],
      success: {
        en: 'This one is true only when the discount was applied. The old assertion was true whatever the total said, which is why the test stayed green while the app was broken.',
        te: 'Idi discount apply ayinappude true. Paata assertion total emi cheppina true ye, anduke app broken ga unna test green ga undi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why can a test with a passing weak assertion be worse than no test at all, and what question do you ask an assertion to find out if it is weak?',
        te: 'Nee maatallo cheppu: weak assertion tho pass ayye test, asalu test lekapovadam kante enduku worse, mariyu oka assertion weak o kaado telusukodaniki daanini emi adugutav?',
      },
      starter: {
        en: 'A weak assertion is true even when… so people… The question is…',
        te: 'Weak assertion … ayina kuda true, so andaru… Adigeda question…',
      },
      modelAnswer: {
        en: 'A weak assertion, such as "the page loaded" or "the element exists", is true whether or not the feature works. The test goes green, so people believe the feature is covered, and they stop looking. With no test, nobody is fooled. The question to ask is: what would the page have to look like for this assertion to stop? If the answer is "nothing realistic", it is weak. A strong assertion states the final outcome, like the total or the confirmation message, so it only holds when the app did the right thing. And because assertions retry and pass the first time their condition is true, the outcome should be something that is not already true before the app has done its work.',
        te: 'Weak assertion, "page load ayindi", "element undi" laanti, feature work ayina avvakapoyina true ye. Test green avthundi, so andaru feature cover ayindani nammi, chudatam aapesthaaru. Test lekapote evvaru mosapovaru. Adigela question: ee assertion aagipovalante page ela undali? Samadhanam "realistic ga emi ledu" ayithe, adi weak. Strong assertion final outcome ni, total leka confirmation message laanti daanini, cheptundi, so app sariga chesinappude adi true avthundi. Assertions retry chesi condition modatisari true ayinappude pass avuthayi kabatti, outcome app tana pani cheyyaka mundu already true ga undakoodadu.',
      },
      keyIdeas: [
        {
          en: 'A weak assertion is true whether the app works or not',
          te: 'Weak assertion app work ayina avvakapoyina true',
        },
        {
          en: 'A green test over a broken app is worse than no test, because it earns trust',
          te: 'Broken app meeda green test, test lekapovadam kante worse, endukante daani meeda nammakam perugutundi',
        },
        {
          en: 'Ask what the page would look like for the assertion to stop; name the final outcome',
          te: 'Assertion aagipovalante page ela undalo adugu; final outcome ni peru pettu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'On the TodoMVC page, block the app\'s JavaScript so the page is dead, watch a weak test stay green, then write the assertion that notices.',
        te: 'TodoMVC page lo app JavaScript ni block chesi page ni dead chey, weak test green ga undadam chudu, tarvatha adi gamaninche assertion raayi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `dead-app.spec.ts`, paste this in and save. The `page.route` line stops the app\'s JavaScript from loading. Then run it.',
            te: '`tests` folder lo `dead-app.spec.ts` create chesi, idi paste chesi save chey. `page.route` line app JavaScript load avvakunda aapesthundi. Tarvatha run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/dead-app.spec.ts', code: deadAppWeakSpec },
          command: 'npx playwright test dead-app.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'It passes, and the app never started. Now add a second test below it, and write **one assertion** where the comment is, one that can only be true if the app really started. Think about what the plain HTML does not contain. Run again.',
            te: 'Pass avthundi, kaani app asalu start avvaledu. Ippudu daani kinda rendo test add chesi, comment unna chota **oka assertion** raayi, app nijanga start ayinappude true ayye daani. Plain HTML lo emi ledo alochinchu. Malli run cheyyi.',
          },
          code: {
            lang: 'ts',
            code: `test('strong: the app really started', async ({ page }) => {
  await page.route('**/js/bundle.js', (route) => route.abort());
  await page.goto('https://demo.playwright.dev/todomvc');
  // write one assertion that is only true when the app has started
});`,
          },
          command: 'npx playwright test dead-app.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Read your test\'s message. If you asserted the "todos" heading, it looks like this. Then delete the `page.route` line from the second test only, so the app starts, and run once more.',
            te: 'Nee test message chadhuvu. "todos" heading assert chesthe, idi laage untundi. Tarvatha rendo test lo matrame `page.route` line delete chey, app start avthundi, malli oka sari run cheyyi.',
          },
          code: { lang: 'text', code: deadAppHeading },
          command: 'npx playwright test dead-app.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `1 passed`. Second run: the first test passes and yours stops after 5 seconds. If you asserted the "todos" heading, the message has `Expected: visible`, `Error: element(s) not found` and a `waiting for` line, with `Timeout: 5000ms`. Last run: `2 passed`.',
        te: 'First run: `1 passed`. Second run: modati test pass avthundi, nee test 5 seconds tarvatha aagipothundi. "todos" heading assert chesthe, message lo `Expected: visible`, `Error: element(s) not found`, `waiting for` line, `Timeout: 5000ms`. Last run: `2 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'Both tests pass on the second run',
            te: 'Second run lo rendu tests pass avthunnayi',
          },
          fix: {
            en: 'Your assertion is still true on a dead page. The title and the "Double-click to edit a todo" footer are plain HTML; look for something the app draws itself, like the "todos" heading or the "What needs to be done?" box.',
            te: 'Nee assertion dead page meeda kuda true ga undi. Title, "Double-click to edit a todo" footer plain HTML; app tane draw chesedi vethuku, "todos" heading leka "What needs to be done?" box laaga.',
          },
        },
      ],
    },
  ],
});
