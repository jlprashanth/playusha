import { defineLesson } from '../../curriculum';
import { componentsFile, ordersSpec, pagesFileV2 } from './specs';
import { navRenamedResult, ordersPassed, wiringResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Some parts of a page repeat on many pages: the nav bar, a data grid, a confirm dialog. A component object is a page object for one of them. It takes a **root** locator and searches only inside it, so one `DataGrid` class works on any grid on any page. `DataGrid` uses its root once, to build `rows`, so it does not keep it. `Modal` needs its root again in a method, so it keeps it with a shorthand: a keyword in the constructor\'s parentheses declares the field and stores the argument. A page holds components as fields, because it has a nav bar and is not one.',
        te: 'Page lo konni bhagalu chaala pages lo repeat avthayi: nav bar, data grid, confirm dialog. Component object ante aa okkadaaniki page object. Adi oka **root** locator teesukuni, daani lopala matrame search chesthundi, so oka `DataGrid` class e page lo e grid ki ayina pani chesthundi. `DataGrid` tana root ni okkasari, `rows` build cheyyadaniki matrame vaadathundi, so daanini pattukodu. `Modal` ki root malli oka method lo kavali, so daanini oka shorthand tho pattukuntundi: constructor brackets lo oka keyword field ni declare chesi, argument ni daanilo store chesthundi. Page components ni fields laaga pattukuntundi, endukante page ki nav bar undi, adi nav bar kaadu.',
      },
      code: {
        lang: 'ts',
        filename: 'pom-tests/components.ts',
        code: `export class DataGrid {
  readonly rows: Locator;

  constructor(root: Locator) {
    this.rows = root.getByRole('row');   // searches only inside the root
  }                                      // the root is used here and nowhere else, so it is not kept
}

export class Modal {
  readonly message: Locator;

  // \`private readonly root: Locator\` does two jobs: it declares a field called root,
  // and it stores the argument in it. Modal keeps its root because confirm() needs it.
  constructor(private readonly root: Locator) {
    this.message = root.getByRole('paragraph');
  }

  async confirm(name: string) {                                // name is a parameter, and : string is its type
    await this.root.getByRole('button', { name }).click();    // { name } is short for { name: name }
  }
}`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `public class DataGrid {
  private final WebElement root;

  public DataGrid(WebElement root) { this.root = root; }

  public List<WebElement> rows() {
    return root.findElements(By.tagName("tr"));
  }
}`,
        },
        playwright: {
          lang: 'ts',
          code: `export class DataGrid {
  readonly rows: Locator;

  constructor(root: Locator) {
    this.rows = root.getByRole('row');
  }
}`,
        },
        note: {
          en: 'A Selenium root is a live `WebElement`, which goes stale if the page re-renders. A Playwright root is a locator, a recipe, so it finds its element again each time and a re-render leaves it working.',
          te: 'Selenium root oka live `WebElement`, page re-render ayithe stale avthundi. Playwright root oka locator, recipe, so prathi saari element ni malli dorikinchukuntundi, re-render tarvatha kuda pani chesthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'Two page objects use the same `NavBar`, which finds itself by `getByRole(\'navigation\', { name: \'Main\' })`. The shop renames its nav from `Main` to `Primary`. Test 1 goes to Orders through the nav, test 2 counts rows in a grid, and test 3 deletes an order. **Which tests stop, and which file does the error point to?**',
        te: 'Rendu page objects ade `NavBar` vaadathayi, adi `getByRole(\'navigation\', { name: \'Main\' })` tho tanani dorikinchukuntundi. Shop tana nav peru `Main` nunchi `Primary` ki maarchindi. Test 1 nav dwara Orders ki veltundi, test 2 oka grid lo rows count chesthundi, test 3 oka order ni delete chesthundi. **Ye tests aagipothayi, error ye file ni chupisthundi?**',
      },
      nudge: {
        en: 'Which of the three tests ever touches the nav bar? And how many places in the code name `Main`?',
        te: 'Ee moodu tests lo ye test nav bar ni muttukuntundi? Code lo `Main` ani peru ye chotla undi?',
      },
      reveal: {
        en: '**Only test 1 stops.** It reports `TimeoutError: locator.click: Timeout 3000ms exceeded`, with the call log `waiting for getByRole(\'navigation\', { name: \'Main\' }).getByRole(\'link\', { name: \'Orders\' })`.\n\nThe error points into `components.ts`, at the `click` in `NavBar.goTo`, and the stack below it shows the page object and the test that called it. Tests 2 and 3 never use the nav, so they pass.\n\nOne line in `NavBar` names `Main`, and both pages get their nav from it. Change that one word and every page works again.',
        te: '**Test 1 matrame aagipothundi.** `TimeoutError: locator.click: Timeout 3000ms exceeded` report chesthundi, call log `waiting for getByRole(\'navigation\', { name: \'Main\' }).getByRole(\'link\', { name: \'Orders\' })`.\n\nError `components.ts` lo, `NavBar.goTo` lo `click` ni chupisthundi, daani kinda stack aa page object ni, daanini call chesina test ni chupisthundi. Tests 2, 3 nav ni vaadavu, so pass avthayi.\n\n`NavBar` lo oka line `Main` ani peru petthundi, rendu pages tama nav ni daani nunchi techukuntayi. Aa okka maata maarchithe prathi page malli pani chesthundi.',
      },
    },

    /* 3. Do: fix the wiring */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'The reflex is to open `DataGrid` and look for the bug, but `DataGrid` is fine: it searches inside whatever root it is handed. The bug is in the wiring, where both grids are handed `page.getByRole(\'table\')`, a root that matches both tables. She has to read the output (5 rows, not 3), see that the page has two tables, and give each grid a root that matches one. A name is the natural choice because the tables carry names, but a position that matches the same table also passes, and the check accepts both.',
      prompt: {
        en: 'This page has an Open orders table and a Shipped orders table. The test says `openOrders.rows` should count 3 and gets 5. **Fix the constructor** so that each grid sees only its own rows.',
        te: 'Ee page lo Open orders table, Shipped orders table untayi. Test `openOrders.rows` 3 count cheyyali ani chebuthundi, 5 vasthundi. **Constructor ni fix chey**, prathi grid tana rows ni matrame chudali.',
      },
      context: { lang: 'text', code: wiringResult },
      buggy: {
        lang: 'ts',
        filename: 'pom-tests/pages.ts',
        code: `export class OrdersPage {
  readonly openOrders: DataGrid;
  readonly shippedOrders: DataGrid;

  constructor(page: Page) {
    this.openOrders = new DataGrid(page.getByRole('table'));
    this.shippedOrders = new DataGrid(page.getByRole('table'));
  }
}`,
      },
      check: {
        accept: [
          new RegExp(
            [
              '^',
              // each line is checked on its own, so the two grids can be fixed in different ways
              "(?=[\\s\\S]*this\\.openOrders = new DataGrid\\(page\\.(?:getByRole\\('table', \\{ name: (?:(?:'Open orders'|\\/[^/]*open[^/]*\\/i?)(?:, exact: true)?|'[Oo]pen(?: [Oo]rders)?') \\}\\)|getByLabel\\((?:'Open orders'(?:, \\{ exact: true \\})?|'[Oo]pen(?: [Oo]rders)?')\\)|locator\\('(?:#open|table\\[aria-label='Open orders'\\])'\\)|getByRole\\('table'\\)\\.(?:first\\(\\)|nth\\(0\\)))\\))",
              "(?=[\\s\\S]*this\\.shippedOrders = new DataGrid\\(page\\.(?:getByRole\\('table', \\{ name: (?:(?:'Shipped orders'|\\/[^/]*shipped[^/]*\\/i?)(?:, exact: true)?|'[Ss]hipped(?: [Oo]rders)?') \\}\\)|getByLabel\\((?:'Shipped orders'(?:, \\{ exact: true \\})?|'[Ss]hipped(?: [Oo]rders)?')\\)|locator\\('(?:#shipped|table\\[aria-label='Shipped orders'\\])'\\)|getByRole\\('table'\\)\\.(?:last\\(\\)|nth\\(1\\)))\\))",
              "(?![\\s\\S]*getByRole\\('table'\\)(?!\\.(?:first|last|nth)))",
              '[\\s\\S]*$',
            ].join(''),
          ),
        ],
        almost: [
          {
            when: /openOrders = new DataGrid\(page\.getByRole\('table'\)\)[\s\S]*shippedOrders = new DataGrid\(page\.getByRole\('table'\)\)|shippedOrders = new DataGrid\(page\.getByRole\('table'\)\)[\s\S]*openOrders = new DataGrid\(page\.getByRole\('table'\)\)/,
            say: {
              en: 'Almost — both grids still start from every table on the page. A root has to match one table. Look at what the page calls its two tables.',
              te: 'Daggaraki vachav — rendu grids inka page lo unna anni tables nunchi start avthunnayi. Root oka table ke match avvali. Page tana rendu tables ni emani pilustundo chudu.',
            },
          },
          {
            when: /getByRole\('table'\)(?!\.(?:first|last|nth))/,
            say: {
              en: 'Almost — one grid has its own root now, and the other still points at every table on the page. Give the second one a root that matches only its table.',
              te: 'Daggaraki vachav — oka grid ki ippudu sontha root undi, inkokati inka page lo anni tables ni chupisthundi. Rendodaaniki kuda tana table ke match ayye root ivvu.',
            },
          },
          {
            when: /openOrders = new DataGrid\(page\.getByRole\('table'\)\.(?:last|nth\(1\))|shippedOrders = new DataGrid\(page\.getByRole\('table'\)\.(?:first|nth\(0\))/,
            say: {
              en: 'Almost — look at which table each grid is given. Open orders is the first table on the page, and Shipped orders is the second.',
              te: 'Daggaraki vachav — prathi grid ki ye table istunnavo chudu. Open orders page lo modati table, Shipped orders rendodi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: `openOrders` needs a root that matches only the Open orders table, and `shippedOrders` one that matches only the Shipped orders table. The tables have names you can use.',
          te: 'Daggaraki vachav — ee part inkosari chudu: `openOrders` ki Open orders table ke match ayye root, `shippedOrders` ki Shipped orders table ke match ayye root kavali. Tables ki peru unnayi, vaatini vaadochu.',
        },
      },
      hints: [
        {
          en: 'Count the tables on the page, then count the rows in the output. Which locator is each grid built on, and how many elements does it match?',
          te: 'Page lo tables count chey, tarvatha output lo rows count chey. Prathi grid ye locator meeda build ayyindi, adi enni elements ki match avthundi?',
        },
        {
          en: '`page.getByRole(\'table\')` matches both tables, so each grid\'s `rows` reaches into both. `DataGrid` is doing its job. The two tables have accessible names, `Open orders` and `Shipped orders`, so name them in the `getByRole`.',
          te: '`page.getByRole(\'table\')` rendu tables ki match avthundi, so prathi grid `rows` rendinti lo ki velthundi. `DataGrid` tana pani chesthundi. Rendu tables ki accessible names unnayi, `Open orders`, `Shipped orders`, so `getByRole` lo vaati peru pettu.',
        },
        {
          code: `export class OrdersPage {
  readonly openOrders: DataGrid;
  readonly shippedOrders: DataGrid;

  constructor(page: Page) {
    this.openOrders = new DataGrid(page.getByRole('table', { name: 'Open orders' }));
    this.shippedOrders = new DataGrid(page.getByRole('table', { name: 'Shipped orders' }));
  }
}`,
          why: {
            en: 'A component only sees what its root contains. The bug was never in `DataGrid`: it was in the root each grid was given. With one named table per grid, `rows` counts 3 and 2.',
            te: 'Component tana root lo unnadi matrame chusthundi. Bug eppudu `DataGrid` lo ledu: prathi grid ki ichina root lo undi. Prathi grid ki oka named table tho, `rows` 3, 2 count chesthundi.',
          },
        },
      ],
      success: {
        en: 'Each grid now has a root that matches one table. A name says which table is meant. A position like `.first()` would also work, until the tables change order.',
        te: 'Prathi grid ki ippudu oka table ke match ayye root undi. Peru ye table ante cheptundi. `.first()` laanti position kuda pani chesthundi, tables order maare varaku.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what is a component object, and why does a `DataGrid` take a root locator while a `NavBar` finds itself? Why does a page object hold a nav bar as a field instead of extending something?',
        te: 'Nee maatallo cheppu: component object ante enti, `DataGrid` root locator enduku teesukuntundi, `NavBar` tanani tane enduku dorikinchukuntundi? Page object nav bar ni field laaga enduku pattukuntundi, edaina extend cheyyakunda?',
      },
      starter: {
        en: 'A component object is… a grid takes a root because… a nav bar can find itself because…',
        te: 'Component object ante… grid root teesukuntundi endukante… nav bar tanani dorikinchukuntundi endukante…',
      },
      modelAnswer: {
        en: 'A component object is a page object for a part of the page that shows up in many places, such as a nav bar, a grid or a dialog. It takes a root locator and searches only inside it, so one class serves every instance. A page can hold several grids, so the page object says which one each grid is. Each page has one nav bar, so `NavBar` can find itself and the page just says `new NavBar(page)`. Whoever knows where the component is should say so. A page object holds components as fields because a page has a nav bar and a grid, and is not one. That is composition, and a page can hold any number of them. In the exercise, the bug was in the wiring: both grids got a root that matched both tables, so each counted five rows. The class itself was fine.',
        te: 'Component object ante page lo chaala chotla kanipinche bhagam, nav bar, grid, dialog laaga, daaniki page object. Adi root locator teesukuni daani lopala matrame search chesthundi, so oka class prathi instance ki pani chesthundi. Page lo konni grids undochu, so page object prathi grid edo cheptundi. Prathi page ki oke nav bar, so `NavBar` tanani tane dorikinchukogaladu, page `new NavBar(page)` ante chaalu. Component ekkada undo evariki telusu, vaare cheppali. Page object components ni fields laaga pattukuntundi, endukante page ki nav bar, grid untayi, adi avi kaadu. Adi composition, page enni ayina pattukogaladu. Exercise lo bug wiring lo undi: rendu grids ki rendu tables ki match ayye root vachindi, so prathidi five rows count chesindi. Class lo emi problem ledu.',
      },
      keyIdeas: [
        {
          en: 'A component takes a root and searches only inside it, so one class serves every instance on any page',
          te: 'Component root teesukuni daani lopala matrame search chesthundi, so oka class e page lo e instance ki ayina pani chesthundi',
        },
        {
          en: 'Whoever knows where the component is names the root: a page with several grids says which is which, and a nav bar that appears once can find itself',
          te: 'Component ekkada undo evariki telusu vaare root peru cheppali: konni grids unna page ye grid edo cheptundi, okkasari matrame vache nav bar tanani tane dorikinchukogaladu',
        },
        {
          en: 'A page has components as fields (composition), and does not extend them',
          te: 'Page ki components fields laaga untayi (composition), vaatini extend cheyyadu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Add the components, rebuild the pages from them, and test with a grid, a dialog and a nav bar. Then rename the nav in the shop and count how many of your files you have to touch.',
        te: 'Components add chesi, vaatitho pages ni malli build chesi, grid, dialog, nav bar tho test chey. Tarvatha shop lo nav peru maarchi, nee files lo enni muttukovali lekkapettu.',
      },
      steps: [
        {
          text: {
            en: 'In `pom-tests`, make `components.ts`, paste this in and save. It adds three things to the two classes above. `DataGrid` here keeps its root as `readonly root`, a public field, so a page object can read it, while `Modal` keeps it `private`, so only the class can. `rowFor(text: string): Locator` names its return type after the parentheses. `NavBar` takes the `page` and finds its own root.',
            te: '`pom-tests` lo `components.ts` create chesi, idi paste chesi save chey. Paina unna rendu classes ki idi moodu vishayalu add chesthundi. Ikkada `DataGrid` tana root ni `readonly root` ga, public field laaga pattukuntundi, so page object daanini chadavagaladu; `Modal` daanini `private` ga pattukuntundi, so aa class matrame vaadagaladu. `rowFor(text: string): Locator` return type ni brackets tarvatha cheptundi. `NavBar` `page` ni teesukuni, tana root ni tane dorikinchukuntundi.',
          },
          code: { lang: 'ts', filename: 'pom-tests/components.ts', code: componentsFile },
        },
        {
          text: {
            en: 'Replace the whole of `pages.ts` with this. The classes are the same ones as before, now built from the components.',
            te: '`pages.ts` motham idi tho replace chey. Classes mundu unnave, ippudu components tho build ayyayi.',
          },
          code: { lang: 'ts', filename: 'pom-tests/pages.ts', code: pagesFileV2 },
        },
        {
          text: {
            en: 'In `pom-tests`, make `orders.spec.ts`, paste this in and run it. The third test makes its own order through the API and deletes it again through the dialog.',
            te: '`pom-tests` lo `orders.spec.ts` create chesi, idi paste chesi run cheyyi. Moodo test API dwara tana sontha order create chesi, dialog dwara malli delete chesthundi.',
          },
          code: { lang: 'ts', filename: 'pom-tests/orders.spec.ts', code: ordersSpec },
          command: 'npx playwright test orders.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
        {
          text: {
            en: 'All three pass. It looks like this.',
            te: 'Moodu pass avthayi. Idi laage untundi.',
          },
          code: { lang: 'text', code: ordersPassed },
        },
        {
          text: {
            en: 'Now rename the nav. In `shop-server.mjs`, change `aria-label="Main"` to `aria-label="Primary"`. Before you run, decide which tests stop, and how many of your own files need a fix. Then run it.',
            te: 'Ippudu nav peru maarchu. `shop-server.mjs` lo `aria-label="Main"` ni `aria-label="Primary"` ga maarchu. Run cheyyakamundu, ye tests aagipothayo, nee files lo enniti ki fix kavalo decide chesuko. Tarvatha run cheyyi.',
          },
          command: 'npx playwright test orders.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
        {
          text: {
            en: 'One test stops, and the error points at `NavBar.goTo`. It looks like this.',
            te: 'Oka test aagipothundi, error `NavBar.goTo` ni chupisthundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: navRenamedResult },
        },
        {
          text: {
            en: 'In `components.ts`, change `name: \'Main\'` to `name: \'Primary\'`, and nothing else. Run again.',
            te: '`components.ts` lo `name: \'Main\'` ni `name: \'Primary\'` ga maarchu, inkemi maarchaku. Malli run cheyyi.',
          },
          command: 'npx playwright test orders.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
      ],
      expect: {
        en: 'First run: `3 passed`. After the nav rename: `2 passed` and `1 failed`, the nav test, with `waiting for getByRole(\'navigation\', { name: \'Main\' })…` and a stack through `NavBar.goTo`. After the one-word change in `components.ts`: `3 passed`. Two page objects use the nav bar, and one word fixes both.',
        te: 'First run: `3 passed`. Nav rename tarvatha: `2 passed`, `1 failed`, nav test, `waiting for getByRole(\'navigation\', { name: \'Main\' })…`, `NavBar.goTo` gunda stack tho. `components.ts` lo oka maata maarpu tarvatha: `3 passed`. Rendu page objects nav bar vaadathayi, oka maata rendinti ni sarichesthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The grid test reports `Expected: 3` and `Received: 1`',
            te: 'Grid test `Expected: 3`, `Received: 1` antundi',
          },
          fix: {
            en: 'The orders table is filled by the page after it loads, and the count only reaches 3 once that happens. If it stays at 1, check that `shop-server.mjs` is the one from lesson 1 and is unchanged.',
            te: 'Orders table page load ayyaka fill avthundi, count 3 ki aa tarvatha matrame cheruthundi. 1 lone unte, `shop-server.mjs` lesson 1 daani laage maarakunda undo chusuko.',
          },
        },
        {
          symptom: {
            en: 'The run says `Cannot find module \'./components\'`',
            te: 'Run `Cannot find module \'./components\'` antundi',
          },
          fix: {
            en: 'Check that `components.ts` is in `pom-tests`, next to `pages.ts`.',
            te: '`components.ts` `pom-tests` lo, `pages.ts` pakkana undo chusuko.',
          },
        },
      ],
    },
  ],
});
