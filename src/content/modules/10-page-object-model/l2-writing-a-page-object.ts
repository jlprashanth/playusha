import { defineLesson } from '../../curriculum';
import { missingReturnSpec, pagesFileV1, signInSpec } from './specs';
import { renamedResult, signInPassed } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A page object has three parts. Its locators are `readonly` fields, built in the constructor from the `page` it is given. A page object that needs its `page` again in a method keeps it with `private readonly page: Page` in the constructor\'s parentheses, a shorthand that declares the field and stores the argument. Its methods are the things a user does, and each one `await`s every step. A method that moves the user to another page returns that page\'s object, and `Promise<OrdersPage>` after the parentheses says so. The test then reads like the user\'s steps, and holds no locators at all.',
        te: 'Page object ki moodu bhagalu untayi. Daani locators `readonly` fields, constructor lo daaniki ichina `page` nunchi build avthayi. Oka page object ki tana `page` malli oka method lo kavalante, constructor brackets lo `private readonly page: Page` tho daanini pattukuntundi: adi field ni declare chesi, argument ni daanilo store chese shorthand. Daani methods user chese pandulu, prathi method prathi step ni `await` chesthundi. User ni inko page ki teesukellae method, aa page object ni return chesthundi, brackets tarvatha `Promise<OrdersPage>` adi cheptundi. Appudu test user steps laage chaduvukuntundi, asalu locators undavu.',
      },
      code: {
        lang: 'ts',
        filename: 'pom-tests/pages.ts',
        code: `export class OrdersPage {
  readonly heading: Locator;

  constructor(page: Page) {   // as in lesson 1: the page is used here and nowhere else
    this.heading = page.getByRole('heading', { name: 'Orders', exact: true });
  }
}

export class DashboardPage {
  readonly heading: Locator;
  readonly ordersLink: Locator;

  // \`private readonly page: Page\` declares a field called page and stores the argument in it.
  // DashboardPage keeps its page because openOrders() needs it again.
  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Welcome back' });
    this.ordersLink = page.getByRole('link', { name: 'Orders' });
  }

  // : Promise<OrdersPage> is the return type: an OrdersPage, once the awaits are done
  async openOrders(): Promise<OrdersPage> {
    await this.ordersLink.click();
    return new OrdersPage(this.page);   // a new page object, on the same page
  }
}`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `public OrdersPage openOrders() {
  ordersLink.click();
  return new OrdersPage(driver);
}`,
        },
        playwright: {
          lang: 'ts',
          code: `async openOrders(): Promise<OrdersPage> {   // the return type: an OrdersPage, once the awaits are done
  await this.ordersLink.click();
  return new OrdersPage(this.page);
}`,
        },
        note: {
          en: 'The shape is the one you know: act, then return the next page object. Two things change. The method is `async` and every step is awaited, and the page object holds a `Page`, not a `WebDriver`.',
          te: 'Shape nuvvu ee varaku telsinde: act chesi, next page object ni return cheyyadam. Rendu vishayalu maaruthayi. Method `async`, prathi step await avthundi, mariyu page object `WebDriver` kaadu, `Page` ni pattukuntundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'Here `openOrders` clicks the link and builds an `OrdersPage`, but it has no `return`. **What happens when the test runs?** Which line does Playwright point at, and does the click still happen?',
        te: 'Ikkada `openOrders` link click chesi `OrdersPage` build chesthundi, kani `return` ledu. **Test run ayithe emi avthundi?** Playwright ye line ni chupisthundi, click inka avthunda?',
      },
      code: { lang: 'ts', filename: 'pom-tests/missing.spec.ts', code: missingReturnSpec },
      nudge: {
        en: 'What does `await dashboard.openOrders()` hand back when the method never says `return`?',
        te: 'Method lo `return` ye lekapothe `await dashboard.openOrders()` emi istundi?',
      },
      reveal: {
        en: '**The click happens, and the test stops one line later**, at `expect(orders.heading)`, with `TypeError: Cannot read properties of undefined (reading \'heading\')`.\n\nThe browser did move to the orders page. The `OrdersPage` object was built and then thrown away, so the method returned `undefined`, and `orders` is `undefined`.\n\nThe error points at the test, not at the method that forgot. Playwright runs TypeScript without type-checking it. With `Promise<OrdersPage>` written on the method, your editor and `tsc` would have underlined the missing `return` before any run.',
        te: '**Click avthundi, test okka line taruvata aagipothundi**, `expect(orders.heading)` daggara, `TypeError: Cannot read properties of undefined (reading \'heading\')` tho.\n\nBrowser orders page ki velladu. `OrdersPage` object build ayi, padesaaru, so method `undefined` ni return chesindi, `orders` `undefined`.\n\nError test ni chupisthundi, marchipoyina method ni kaadu. Playwright TypeScript ni type-check cheyyakunda run chesthundi. Method meeda `Promise<OrdersPage>` raasi unte, run chesedaaniki mundu nee editor, `tsc` missing `return` ni underline chesevi.',
      },
    },

    /* 3. Do: write signIn */
    {
      kind: 'do',
      task: 'write',
      decision:
        'Show returned an OrdersPage from DashboardPage; this is a new method on a different class, so she cannot copy it. Three decisions are hers: the method returns the page the user lands on (a `DashboardPage`, not `this`), it builds it from `this.page` because a bare `page` does not exist inside a method, and the return goes after the click. Each slip has its own pointer.',
      prompt: {
        en: 'Write the `signIn` method for `LoginPage`. It fills both boxes, clicks Sign in, and hands the test the page the user lands on. Write just the method.',
        te: '`LoginPage` ki `signIn` method raayi. Rendu boxes fill chesi, Sign in click chesi, user ekkadiki velthado aa page ni test ki ivvali. Method matrame raayi.',
      },
      context: {
        lang: 'ts',
        filename: 'pom-tests/pages.ts',
        code: `export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  // write signIn here
}

// A correct sign-in takes the user to the dashboard.
export class DashboardPage {
  constructor(private readonly page: Page) {}
}`,
      },
      answerLang: 'ts',
      placeholder: 'async signIn(email: string, password: string): Promise<DashboardPage> {',
      check: {
        accept: [
          /^async signIn\((\w+)(?:: ?string)?, ?(\w+)(?:: ?string)?\)(?:: ?Promise<DashboardPage>)? ?\{(?![\s\S]*\bexpect\()(?=[\s\S]*await this\.email\.fill\(\1\)[\s\S]*await this\.submit\.click\(\))(?=[\s\S]*await this\.password\.fill\(\2\)[\s\S]*await this\.submit\.click\(\))[\s\S]*await this\.submit\.click\(\)[\s\S]*return new DashboardPage\(this\.page\)[\s\S]*\}$/,
        ],
        almost: [
          {
            when: /\bexpect\(/,
            say: {
              en: 'Almost — leave the `expect` out of this method. The method does what the user does, and the test checks the result. Lesson 4 shows what happens when the check lives here.',
              te: 'Daggaraki vachav — ee method lo `expect` petti. Method user chese pani chesthundi, result ni test check chesthundi. Check ikkada unte emi avthundo lesson 4 chupisthundi.',
            },
          },
          {
            when: /return new DashboardPage\(\s*\)/,
            say: {
              en: 'Almost — `DashboardPage` needs the `page` it will use. Pass the one this class holds.',
              te: 'Daggaraki vachav — `DashboardPage` ki daani `page` kavali. Ee class pattukunna daanine pass chey.',
            },
          },
          {
            when: /new DashboardPage\(page\)/,
            say: {
              en: 'Almost — look at where `page` comes from. Inside a method, the page this class holds is `this.page`. A bare `page` does not exist there.',
              te: 'Daggaraki vachav — `page` ekkadi nunchi vasthundo chudu. Method lopala, ee class pattukunna page `this.page`. Bare `page` akkada undadu.',
            },
          },
          {
            when: /return this\b(?!\.)/,
            say: {
              en: 'Almost — `this` is still the `LoginPage`. After the click, the user is on the dashboard, and the test needs the object for that page.',
              te: 'Daggaraki vachav — `this` inka `LoginPage` ne. Click tarvatha user dashboard lo untadu, test ki aa page object kavali.',
            },
          },
          {
            when: /^(?![\s\S]*\breturn\b)/,
            say: {
              en: 'Almost — the click takes the browser to the dashboard, but the test cannot get hold of it. The method has to `return` the next page object.',
              te: 'Daggaraki vachav — click browser ni dashboard ki teesukelthundi, kani test daanini pattukoleka pothundi. Method next page object ni `return` cheyyali.',
            },
          },
          {
            when: /return new[\s\S]*await this\.submit\.click/,
            say: {
              en: 'Almost — look at the order. `return` ends the method, so a click after it never runs.',
              te: 'Daggaraki vachav — order chudu. `return` method ni mugisthundi, daani tarvatha click asalu run avvadu.',
            },
          },
          {
            when: /(?<!await )this\.(?:email|password)\.fill\(|(?<!await )this\.submit\.click\(/,
            say: {
              en: 'Almost — every step needs `await`. Without it, the next line starts before the last one has finished, and the `return` can run before the click.',
              te: 'Daggaraki vachav — prathi step ki `await` kavali. Lekapothe next line mundu step aipokamunde start avthundi, click kante mundu `return` run avvachu.',
            },
          },
          {
            when: /^(?![\s\S]*this\.submit\.click)/,
            say: {
              en: 'Almost — nothing clicks Sign in yet. The class holds that button as `this.submit`.',
              te: 'Daggaraki vachav — Sign in ni inka evaru click cheyyaledu. Class aa button ni `this.submit` ga pattukuntundi.',
            },
          },
          {
            when: /^(?![\s\S]*this\.email\.fill\()|^(?![\s\S]*this\.password\.fill\()/,
            say: {
              en: 'Almost — both boxes need filling, with the values the method was given. The class holds them as `this.email` and `this.password`.',
              te: 'Daggaraki vachav — rendu boxes fill avvali, method ki ichina values tho. Class vaatini `this.email`, `this.password` ga pattukuntundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: fill `this.email` and `this.password` with the values the method received, click `this.submit`, and `return new DashboardPage(this.page)`, each step awaited.',
          te: 'Daggaraki vachav — ee part inkosari chudu: method ki vachina values tho `this.email`, `this.password` fill chesi, `this.submit` click chesi, `return new DashboardPage(this.page)`, prathi step await tho.',
        },
      },
      hints: [
        {
          en: 'A navigation method has three jobs, in order: do what the user does, wait for each step, and hand over the page object for where the user ends up. Which fields of `LoginPage` do the doing?',
          te: 'Navigation method ki moodu panulu, order lo: user chese pani cheyyadam, prathi step ki wait cheyyadam, user ekkadiki cherado aa page object ivvadam. `LoginPage` lo ye fields pani chesthayi?',
        },
        {
          en: 'Fill `email`, fill `password`, click `submit`, each with `await`. After the click the user is on the dashboard, so build a `DashboardPage` from the page this class holds.',
          te: '`email` fill, `password` fill, `submit` click, prathidaaniki `await`. Click tarvatha user dashboard lo untadu, so ee class pattukunna page tho `DashboardPage` build chey.',
        },
        {
          code: `async signIn(email: string, password: string): Promise<DashboardPage> {
  await this.email.fill(email);
  await this.password.fill(password);
  await this.submit.click();
  return new DashboardPage(this.page);
}`,
          why: {
            en: 'The three steps are the user\'s, in the user\'s order. The `return` comes last, because the user is only on the dashboard after the click. The test gets an object it can ask about the dashboard, and holds no locator at all.',
            te: 'Moodu steps user vi, user order lo. `return` chivara vasthundi, endukante click tarvatha matrame user dashboard lo untadu. Test ki dashboard gurinchi adagagala object dorukutundi, asalu locator undadu.',
          },
        },
      ],
      success: {
        en: 'After the click the user is on a different page, so the method returns a different object. The test gets the dashboard and holds no locators.',
        te: 'Click tarvatha user veru page lo untadu, so method veru object ni return chesthundi. Test ki dashboard dorukutundi, locators undavu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what does a page object hold, what does a navigation method return, and why? What did the missing `return` in the prediction cost the test?',
        te: 'Nee maatallo cheppu: page object emi pattukuntundi, navigation method emi return chesthundi, enduku? Prediction lo missing `return` test ki emi kharchu chesindi?',
      },
      starter: {
        en: 'A page object holds… a method that moves the user returns… because…',
        te: 'Page object pattukunedi… user ni teesukelle method return chesedi… endukante…',
      },
      modelAnswer: {
        en: 'A page object holds a `Page` and a set of `readonly` locators, built once in the constructor. Its methods are the user\'s actions, and each one awaits every step. A method that moves the user to a new page returns that page\'s object, so the test can carry on with it: `const dashboard = await login.signIn(…)`. The test then reads like the user\'s steps and holds no locators. In the prediction the method forgot `return`. The click worked and the browser moved, but the test got `undefined`, and it stopped one line later on a `TypeError` that pointed at the test and not at the method. Writing the return type, `Promise<OrdersPage>`, lets the editor catch it first.',
        te: 'Page object oka `Page` ni, constructor lo okkasari build chesina `readonly` locators ni pattukuntundi. Daani methods user actions, prathi method prathi step ni await chesthundi. User ni kotha page ki teesukelle method aa page object ni return chesthundi, so test daanitho munduki velthundi: `const dashboard = await login.signIn(…)`. Appudu test user steps laage chaduvukuntundi, locators undavu. Prediction lo method `return` marchipoyindi. Click pani chesindi, browser kadilindi, kani test ki `undefined` vachindi, okka line taruvata method ni kaadu, test ni chupinche `TypeError` tho aagipoyindi. Return type, `Promise<OrdersPage>`, raasthe editor mundu ne pattukuntundi.',
      },
      keyIdeas: [
        {
          en: 'Locators are `readonly` fields built in the constructor, and methods are the user\'s actions with every step awaited',
          te: 'Locators constructor lo build ayye `readonly` fields, methods user actions, prathi step await tho',
        },
        {
          en: 'A method that moves the user returns the next page object, built from `this.page`',
          te: 'User ni kadipe method next page object ni return chesthundi, `this.page` tho build chesi',
        },
        {
          en: 'A missing `return` shows up as `undefined` in the test, one line away from the cause, and a return type catches it in the editor',
          te: 'Missing `return` test lo `undefined` ga kanipisthundi, karanam nunchi okka line dooram lo, return type editor lo pattukuntundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Build three page objects and a test that uses them. Then rename a button in the shop and see how many of your files notice. This needs the shop and config from lesson 1.',
        te: 'Moodu page objects, vaatini vaade test build chey. Tarvatha shop lo oka button peru maarchi, nee files lo enni gamaninchayo chudu. Idi lesson 1 lo shop, config kavali.',
      },
      steps: [
        {
          text: {
            en: 'In `pom-tests`, make `pages.ts`, paste this in and save.',
            te: '`pom-tests` lo `pages.ts` create chesi, idi paste chesi save chey.',
          },
          code: { lang: 'ts', filename: 'pom-tests/pages.ts', code: pagesFileV1 },
        },
        {
          text: {
            en: 'In `pom-tests`, make `signin.spec.ts`, paste this in and run it. The test holds no locators.',
            te: '`pom-tests` lo `signin.spec.ts` create chesi, idi paste chesi run cheyyi. Test lo locators levu.',
          },
          code: { lang: 'ts', filename: 'pom-tests/signin.spec.ts', code: signInSpec },
          command: 'npx playwright test signin.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
        {
          text: {
            en: 'It passes. It looks like this.',
            te: 'Pass avthundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: signInPassed },
        },
        {
          text: {
            en: 'Now the shop renames its button. In `shop-server.mjs`, change `<button id="go">Sign in</button>` to `<button id="go">Log in</button>`. Before you run, decide how many of your files need a fix, and which. Then run it.',
            te: 'Ippudu shop tana button peru maarchindi. `shop-server.mjs` lo `<button id="go">Sign in</button>` ni `<button id="go">Log in</button>` ga maarchu. Run cheyyakamundu, nee files lo enni ki fix kavali, ye avi decide chesuko. Tarvatha run cheyyi.',
          },
          command: 'npx playwright test signin.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
        {
          text: {
            en: 'The test stops, and the error points into `pages.ts`. It looks like this.',
            te: 'Test aagipothundi, error `pages.ts` lo ki chupisthundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: renamedResult },
        },
        {
          text: {
            en: 'In `pages.ts`, change `name: \'Sign in\'` to `name: \'Log in\'`, and nothing else. Run again.',
            te: '`pages.ts` lo `name: \'Sign in\'` ni `name: \'Log in\'` ga maarchu, inkemi maarchaku. Malli run cheyyi.',
          },
          command: 'npx playwright test signin.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
        {
          text: {
            en: 'Now put both back, because the next lessons expect `Sign in`. In `shop-server.mjs` and in `pages.ts`, change `Log in` back to `Sign in`. Run again.',
            te: 'Ippudu rendu malli maarchu, endukante next lessons `Sign in` ne expect chesthayi. `shop-server.mjs` lo, `pages.ts` lo `Log in` ni malli `Sign in` ga maarchu. Malli run cheyyi.',
          },
          command: 'npx playwright test signin.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
      ],
      expect: {
        en: 'First run: `1 passed`. After the rename: `1 failed` with `waiting for getByRole(\'button\', { name: \'Sign in\' })`, pointing at the `click` in `LoginPage.signIn`. After the one-line change in `pages.ts`: `1 passed`. The test file did not change. After putting both back: `1 passed` again.',
        te: 'First run: `1 passed`. Rename tarvatha: `1 failed`, `waiting for getByRole(\'button\', { name: \'Sign in\' })` tho, `LoginPage.signIn` lo `click` ni chupisthundi. `pages.ts` lo oka line maarpu tarvatha: `1 passed`. Test file maaraledu. Rendu malli maarchaka: malli `1 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The run says `Cannot find module \'./pages\'`',
            te: 'Run `Cannot find module \'./pages\'` antundi',
          },
          fix: {
            en: 'Check that `pages.ts` is in the same folder as `signin.spec.ts`, which is `pom-tests`.',
            te: '`pages.ts` `signin.spec.ts` unna folder lone, ante `pom-tests` lo undo chusuko.',
          },
        },
        {
          symptom: {
            en: 'The run cannot start the shop, or says `No tests found`',
            te: 'Run shop ni start cheyyaledu, leka `No tests found` antundi',
          },
          fix: {
            en: 'The shop and the config come from lesson 1. If you skipped it, make `pom-tests/shop-server.mjs` and `playwright.pom.config.ts` from its real task first.',
            te: 'Shop, config lesson 1 nunchi. Adi skip chesthe, mundu daani real task nunchi `pom-tests/shop-server.mjs`, `playwright.pom.config.ts` create chey.',
          },
        },
      ],
    },
  ],
});
