import { defineLesson } from '../../curriculum';
import { signupSpec } from './specs';
import { cardNested, signupNoFrame, signupTwoFrames } from './real-output';

/** One step into an iframe, written any of the ways that reach the same frame. */
const frameStep = (title: string) =>
  `(?:frameLocator\\('(?:iframe|(?:iframe)?\\[title='${title}'\\])'\\)` +
  `|getByTitle\\('${title}'\\)\\.contentFrame\\(\\)` +
  `|locator\\('(?:iframe|(?:iframe)?\\[title='${title}'\\])'\\)\\.contentFrame\\(\\))`;
const OUTER = frameStep('Card payment');
const INNER = frameStep('Bank check');
const APPROVE = `\\.(?:getByRole\\('button', \\{ name: 'Approve'(?:, exact: true)? \\}\\)|getByText\\('Approve'(?:, \\{ exact: true \\})?\\)|getByRole\\('button'\\))\\.click\\(\\)`;

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'An iframe is a page inside your page, and normal locators cannot see inside it. `frameLocator()` picks the iframe, and whatever you chain after it searches inside that iframe. Nothing is switched, so the next line can use `page` again. A frame locator that matches nothing ends in a plain timeout, like any other locator.',
        te: 'Iframe ante nee page lo inkoka page, normal locators daani lopaliki chudalevu. `frameLocator()` iframe ni pick chesthundi, daani tarvatha chain chesina locators aa iframe lopala vethukuthayi. Emi switch cheyyaru, so next line malli `page` tho matladochu. Edi match avvani frame locator kuda, inkesari locator laage, simple timeout tho mugusthundi.',
      },
      code: {
        lang: 'ts',
        code: `const pay = page.frameLocator('iframe[title="Payment"]');
await pay.getByLabel('Card number').fill('4242 4242 4242 4242');
await pay.getByRole('button', { name: 'Pay now' }).click();

// back on the page itself, with nothing to switch
await page.getByRole('button', { name: 'Place order' }).click();`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `driver.switchTo().frame("payment");
driver.findElement(By.id("card")).sendKeys("4242 4242 4242 4242");
driver.switchTo().defaultContent();
driver.findElement(By.id("place-order")).click();`,
        },
        playwright: {
          lang: 'ts',
          code: `const pay = page.frameLocator('iframe[title="Payment"]');
await pay.getByLabel('Card number').fill('4242 4242 4242 4242');
await page.getByRole('button', { name: 'Place order' }).click();`,
        },
        note: {
          en: 'In Selenium the driver is always inside exactly one frame, so a missed `defaultContent()` makes the next lookup search a different document. A Playwright frame locator is only a locator, so no state is kept between lines.',
          te: 'Selenium lo driver eppudu oke frame lo untundi, so `defaultContent()` marchipothe next lookup vere document lo vethukuthundi. Playwright frame locator oka locator matrame, so lines madhya e state undadu.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A checkout page has a **Payment** iframe (with a Card number box and a Pay now button), a **Support chat** iframe, and a **Place order** button on the page itself. Four tests are below. Which **pass** and which **stop**? For the ones that stop, what does the message say, and does it mention an iframe?',
        te: 'Checkout page lo **Payment** iframe (Card number box, Pay now button tho), **Support chat** iframe, mariyu page meeda **Place order** button unnayi. Kinda nalugu tests unnayi. Edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaatiki message emi antundi, adi iframe gurinchi cheptunda?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/checkout.spec.ts',
        code: `// checkoutPage: <iframe title="Payment"> with a Card number box and a Pay now button,
// <iframe title="Support chat">, and a Place order button on the page itself.

test('A: the page looks for the label', async ({ page }) => {
  await page.getByLabel('Card number').fill('4242 4242 4242 4242');
});

test('B: frameLocator, by the frame title', async ({ page }) => {
  const pay = page.frameLocator('iframe[title="Payment"]');
  await pay.getByLabel('Card number').fill('4242 4242 4242 4242');
  await pay.getByRole('button', { name: 'Pay now' }).click();
  await expect(pay.getByText('Card accepted')).toBeVisible();
});

test('C: frameLocator, with no title', async ({ page }) => {
  await page.frameLocator('iframe').getByLabel('Card number').fill('4242 4242 4242 4242');
});

test('D: fill in the frame, then press a button on the page', async ({ page }) => {
  await page.frameLocator('iframe[title="Payment"]').getByLabel('Card number').fill('4242 4242 4242 4242');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('status')).toHaveText('Order placed');
});`,
      },
      nudge: {
        en: 'For A, which document does `page.getByLabel()` search? For C, how many iframes does `\'iframe\'` match, and what did Module 3 say about that?',
        te: 'A ki, `page.getByLabel()` ye document lo vethukuthundi? C ki, `\'iframe\'` entha iframes ni match chesthundi, Module 3 daani gurinchi emi cheppindi?',
      },
      reveal: {
        en: '**B and D pass. A and C stop.**\n\n**A** waits 5 seconds and stops with `TimeoutError: locator.fill: Timeout 5000ms exceeded.` The log says only `waiting for getByLabel(\'Card number\')`. The label exists, but inside the iframe, and a plain locator searches only the page\'s own document. Nothing in the message says "iframe".\n\n**C** stops at once with `strict mode violation: locator(\'iframe\') resolved to 2 elements`, and lists both iframes with their titles. A frame locator is a locator, so strict mode applies to it as well.\n\n**D** passes. It fills a box in the frame and then presses a button on the page, with nothing in between.',
        te: '**B, D pass avthayi. A, C aagipothayi.**\n\n**A** 5 seconds wait chesi `TimeoutError: locator.fill: Timeout 5000ms exceeded.` tho aagipothundi. Log lo `waiting for getByLabel(\'Card number\')` matrame untundi. Label undi, kani iframe lopala, plain locator page own document lo matrame vethukuthundi. Message lo "iframe" ane maata ledu.\n\n**C** ventane `strict mode violation: locator(\'iframe\') resolved to 2 elements` tho aagipothundi, rendu iframes ni vaati titles tho list chesthundi. Frame locator kuda oka locator, so daaniki kuda strict mode vartisthundi.\n\n**D** pass avthundi. Frame lo box fill chesi, page meeda button press chesthundi, madhya emi ledu.',
      },
    },

    /* 3. Do: an iframe inside an iframe */
    {
      kind: 'do',
      task: 'write',
      decision:
        'The run times out after one `frameLocator()`, and Show only ever went one iframe deep. She has to read the call log, see that the chain stops at the first frame, and work out that the button is one iframe further in, so each frame on the way needs its own step, in order from the page inward. Show says nothing about nesting.',
      prompt: {
        en: 'After the card is paid, the bank asks for a check. The **Approve** button is inside the iframe titled **Bank check**, which is itself inside the iframe titled **Card payment**. The attempt below stops after 5 seconds. **Write the line** that clicks Approve.',
        te: 'Card pay chesaka, bank oka check adugutundi. **Approve** button **Bank check** ane iframe lo undi, aa iframe **Card payment** ane iframe lopala undi. Kinda attempt 5 seconds tarvatha aagipothundi. Approve ni click chese **line raayi**.',
      },
      context: { lang: 'text', filename: 'terminal: card.spec.ts', code: cardNested },
      answerLang: 'ts',
      placeholder: "await page.frameLocator(...)...",
      check: {
        accept: [
          new RegExp(`^await page\\.${OUTER}\\.${INNER}${APPROVE}$`),
          new RegExp(`^(?:const|let) (\\w+) = page\\.${OUTER}\\.${INNER}\\nawait \\1${APPROVE}$`),
          new RegExp(`^(?:const|let) (\\w+) = page\\.${OUTER}\\n(?:const|let) (\\w+) = \\1\\.${INNER}\\nawait \\2${APPROVE}$`),
        ],
        almost: [
          {
            when: /Bank check[\s\S]*Card payment/,
            say: {
              en: 'Almost — look at the order. You go into the page from the outside: the **Card payment** iframe comes first, and **Bank check** is inside it.',
              te: 'Daggaraki vachav — order chudu. Page lopaliki bayata nunchi velthav: **Card payment** iframe mundu, **Bank check** daani lopala.',
            },
          },
          {
            when: /^await page\.getByRole\('button', \{ name: 'Approve' \}\)/,
            say: {
              en: 'Almost — a plain `page.getByRole()` searches only the page\'s own document, and Approve is inside iframes. Start with the frame step.',
              te: 'Daggaraki vachav — plain `page.getByRole()` page own document lo matrame vethukuthundi, Approve iframes lopala undi. Frame step tho start chey.',
            },
          },
          {
            when: /\.locator\([^)]*iframe[^)]*\)\.(?:getByRole|getByText|getByLabel)/,
            say: {
              en: 'Almost — `locator(\'iframe\')` points at the iframe element itself, and a locator chained after it searches that element\'s children, not the page inside. Look at the method that goes into a frame.',
              te: 'Daggaraki vachav — `locator(\'iframe\')` iframe element ni matrame choopisthundi, daani tarvatha chain chesina locator aa element children lo vethukuthundi, lopala unna page lo kaadu. Frame lopaliki velle method chudu.',
            },
          },
          {
            when: /^(?:(?!frameLocator|contentFrame)[\s\S])*(?:frameLocator|contentFrame)(?:(?!frameLocator|contentFrame)[\s\S])*$/,
            say: {
              en: 'Almost — look at how many iframes are on the way. One frame step reaches the first iframe, and the log shows the chain stopping there.',
              te: 'Daggaraki vachav — daarilo entha iframes unnayo chudu. Oka frame step first iframe varaku vellathundi, log lo chain akkade aagipovadam kanipisthundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: one frame step for **Card payment**, then one for **Bank check**, then the button, then `click()`.',
          te: 'Daggaraki vachav — ee part inkosari chudu: **Card payment** ki oka frame step, **Bank check** ki oka frame step, tarvatha button, tarvatha `click()`.',
        },
      },
      hints: [
        {
          en: 'The call log reads `locator(\'iframe[title="Card payment"]\').contentFrame().getByRole(…)`. It looked for the button in the first iframe and stopped. Where is the button, in relation to that iframe?',
          te: 'Call log `locator(\'iframe[title="Card payment"]\').contentFrame().getByRole(…)` ani undi. Button ni first iframe lo vethiki aagipoyindi. Aa iframe ki button ekkada undi?',
        },
        {
          en: 'The button is one iframe further in. A frame locator is a locator, so you can chain another `frameLocator()` after it, once for each iframe on the way, starting from the page.',
          te: 'Button inkoka iframe lopala undi. Frame locator oka locator, so daani tarvatha inkoka `frameLocator()` chain cheyyochu, daarilo prathi iframe ki okati, page nunchi start chesi.',
        },
        {
          code: `await page.frameLocator('iframe[title="Card payment"]').frameLocator('iframe[title="Bank check"]').getByRole('button', { name: 'Approve' }).click();`,
          why: {
            en: 'The first `frameLocator()` goes into **Card payment**, the second goes into **Bank check** inside it, and `getByRole()` searches there. Still no switching, and the next line can use `page` again.',
            te: 'First `frameLocator()` **Card payment** lopaliki velthundi, second daani lopala unna **Bank check** lopaliki velthundi, `getByRole()` akkada vethukuthundi. Ippatiki switching ledu, next line malli `page` vaadochu.',
          },
        },
      ],
      success: {
        en: 'Each `frameLocator()` goes one iframe in, so the number of calls is the number of iframes on the way. The chain reads from the page inward, and the line after it can use `page` again.',
        te: 'Prathi `frameLocator()` oka iframe lopaliki velthundi, so calls entha unte daarilo iframes antha. Chain page nunchi lopaliki chaduvuthundi, daani tarvatha line malli `page` vaadochu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why can `page.getByLabel()` not find a box that is inside an iframe, and what does `frameLocator()` change? How is that different from what you did in Selenium?',
        te: 'Nee maatallo cheppu: iframe lopala unna box ni `page.getByLabel()` enduku vethakalevu, `frameLocator()` emi marusthundi? Selenium lo nuvvu chesindi daani nunchi ela veru?',
      },
      starter: {
        en: 'A plain locator searches… `frameLocator()` makes the chain search…',
        te: 'Plain locator vethikedi… `frameLocator()` chain ni…',
      },
      modelAnswer: {
        en: 'An iframe is a separate document inside the page, and a plain locator searches only the page\'s own document, so it never looks inside. `page.frameLocator(\'iframe[title="Payment"]\')` points at that iframe, and any locator chained after it searches inside it. An iframe inside an iframe needs one `frameLocator()` for each, starting from the page. In Selenium the driver sits inside one frame at a time: I would `switchTo().frame()`, work, and `defaultContent()` back, and a missed switch meant the next lookup searched a different document. In Playwright nothing is switched, because a frame locator is just a locator, so I can use `page` and the frame on neighbouring lines. If the frame locator matches nothing, it times out like any other locator, and if it matches two iframes it is a strict mode error.',
        te: 'Iframe page lopala veru document, plain locator page own document lo matrame vethukuthundi, so lopaliki eppudu chudadu. `page.frameLocator(\'iframe[title="Payment"]\')` aa iframe ni choopisthundi, daani tarvatha chain chesina ye locator ayina daani lopala vethukuthundi. Iframe lopala iframe ki prathi daaniki oka `frameLocator()` kavali, page nunchi start chesi. Selenium lo driver okesari oka frame lo untundi: `switchTo().frame()`, pani, `defaultContent()` tho venakki, switch marchipothe next lookup vere document lo vethikedi. Playwright lo emi switch cheyyaru, endukante frame locator oka locator matrame, so page ni, frame ni pakka pakkana lines lo vaadochu. Frame locator edi match avvakapothe inkesari locator laage timeout, rendu iframes match ayithe strict mode error.',
      },
      keyIdeas: [
        {
          en: 'A plain locator searches only the page\'s own document, so it cannot see inside an iframe',
          te: 'Plain locator page own document lo matrame vethukuthundi, so iframe lopala chudalevu',
        },
        {
          en: '`frameLocator()` is a locator: no switching, and an iframe inside an iframe is one more `frameLocator()`',
          te: '`frameLocator()` oka locator: switching ledu, iframe lopala iframe ki inkoka `frameLocator()`',
        },
        {
          en: 'It follows the usual rules: no match is a timeout, and two matches is a strict mode error',
          te: 'Usual rules vartisthayi: match ledante timeout, rendu match ayithe strict mode error',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'A blog page has a newsletter box inside an iframe, and a feedback form inside another one. Run the two tests, read what each says, and fix both.',
        te: 'Blog page lo oka iframe lo newsletter box, inkoka daanilo feedback form unnayi. Rendu tests run chesi, prathidi emi antundo chadivi, rendu fix cheyyi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `signup.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `signup.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/signup.spec.ts', code: signupSpec },
          command: 'npx playwright test signup.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The first test waits 5 seconds. The label is in the Newsletter iframe, and the page cannot see it. It looks like this.',
            te: 'Modati test 5 seconds wait chesthundi. Label Newsletter iframe lo undi, page daanini chudaledu. Idi laage untundi.',
          },
          code: { lang: 'text', code: signupNoFrame },
        },
        {
          text: {
            en: 'In the first test, replace the two lines inside it with these three, and run again.',
            te: 'Modati test lo, daani lopala unna rendu lines ni ee moodu lines tho replace chesi, malli run cheyyi.',
          },
          code: {
            lang: 'ts',
            code: `const form = page.frameLocator('iframe[title="Newsletter"]');
await form.getByLabel('Email address').fill('priya@example.com');
await form.getByRole('button', { name: 'Subscribe' }).click();`,
          },
          command: 'npx playwright test signup.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The second test stops at once, because the page has two iframes and `\'iframe\'` matches both. It looks like this.',
            te: 'Rendo test ventane aagipothundi, endukante page lo rendu iframes unnayi, `\'iframe\'` rendinti match chesthundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: signupTwoFrames },
        },
        {
          text: {
            en: 'In the second test, change `\'iframe\'` to `\'iframe[title="Newsletter"]\'` and run it once more.',
            te: 'Rendo test lo `\'iframe\'` ni `\'iframe[title="Newsletter"]\'` ga marchi, inkosari run cheyyi.',
          },
          command: 'npx playwright test signup.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `2 failed`. The first says `waiting for getByLabel(\'Email address\')` and the second says `strict mode violation: locator(\'iframe\') resolved to 2 elements`. After both changes: `2 passed`.',
        te: 'First run: `2 failed`. Modatidi `waiting for getByLabel(\'Email address\')` antundi, rendodi `strict mode violation: locator(\'iframe\') resolved to 2 elements` antundi. Rendu marpula tarvatha: `2 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The first test still stops at `waiting for getByLabel(\'Email address\')`',
            te: 'Modati test inkaa `waiting for getByLabel(\'Email address\')` daggara aagipothundi',
          },
          fix: {
            en: 'Check that both lines now start with `form.` and not `page.`. The frame locator is the part that goes into the iframe.',
            te: 'Rendu lines ippudu `form.` tho start avthunnaya, `page.` tho kaadu ani chudu. Iframe lopaliki velledi frame locator.',
          },
        },
        {
          symptom: {
            en: 'The second test says `waiting for locator(\'iframe[title="Newsletter"]\').contentFrame()…` and times out',
            te: 'Rendo test `waiting for locator(\'iframe[title="Newsletter"]\').contentFrame()…` ani timeout avthundi',
          },
          fix: {
            en: 'No iframe matched the title. Check the spelling against the page: the title is `Newsletter`, with a capital N and no s at the end.',
            te: 'E iframe title match avvaledu. Page tho spelling chusuko: title `Newsletter`, capital N tho, chivara s lekunda.',
          },
        },
      ],
    },
  ],
});
