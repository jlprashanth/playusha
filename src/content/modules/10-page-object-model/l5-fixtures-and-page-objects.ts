import { defineLesson } from '../../curriculum';
import { fixturesFile, fixturesSpec, orderOfSpec } from './specs';
import { fixturesPassed, noDependencyResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A fixture can hand a test a page object that is already open. The test asks for `loginPage` by name, and gets an object that has already gone to `/login`. A data fixture creates a record before `use()` and deletes it after, even when the test stops. A third fixture can ask for both, so its page opens with the record on it. Nothing extends anything: the test composes what it needs, where a `BaseTest` hands every test everything.',
        te: 'Fixture oka test ki already open ayina page object ni ivvagaladu. Test `loginPage` ni peru tho adugutundi, appatike `/login` ki velli unna object vasthundi. Data fixture `use()` mundu record create chesi, daani tarvatha delete chesthundi, test aagipoyina kuda. Moodo fixture rendinti ni adagochu, so daani page record tho open avthundi. Edi edi ni extend cheyyadu: test ki kavalsindi test compose chesukuntundi, `BaseTest` prathi test ki anni istundi.',
      },
      code: {
        lang: 'ts',
        filename: 'pom-tests/fixtures.ts',
        code: `export const test = base.extend<{ loginPage: LoginPage; order: Order }>({
  // a page object that is ready to use
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },

  // a record that exists for one test, and is gone afterwards
  order: async ({ request }, use) => {
    const response = await request.post('/api/orders', { data: { customer: 'Meena', total: 500 } });
    const order: Order = await response.json();
    await use(order);
    await request.delete(\`/api/orders/\${order.id}\`);
  },
});`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `public class OrdersTest extends BaseTest {
  @BeforeMethod public void setUp() {
    loginPage = new LoginPage(driver);  loginPage.goTo();
    ordersPage = new OrdersPage(driver);
    order = api.createOrder("Meena");
  }
  @AfterMethod public void tearDown() { api.deleteOrder(order.id); }
}`,
        },
        playwright: {
          lang: 'ts',
          code: `test('the order is listed', async ({ ordersPage, order }) => {
  // only what this test named was built, and order is deleted afterwards
});`,
        },
        note: {
          en: 'A `BaseTest` builds every page object and every record for every test, because a subclass cannot choose. A test that asks by name gets only what it names, and the cleanup travels with the record.',
          te: '`BaseTest` prathi test ki prathi page object, prathi record build chesthundi, endukante subclass enchukolenu. Peru tho adige test ki peru pettinavi matrame vasthayi, cleanup record tho patu vasthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: '`ordersPage` writes a list from the records that exist when it is built. It does not ask for `order`. Test A lists `ordersPage` first and `order` second, and test B lists them the other way round. **Which tests pass?** What decides it?',
        te: '`ordersPage` build ayye time lo unna records nunchi oka list raasthundi. Adi `order` ni adagadu. Test A modata `ordersPage` ni, tarvatha `order` ni raasthundi, test B vaatini veru order lo raasthundi. **Ye tests pass avthayi?** Edi nirnayistundi?',
      },
      code: { lang: 'ts', filename: 'pom-tests/order-of.spec.ts', code: orderOfSpec },
      nudge: {
        en: 'Each test lists the same two fixtures. In which order does Playwright build them, and does `ordersPage` know that `order` exists?',
        te: 'Prathi test ade rendu fixtures ni raasthundi. Playwright vaatini ye order lo build chesthundi, `order` undani `ordersPage` ki telusa?',
      },
      reveal: {
        en: '**B passes. A stops** with `Expected: "Meena"` and `element(s) not found` for the list item.\n\nPlaywright builds a test\'s fixtures in the order the test lists them, each one after the fixtures it asks for. In A, `ordersPage` came first, so the list was written while `orders` was still empty, and `order` was created afterwards. In B, `order` came first, so the list had Meena in it.\n\nThe same fixtures, and the same test body, but the result depends on how the parameters are ordered. Nobody expects the order to matter, which is why it hurts when it does.',
        te: '**B pass avthundi. A aagipothundi**, `Expected: "Meena"`, list item ki `element(s) not found` tho.\n\nPlaywright oka test fixtures ni test raasina order lo, prathidi daani adigina fixtures tarvatha build chesthundi. A lo `ordersPage` modata vachindi, so list raasetappudu `orders` inka khaali, `order` taruvata create ayyindi. B lo `order` modata vachindi, so list lo Meena undi.\n\nAde fixtures, ade test body, kani result parameters order meeda aadharapadi undi. Order matter avthundani evaru anukoru, anduke avvinappudu badha.',
      },
    },

    /* 3. Do: write the fixture */
    {
      kind: 'do',
      task: 'write',
      decision:
        'The prediction showed that a fixture that does not ask for `order` leaves the result to the order of the test\'s parameters. She has to write the `ordersPage` fixture so it cannot depend on that. The decision is to name `order` in the fixture\'s first brackets even though the body never uses it, because Playwright builds only what is named. The rest (build the page object, `goto()` before `use`, await) is the shape from lesson 2 and Module 9, in a new combination.',
      prompt: {
        en: 'Write the `ordersPage` fixture. The test below lists `ordersPage` first, and the new order must already be on the page when the test starts. Write just the `ordersPage:` entry.',
        te: '`ordersPage` fixture raayi. Kinda unna test `ordersPage` ni modata raasthundi, test start ayye time ki kotha order page lo already undali. `ordersPage:` entry matrame raayi.',
      },
      context: {
        lang: 'ts',
        filename: 'pom-tests/fixtures.ts',
        code: `export const test = base.extend<{ ordersPage: OrdersPage; order: Order }>({
  order: async ({ request }, use) => {
    const response = await request.post('/api/orders', { data: { customer: 'Meena', total: 500 } });
    const order: Order = await response.json();
    await use(order);
    await request.delete(\`/api/orders/\${order.id}\`);
  },

  // write the ordersPage fixture here
});

// OrdersPage has a constructor(page: Page) and an async goto()

test('the new order is in the open grid', async ({ ordersPage, order }) => {
  await expect(ordersPage.openOrders.rowFor(order.customer)).toBeVisible();
});`,
      },
      answerLang: 'ts',
      placeholder: 'ordersPage: async ({ page }, use) => {',
      check: {
        accept: [
          /^ordersPage: ?async \(\{ ?(?:page, ?order(?:: ?\w+)?|order(?:: ?\w+)?, ?page) ?\}, ?use\) ?=> ?\{(?=[\s\S]*(?:const|let) (\w+) = new OrdersPage\(page\))[\s\S]*?await \1\.goto\(\)[\s\S]*?await use\(\1\)[\s\S]*\},?$/,
        ],
        almost: [
          {
            when: /^ordersPage: ?async \(\{(?![^}]*\border\b)/,
            say: {
              en: 'Almost — nothing here asks for `order`, and Playwright builds only what is named. The page would open before the order exists. Name `order` in the first brackets, even though the body does not use it.',
              te: 'Daggaraki vachav — ikkada `order` ni evaru adagaledu, Playwright peru pettinadi matrame build chesthundi. Order create avvakamunde page open avthundi. Body vaadakapoyina, modati brackets lo `order` peru pettu.',
            },
          },
          {
            when: /^ordersPage: ?async \(\{(?![^}]*\bpage\b)/,
            say: {
              en: 'Almost — the page object is built from a `page`, so the fixture has to ask for `page` as well.',
              te: 'Daggaraki vachav — page object `page` tho build avthundi, so fixture `page` ni kuda adagali.',
            },
          },
          {
            when: /^(?![\s\S]*\bnew OrdersPage\()/,
            say: {
              en: 'Almost — the fixture has to build the page object, with `new OrdersPage(page)`, and hand that object to the test.',
              te: 'Daggaraki vachav — fixture page object ni `new OrdersPage(page)` tho build chesi, aa object ni test ki ivvali.',
            },
          },
          {
            when: /new OrdersPage\(\s*\)/,
            say: {
              en: 'Almost — `OrdersPage` is built from the `page`. Pass the `page` the fixture was given.',
              te: 'Daggaraki vachav — `OrdersPage` `page` tho build avthundi. Fixture ki vachina `page` ni pass chey.',
            },
          },
          {
            when: /^(?![\s\S]*\.goto\()/,
            say: {
              en: 'Almost — the test is meant to get a page that is already open. Call the page object\'s `goto()` before handing it over.',
              te: 'Daggaraki vachav — test ki already open ayina page dorakali. Ivvadaniki mundu page object `goto()` ni call chey.',
            },
          },
          {
            when: /await use\([\s\S]*\.goto\(/,
            say: {
              en: 'Almost — look at the order. The test runs at `use`, so a `goto()` after it runs after the test is over.',
              te: 'Daggaraki vachav — order chudu. Test `use` daggara run avthundi, so daani tarvatha `goto()` test aipoyaka run avthundi.',
            },
          },
          {
            when: /(?<!await )\b\w+\.goto\(|(?<!await )\buse\(/,
            say: {
              en: 'Almost — `goto()` and `use()` both need `await`. Without it, the next line starts before the last one has finished.',
              te: 'Daggaraki vachav — `goto()`, `use()` rendinti ki `await` kavali. Lekapothe next line mundu line aipokamunde start avthundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: ask for `page` and `order`, build `new OrdersPage(page)`, `await` its `goto()`, and only then `await use(…)` with that same object.',
          te: 'Daggaraki vachav — ee part inkosari chudu: `page`, `order` adugu, `new OrdersPage(page)` build chey, daani `goto()` ni `await` chey, appude ade object tho `await use(…)` chey.',
        },
      },
      hints: [
        {
          en: 'In the prediction, the page was written before the order existed. What makes Playwright build `order` first, whichever way the test lists its parameters?',
          te: 'Prediction lo order undakamunde page raayabadindi. Test parameters ye order lo raasina, Playwright `order` ni mundu build cheyyadaniki edi chesthundi?',
        },
        {
          en: 'A fixture\'s first brackets name the fixtures it needs, and Playwright builds those before it runs the body. Name `order` there next to `page`, even though the body never uses it. Then build the page object, call `goto()`, and hand it over.',
          te: 'Fixture modati brackets daaniki kavalsina fixtures peru cheptayi, Playwright body run cheyyadaniki mundu vaatini build chesthundi. Akkada `page` pakkana `order` peru pettu, body vaadakapoyina. Tarvatha page object build chesi, `goto()` call chesi, ivvu.',
        },
        {
          code: `ordersPage: async ({ page, order }, use) => {
  const ordersPage = new OrdersPage(page);
  await ordersPage.goto();
  await use(ordersPage);
},`,
          why: {
            en: 'Naming `order` makes Playwright create it before this fixture runs, so the list already has Meena in it when `goto()` loads it. The test can list its parameters in any order. The fixture now means: an orders page, open, with the test\'s order on it.',
            te: '`order` peru pettadam valla Playwright ee fixture run ayye mundu daanini create chesthundi, so `goto()` list load chesetappudu Meena already untundi. Test parameters ni e order lo ayina raayochu. Fixture ippudu cheppedi: orders page, open ayi, test order tho.',
          },
        },
      ],
      success: {
        en: 'The fixture asks for `order`, so the record exists before the page opens, whichever order the test lists its parameters in. Its name says what the test gets: an orders page that is open, with its order on it.',
        te: 'Fixture `order` ni adugutundi, so test parameters ye order lo raasina, page open ayye mundu record untundi. Daani peru test ki emi vasthundo cheptundi: open ayina orders page, daani order tho.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: how does a fixture that hands over a page object replace a `BaseTest`? What does the `use()` call give the data fixture? Why did test A in the prediction stop?',
        te: 'Nee maatallo cheppu: page object ni ichche fixture `BaseTest` ni ela replace chesthundi? Data fixture ki `use()` call emi istundi? Prediction lo test A enduku aagipoyindi?',
      },
      starter: {
        en: 'A BaseTest builds… a fixture instead… use() lets the data fixture… A stopped because…',
        te: 'BaseTest build chesedi… fixture badulu… use() data fixture ki… A aagipoyindi endukante…',
      },
      modelAnswer: {
        en: 'A `BaseTest` builds every page object and every record for every test, and a test can only get more of it by extending further. A fixture builds one thing, by name, and only for the tests that ask for it. A test lists the page objects and data it needs, so it composes what it uses, and no class extends another. For data, `use()` splits the fixture in two: what is above it creates the record, the test runs at `use`, and what is below it deletes the record, even when the test stopped. So the cleanup travels with the record, and no test has to remember it. In the prediction, `ordersPage` did not ask for `order`. Playwright builds fixtures in the order the test lists them, so in test A the list was written before the order existed. Naming `order` in the fixture\'s brackets makes Playwright build it first, whatever order the test uses.',
        te: '`BaseTest` prathi test ki prathi page object, prathi record build chesthundi, test ki inkonni kavalante inka extend cheyyali. Fixture oka vishayam ni peru tho, adigina tests ki matrame build chesthundi. Test tanaku kavalsina page objects, data ni raasthundi, so adi vaadedi compose chesukuntundi, e class e class ni extend cheyyadu. Data ki `use()` fixture ni rendu bhagalu chesthundi: daani paina record create avthundi, test `use` daggara run avthundi, daani kinda record delete avthundi, test aagipoyina kuda. So cleanup record tho patu vasthundi, e test daanini gurtu pettukovalsina avasaram ledu. Prediction lo `ordersPage` `order` ni adagaledu. Playwright fixtures ni test raasina order lo build chesthundi, so test A lo order undakamunde list raayabadindi. Fixture brackets lo `order` peru pettadam valla, test e order vaadina Playwright daanini mundu build chesthundi.',
      },
      keyIdeas: [
        {
          en: 'A fixture builds one thing, by name, only for the tests that ask, where a `BaseTest` builds everything for everyone',
          te: 'Fixture oka vishayam ni peru tho, adigina tests ki matrame build chesthundi, `BaseTest` andariki anni build chesthundi',
        },
        {
          en: 'Above `use()` creates the record, below it deletes the record, even when the test stops',
          te: '`use()` paina record create, kinda record delete, test aagipoyina kuda',
        },
        {
          en: 'A fixture that needs another fixture names it in its own brackets, so the result does not depend on how the test orders its parameters',
          te: 'Inko fixture kavalsina fixture daanini tana brackets lo peru pettali, so result test parameters order meeda aadharapadadu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Put the page objects behind fixtures, run tests that ask only for what they need, and then take the dependency away to see the order problem for yourself. This builds on the files from lessons 1 to 3.',
        te: 'Page objects ni fixtures venuka petti, tamaku kavalsindi matrame adige tests run chesi, tarvatha dependency teesesi order problem ni nuvve chudu. Idi lesson 1 nunchi 3 files meeda build avthundi.',
      },
      steps: [
        {
          text: {
            en: 'In `pom-tests`, make `fixtures.ts`, paste this in and save. It imports the pages from lesson 3.',
            te: '`pom-tests` lo `fixtures.ts` create chesi, idi paste chesi save chey. Idi lesson 3 pages ni import chesthundi.',
          },
          code: { lang: 'ts', filename: 'pom-tests/fixtures.ts', code: fixturesFile },
        },
        {
          text: {
            en: 'In `pom-tests`, make `fixtures.spec.ts`, paste this in and run it. The last test asks for no page at all. It asks the shop whether any order was left behind.',
            te: '`pom-tests` lo `fixtures.spec.ts` create chesi, idi paste chesi run cheyyi. Chivari test asalu page ni adagadu. Edaina order migilipoyinda ani shop ni adugutundi.',
          },
          code: { lang: 'ts', filename: 'pom-tests/fixtures.spec.ts', code: fixturesSpec },
          command: 'npx playwright test fixtures.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
        {
          text: {
            en: 'All three pass, so the order that the first test made was deleted. It looks like this.',
            te: 'Moodu pass avthayi, so modati test create chesina order delete ayyindi. Idi laage untundi.',
          },
          code: { lang: 'text', code: fixturesPassed },
        },
        {
          text: {
            en: 'In `fixtures.ts`, change `ordersPage: async ({ page, order }, use)` to `ordersPage: async ({ page }, use)`. The first test still lists `ordersPage` before `order`. Decide which tests stop, then run it.',
            te: '`fixtures.ts` lo `ordersPage: async ({ page, order }, use)` ni `ordersPage: async ({ page }, use)` ga maarchu. Modati test inka `ordersPage` ni `order` kante mundu raasthundi. Ye tests aagipothayo decide chesuko, tarvatha run cheyyi.',
          },
          command: 'npx playwright test fixtures.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
        {
          text: {
            en: 'The first test stops, because the page opened before the order existed. It looks like this.',
            te: 'Modati test aagipothundi, endukante order undakamunde page open ayyindi. Idi laage untundi.',
          },
          code: { lang: 'text', code: noDependencyResult },
        },
        {
          text: {
            en: 'Keep the dependency removed. In `fixtures.spec.ts`, change the first test to ask for `{ order, ordersPage }`, in that order. Decide, then run it. When you are done, put `order` back in the fixture.',
            te: 'Dependency ni teesesi unchu. `fixtures.spec.ts` lo modati test ni `{ order, ordersPage }` ani, aa order lo adigela maarchu. Decide chesi, run cheyyi. Ayipoyaka fixture lo `order` ni malli pettu.',
          },
          command: 'npx playwright test fixtures.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
      ],
      expect: {
        en: 'First run: `3 passed`. With the dependency removed: `2 passed` and `1 failed`, the first test, with `element(s) not found` for the Meena row. With the dependency removed and the test asking `{ order, ordersPage }`: `3 passed` again. The result changed with the order of the parameters, which is why the fixture should name `order` itself.',
        te: 'First run: `3 passed`. Dependency teesesaka: `2 passed`, `1 failed`, modati test, Meena row ki `element(s) not found` tho. Dependency teesesi, test `{ order, ordersPage }` adigithe: malli `3 passed`. Result parameters order tho maarindi, anduke fixture `order` ni tane peru pettali.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The run says `Cannot find module \'./pages\'` or `\'./components\'`',
            te: 'Run `Cannot find module \'./pages\'` leka `\'./components\'` antundi',
          },
          fix: {
            en: 'The fixtures import the pages from lesson 3, so `pages.ts` must be the second version, built from components, and `components.ts` must exist. Both come from the real task of lesson 3.',
            te: 'Fixtures lesson 3 pages ni import chesthayi, so `pages.ts` components tho build ayina rendo version avvali, `components.ts` undali. Rendu lesson 3 real task nunchi vasthayi.',
          },
        },
        {
          symptom: {
            en: 'The last test reports that the orders contain `Meena`',
            te: 'Chivari test orders lo `Meena` undani cheptundi',
          },
          fix: {
            en: 'If you ran the whole folder, a test from another file may have left a `Meena` behind. Lesson 3\'s third test makes one, and leaves it if it stops before the dialog deletes it. Run only `fixtures.spec.ts`, as the command does.',
            te: 'Motham folder run chesthe, vere file lo test `Meena` ni migilchi undochu. Lesson 3 moodo test okati create chesthundi, dialog delete cheyyakamunde aagipothe daanini vadilesthundi. Command laage `fixtures.spec.ts` matrame run cheyyi.',
          },
        },
      ],
    },
  ],
});
