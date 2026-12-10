import { defineLesson } from '../../curriculum';
import { askingSpec, requestSpec } from './specs';
import { askingResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Every test you have written so far starts with `async ({ page }) =>`. Playwright hands each test one object, full of ready-made things called fixtures, and the braces pick out the ones you want. Picking names out of an object like this is called destructuring. Playwright builds only the fixtures a test names, and builds them as the test starts. So a test that names only `request` never opens a page. `page` and `context` are new for every test, and `browser` is one per worker. `request` is an API client, and `browserName` is a string.',
        te: 'Nuvvu ippati varaku rasina prathi test `async ({ page }) =>` tho start avthundi. Playwright prathi test ki oka object istundi, andulo fixtures ane ready-made vishayalu untayi, braces nuvvu kavalsinavi teesukuntayi. Object lo nunchi peru lu ila teesukodaanni destructuring antaru. Test peru pettina fixtures ni matrame Playwright build chesthundi, test start ayye time lo. So `request` matrame peru pettina test eppudu page ni teruvadu. `page`, `context` prathi test ki kotha, `browser` prathi worker ki okati. `request` API client, `browserName` oka string.',
      },
      code: {
        lang: 'ts',
        code: `// Playwright hands every test an object like this:
//   { page, context, browser, request, browserName, … }
// The braces in the test's first line pick out only the names you write.

test('API only', async ({ request }) => {
  // no page, no context
});

test('UI', async ({ page }) => {
  // a new page, in a new context, made for this test
});

test('WebKit only', async ({ browserName }) => {
  test.skip(browserName !== 'webkit', 'a WebKit-only check');
});`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `public class BaseTest {
  protected WebDriver driver;

  @BeforeMethod public void setUp()    { driver = new ChromeDriver(); }
  @AfterMethod  public void tearDown() { driver.quit(); }
}`,
        },
        playwright: {
          lang: 'ts',
          code: `test('API only', async ({ request }) => { /* … */ });
test('UI', async ({ page }) => { /* … */ });`,
        },
        note: {
          en: 'In a `BaseTest`, `setUp` runs for every test that extends it, whether the test uses the driver or not. A fixture is built only for the tests that name it, so an API test pays nothing for a browser.',
          te: '`BaseTest` lo `setUp` daanini extend chese prathi test ki run avthundi, test driver vaadina vaadakapoyina. Fixture daanini peru pettina tests ki matrame build avthundi, so API test browser kosam emi kharchu pettadu.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'Four tests ask for different fixtures. **Which pass and which stop?** For the ones that stop, what does the message say?',
        te: 'Nalugu tests veru veru fixtures adugutunnayi. **Edi pass avthundi, edi aagipothundi?** Aagipoyevaatiki message emi antundi?',
      },
      code: { lang: 'ts', filename: 'tests/asking.spec.ts', code: askingSpec },
      nudge: {
        en: 'For B, what did the first line ask for, and what does the body use? For D, how many contexts exist once `page` has been built?',
        te: 'B ki, modati line em adigindi, body em vaaduthundi? D ki, `page` build ayyaka enni contexts untayi?',
      },
      reveal: {
        en: '**A and C pass. B and D stop.**\n\n**B** stops with `ReferenceError: page is not defined`. The test asked for `request`, so Playwright built `request` and passed only that. `page` is an ordinary variable name here, and nothing declared it. Playwright does not type-check your files, so the editor may underline it while the run is what reports it.\n\n**C** passes because `browser` exists and nothing has made a context from it yet.\n\n**D** stops with `Expected: 0` and `Received: 1`. Asking for `page` made a context to hold it, and `browser.contexts()` lists it.',
        te: '**A, C pass avthayi. B, D aagipothayi.**\n\n**B** `ReferenceError: page is not defined` tho aagipothundi. Test `request` adigindi, so Playwright `request` ni build chesi adi matrame pampindi. `page` ikkada saadharana variable peru, daanini evaru declare cheyyaledu. Playwright mee files ni type-check cheyyadu, so editor underline chesina, run eh daanini report chesthundi.\n\n**C** pass avthundi, endukante `browser` undi, daani nunchi inka evaru context create cheyyaledu.\n\n**D** `Expected: 0`, `Received: 1` tho aagipothundi. `page` adigithe daanini pattukune oka context create ayyindi, `browser.contexts()` daanini list chesthundi.',
      },
    },

    /* 3. Do: two sessions need two contexts */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Show says `page` and `context` are new per test and `browser` is one per worker, but never says how to get two separate sessions. She has to see that `page` and `context` each give exactly one session, that two users need two contexts, and that only `browser` can make more of them. An option with `page` plus `browser` is left out on purpose, so exactly one answer is right.',
      prompt: {
        en: 'A test signs in two users at the same time, to check that a message from one reaches the other. Each user needs their own cookies. **Which first line fits?**',
        te: 'Oka test iddaru users ni ookesari sign in chesthundi, okari message inkokariki cherutundo check cheyyadaniki. Prathi user ki sontham cookies kavali. **Ye first line saripothundi?**',
      },
      options: [
        {
          label: {
            en: '`async ({ page }) => {`',
            te: '`async ({ page }) => {`',
          },
          correct: false,
          feedback: {
            en: 'Almost — `page` is one page in one context. A second user signing in there would share its cookies, so the two would be one session.',
            te: 'Daggaraki vachav — `page` oka context lo oka page. Akkada rendo user sign in ayite cookies share avthayi, so iddaru oke session avthaaru.',
          },
        },
        {
          label: {
            en: '`async ({ page, context }) => {`',
            te: '`async ({ page, context }) => {`',
          },
          correct: false,
          feedback: {
            en: 'Almost — `context` is the one the test\'s `page` lives in. Pages made from it all share its cookies, so this is still one session.',
            te: 'Daggaraki vachav — `context` test `page` unna daani. Daani nunchi create chesina pages anni daani cookies share chesukuntayi, so idi inka oke session.',
          },
        },
        {
          label: {
            en: '`async ({ browser }) => {`',
            te: '`async ({ browser }) => {`',
          },
          correct: true,
          feedback: {
            en: 'Each `browser.newContext()` is a fresh session with its own cookies, so two calls give two users. `browser` is the only one of these that can make more than one.',
            te: 'Prathi `browser.newContext()` sontham cookies unna kotha session, so rendu calls iddaru users ni istayi. Veetilo okati kante ekkuva cheyyagaligedi `browser` okkate.',
          },
        },
        {
          label: {
            en: '`async ({ request }) => {`',
            te: '`async ({ request }) => {`',
          },
          correct: false,
          feedback: {
            en: 'Almost — `request` is an API client. It can make calls as a user, but it has no pages, so there is nothing to look at.',
            te: 'Daggaraki vachav — `request` API client. Adi user laaga calls cheyyagaladu, kani daaniki pages levu, so chudadaniki emi undadu.',
          },
        },
      ],
      hints: [
        {
          en: 'Two users must not share cookies. Which object holds the cookies for a page?',
          te: 'Iddaru users cookies share cheyyakoodadu. Page cookies ye object lo untayi?',
        },
        {
          en: 'A context is one session. `page` and `context` each come with exactly one, so you need something that can create more than one.',
          te: 'Context ante oka session. `page`, `context` rendu daanilo okate tho vasthayi, so okati kante ekkuva create cheyyagaligedi kavali.',
        },
        {
          text: {
            en: '`async ({ browser }) => {`',
            te: '`async ({ browser }) => {`',
          },
          why: {
            en: 'Inside it, `await browser.newContext()` twice gives two sessions, each with its own `newPage()`.',
            te: 'Daani lopala `await browser.newContext()` rendu sarlu cheste rendu sessions vasthayi, prathi daaniki sontham `newPage()`.',
          },
        },
      ],
      success: {
        en: 'One context is one session, and only `browser` can make a second. The same rule works for a customer and an admin watching the same order.',
        te: 'Oka context ante oka session, rendodi `browser` matrame create cheyyagaladu. Oke order ni chuse customer, admin ki kuda ade rule pani chesthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what is `async ({ page })`, and why does a test that asks only for `request` cost no browser? How is that different from a `BaseTest`?',
        te: 'Nee maatallo cheppu: `async ({ page })` ante enti, `request` matrame adigina test ki browser kharchu enduku undadu? Idi `BaseTest` nunchi ela veru?',
      },
      starter: {
        en: 'The curly braces pick… and Playwright only builds…',
        te: 'Curly braces edi teesukuntayi ante… Playwright dantlo…',
      },
      modelAnswer: {
        en: 'Every test gets one object of fixtures, and `{ page }` destructures it, so I am naming the one I want. Playwright reads which names a test asks for and builds only those, when the test starts. A test that asks only for `request` gets an API client and never builds a `page`, so no page opens for it. A `BaseTest` is the opposite: its `@BeforeMethod` starts a driver for every test that extends the class, used or not. Asking by name also means a missing name shows up at once, as `page is not defined`. When I need two sessions, I ask for `browser` and make two contexts.',
        te: 'Prathi test ki oka fixtures object vasthundi, `{ page }` daanini destructure chesthundi, so naaku kavalsindi peru pettukuntunnanu. Test ye peru lu adugutundo Playwright chadivi, aa peru lu matrame build chesthundi, test start ayye time lo. `request` matrame adigina test ki API client vasthundi, `page` build kaadu, so daani kosam page teruchukodu. `BaseTest` deeniki viruddham: daani `@BeforeMethod` class ni extend chese prathi test ki driver ni start chesthundi, vaadina vaadakapoyina. Peru tho adagadam valla peru marchipoyina ventane `page is not defined` ga kanipisthundi. Rendu sessions kavalante `browser` adigi rendu contexts create chesthanu.',
      },
      keyIdeas: [
        {
          en: '`({ page })` is destructuring: the test names the fixtures it wants from one object',
          te: '`({ page })` destructuring: test oka object nunchi kavalsina fixtures peru lu cheptundi',
        },
        {
          en: 'Playwright builds only the fixtures a test names, so an API-only test never opens a page',
          te: 'Test peru pettina fixtures ni matrame Playwright build chesthundi, so API-only test eppudu page teruvadu',
        },
        {
          en: '`page` and `context` are per test, `browser` is per worker, and more sessions come from `browser.newContext()`',
          te: '`page`, `context` prathi test ki, `browser` prathi worker ki, ekkuva sessions `browser.newContext()` nunchi vasthayi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'See what a test gets when it asks for different fixtures. Two tests stop on purpose. Then watch an API test run with no browser window.',
        te: 'Test veru veru fixtures adigithe daaniki emi vasthundo chudu. Rendu tests kavalane aagipothayi. Tarvatha browser window lekunda API test run avvadam chudu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `asking.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `asking.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/asking.spec.ts', code: askingSpec },
          command: 'npx playwright test asking.spec.ts --project=chromium --reporter=list --workers=1',
        },
        {
          text: {
            en: 'B and D stop, and A and C pass. It looks like this.',
            te: 'B, D aagipothayi, A, C pass avthayi. Idi laage untundi.',
          },
          code: { lang: 'text', code: askingResult },
        },
        {
          text: {
            en: 'Make both pass with two small edits. In test B, change `{ request }` to `{ page }`. In test D, the test did ask for `page`, so change `toBe(0)` to `toBe(1)`. Run again.',
            te: 'Rendu chinna marpulatho rendu pass cheyyi. Test B lo `{ request }` ni `{ page }` ki marchu. Test D lo test `page` adigindi, so `toBe(0)` ni `toBe(1)` ki marchu. Malli run cheyyi.',
          },
          command: 'npx playwright test asking.spec.ts --project=chromium --reporter=list --workers=1',
        },
        {
          text: {
            en: 'Now make `request.spec.ts`, paste this in and save. It starts a tiny API on a free port, so `request` has something to call.',
            te: 'Ippudu `request.spec.ts` create chesi, idi paste chesi save chey. Idi free port meeda chinna API start chesthundi, so `request` ki call cheyyadaniki edo untundi.',
          },
          code: { lang: 'ts', filename: 'tests/request.spec.ts', code: requestSpec },
        },
        {
          text: {
            en: 'Run only the API test with a visible browser. It passes, and no browser window opens.',
            te: 'API test ni matrame visible browser tho run cheyyi. Pass avthundi, browser window teruchukodu.',
          },
          command: 'npx playwright test request.spec.ts --project=chromium --headed --grep "asks for request only"',
        },
        {
          text: {
            en: 'Run the test that asks for `page` the same way, and watch for a window.',
            te: '`page` adigina test ni ade laaga run chesi, window kosam chudu.',
          },
          command: 'npx playwright test request.spec.ts --project=chromium --headed --grep "asks for browser and page"',
        },
      ],
      expect: {
        en: 'First run: `2 failed`, `2 passed`. B says `ReferenceError: page is not defined`, and D says `Expected: 0` and `Received: 1`. After the two edits: `4 passed`. The API test passes with no window. The `page` test passes with a window that opens and closes quickly.',
        te: 'First run: `2 failed`, `2 passed`. B `ReferenceError: page is not defined` antundi, D `Expected: 0`, `Received: 1` antundi. Rendu marpula tarvatha: `4 passed`. API test window lekunda pass avthundi. `page` test window tho pass avthundi, aa window tvaraga teruchukuni musukuntundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: '`--grep` runs nothing, with `No tests found`',
            te: '`--grep` emi run cheyyadu, `No tests found` vasthundi',
          },
          fix: {
            en: 'The quoted text has to appear in the test title. Check that you pasted `request.spec.ts` whole, and that the quotes are straight `"` quotes.',
            te: 'Quote lo unna text test title lo undali. `request.spec.ts` antha paste chesavo, quotes straight `"` quotes ah ani chusuko.',
          },
        },
      ],
    },
  ],
});
