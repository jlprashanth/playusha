import { defineLesson } from '../../curriculum';
import { lazySpec, pomConfig, shopServer } from './specs';
import { lazyResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Without page objects, every test repeats its own locators. When the Sign in button is renamed, you edit every test that clicks it. A page object keeps each locator in one class, so one edit fixes them all. In Selenium, building locators early was a trap, because `findElement` searches at once. `PageFactory` fixed that with proxies that search later. A Playwright locator is already lazy, so the constructor can build all of them with no proxy.',
        te: 'Page objects lekapothe, prathi test tana sontha locators ni repeat chesthundi. Sign in button peru maarithe, daanini click chese prathi test ni edit cheyyali. Page object prathi locator ni oka class lo petthundi, so oka edit anni sarichesthundi. Selenium lo locators ni mundu build cheyyadam oka trap, endukante `findElement` ventane search chesthundi. `PageFactory` daanini proxies tho solve chesindi, avi later search chesthayi. Playwright locator already lazy, so constructor anni locators ni proxy lekunda build cheyyochu.',
      },
      code: {
        lang: 'ts',
        filename: 'the same two lines, copied into every test',
        code: `// tests/checkout.spec.ts
await page.getByLabel('Email').fill('qa@example.com');
await page.getByRole('button', { name: 'Sign in' }).click();

// tests/orders.spec.ts
await page.getByLabel('Email').fill('qa@example.com');
await page.getByRole('button', { name: 'Sign in' }).click();

// tests/profile.spec.ts … and thirty more`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `public class LoginPage {
  @FindBy(id = "email")  private WebElement email;
  @FindBy(id = "submit") private WebElement submit;

  public LoginPage(WebDriver driver) {
    PageFactory.initElements(driver, this); // fields become proxies
  }
}`,
        },
        playwright: {
          lang: 'ts',
          code: `export class LoginPage {
  readonly email: Locator;
  readonly submit: Locator;

  constructor(page: Page) {
    this.email = page.getByLabel('Email');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }
}`,
        },
        note: {
          en: 'Both give you the locators as fields that search only when used. In Selenium a library has to fake that with proxies and annotations. In Playwright a locator is that already, so plain fields are enough.',
          te: 'Rendu chotla locators fields laaga untayi, vaadinappude search chesthayi. Selenium lo oka library proxies, annotations tho adi fake cheyyali. Playwright lo locator ade, so simple fields chaalu.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'This test builds two locators while the page is still blank. One is for a heading that exists after `goto`. The other is for a button that exists on no page at all. **Which lines print, and where does the test stop?** Does anything throw while the locators are built?',
        te: 'Ee test page inka blank ga unnappude rendu locators build chesthundi. Okati `goto` tarvatha untey heading kosam. Inkokati asalu e page lo lenti button kosam. **Ye lines print avthayi, test ekkada aagipothundi?** Locators build ayye time lo emaina throw avthunda?',
      },
      code: { lang: 'ts', filename: 'pom-tests/lazy.spec.ts', code: lazySpec },
      nudge: {
        en: 'What does `getByRole` give back: the element, or something that can find it later?',
        te: '`getByRole` emi istundi: element ni, leka daanini later dorikinchukune daanini?',
      },
      reveal: {
        en: '**Both lines print:** `both locators built` and `heading found`. Nothing throws while the locators are built, even on a blank page, and even for a button that exists nowhere.\n\nThe test stops at `exportButton.click()` with `TimeoutError: locator.click: Timeout 3000ms exceeded`, and the call log says `waiting for getByRole(\'button\', { name: \'Export\' })`. That 3 seconds is the `actionTimeout` this lesson\'s config sets.\n\nA locator stores a recipe. The page is searched when an action or an assertion uses it, and again on every use. So the heading locator, built before the page existed, worked after `goto`.',
        te: '**Rendu lines print avthayi:** `both locators built`, `heading found`. Locators build ayye time lo emi throw avvadu, blank page lo kuda, asalu ekkada lenti button ki kuda.\n\nTest `exportButton.click()` daggara `TimeoutError: locator.click: Timeout 3000ms exceeded` tho aagipothundi, call log lo `waiting for getByRole(\'button\', { name: \'Export\' })` untundi. Aa 3 seconds ee lesson config lo petti `actionTimeout`.\n\nLocator oka recipe ni store chesthundi. Action leka assertion vaadinappude page search avthundi, prathi saari malli. So page leni appudu build chesina heading locator, `goto` tarvatha pani chesindi.',
      },
    },

    /* 3. Do: answer a teammate's TODO */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'The Predict showed that building a locator does not search. She has to apply that to a teammate\'s worry from a Selenium habit: "the constructor runs before goto". Three replies sound plausible and each one rests on a false belief: that building searches, that a constructor can wait, or that it waits on its own. Only the reply that says "stored recipe, searched on use" is true.',
      prompt: {
        en: 'A teammate ported this page object from Selenium and left a TODO. The test builds `OrdersPage` **before** `goto()`. **Which reply to the TODO is accurate?**',
        te: 'Oka teammate ee page object ni Selenium nunchi port chesi TODO pettaadu. Test `OrdersPage` ni `goto()` **mundu** build chesthundi. **TODO ki ye reply sarainadi?**',
      },
      context: {
        lang: 'ts',
        filename: 'pom-tests/pages.ts',
        code: `export class OrdersPage {
  readonly heading: Locator;
  readonly exportButton: Locator;

  // TODO: move these into the methods? The constructor runs before goto().
  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Orders', exact: true });
    this.exportButton = page.getByRole('button', { name: 'Export' });
  }

  async goto() {
    await this.page.goto('/orders');
  }
}

// in the test
const orders = new OrdersPage(page);
await orders.goto();`,
      },
      options: [
        {
          label: {
            en: 'Move them into each method. The constructor runs before `goto()`, so the elements would not exist yet.',
            te: 'Prathi method lo petti. Constructor `goto()` mundu run avthundi, so elements inka undavu.',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the reason. Building a locator does not look for the element, so it does not matter that the page is blank. Nothing is searched until an action or an assertion uses the locator, and by then `goto()` has run.',
            te: 'Daggaraki vachav — reason chudu. Locator build cheyyadam element ni vethakadu, so page blank ga undadam pattinchukoledu. Action leka assertion locator ni vaadevaraku emi search avvadu, appatiki `goto()` run ayyindi.',
          },
        },
        {
          label: {
            en: 'Leave them. A locator stores how to find the element, and nothing is searched until `click`, `fill` or an `expect` uses it. By then `goto()` has run.',
            te: 'Alage vadilei. Locator element ni ela dorikinchukovalo store chesthundi, `click`, `fill`, `expect` vaadevaraku emi search avvadu. Appatiki `goto()` run ayyindi.',
          },
          correct: true,
          feedback: {
            en: 'A locator is a recipe, and the page is searched when something uses it. That is why one class can build every locator in its constructor, before the page is open.',
            te: 'Locator oka recipe, edaina vaadinappude page search avthundi. Anduke oka class anni locators ni constructor lo, page open avvakamundu build cheyyagaladu.',
          },
        },
        {
          label: {
            en: 'Leave them, but add `await this.heading.waitFor()` in the constructor so each one waits for its element.',
            te: 'Alage vadilei, kani prathi daaniki element kosam wait cheyyadaniki constructor lo `await this.heading.waitFor()` add chey.',
          },
          correct: false,
          feedback: {
            en: 'Almost — a constructor cannot `await`, and a wait there would run before `goto()`, so it would wait on a page that is not open. Actions already wait for their element when they run.',
            te: 'Daggaraki vachav — constructor `await` cheyyalevu, akkada wait `goto()` mundu run avthundi, so open kani page meeda wait chesthundi. Actions run ayye time lo vaati element kosam already wait chesthayi.',
          },
        },
        {
          label: {
            en: 'Leave them. The constructor waits for the page to load before it builds the locators.',
            te: 'Alage vadilei. Constructor page load ayye varaku wait chesi tarvatha locators build chesthundi.',
          },
          correct: false,
          feedback: {
            en: 'Almost — a constructor does not wait for anything. It does not have to, because building a locator is instant: it only stores the recipe.',
            te: 'Daggaraki vachav — constructor edi kosam wait cheyyadu. Cheyyalsina avasaram ledu, endukante locator build cheyyadam instant: recipe ni matrame store chesthundi.',
          },
        },
      ],
      hints: [
        {
          en: 'Look at what the constructor does with `page.getByRole(...)`. Is it searching the page at that moment, or storing something?',
          te: 'Constructor `page.getByRole(...)` tho emi chesthundo chudu. Aa moment lo page ni search chesthunda, leka edo store chesthunda?',
        },
        {
          en: 'A locator holds a recipe. The search starts when `click`, `fill` or an `expect` uses it. Ask which reply agrees with that, and which ones believe a search happens earlier.',
          te: 'Locator oka recipe ni pattukuntundi. `click`, `fill`, `expect` vaadinappudu search start avthundi. Ye reply daanitho okate, ye replies search mundu jarugutundani nammutunnayo chudu.',
        },
        {
          text: {
            en: 'Leave them. A locator stores how to find the element, and nothing is searched until `click`, `fill` or an `expect` uses it. By then `goto()` has run.',
            te: 'Alage vadilei. Locator element ni ela dorikinchukovalo store chesthundi, `click`, `fill`, `expect` vaadevaraku emi search avvadu. Appatiki `goto()` run ayyindi.',
          },
          why: {
            en: 'Three replies assume the page is searched when the locator is built, or that a constructor can wait. Neither is true. Building is instant, and the search happens at the point of use.',
            te: 'Moodu replies locator build ayyetappudu page search avthundani, leka constructor wait cheyyagalado anukuntunnayi. Rendu nijam kaadu. Build instant, search vaadina chotane jarugutundi.',
          },
        },
      ],
      success: {
        en: 'A locator is a recipe, so it is safe to build before the page exists. The search happens each time an action or an assertion uses it.',
        te: 'Locator oka recipe, so page leka mundu build cheyyadam safe. Action leka assertion vaadina prathi saari search jarugutundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why did Selenium page objects need `PageFactory`, and why does a Playwright page object not? What does a locator hold at the moment it is built?',
        te: 'Nee maatallo cheppu: Selenium page objects ki `PageFactory` enduku kavali, Playwright page object ki enduku avasaram ledu? Locator build ayye moment lo adi emi pattukuntundi?',
      },
      starter: {
        en: 'findElement searches at once, so… but a locator only holds…',
        te: 'findElement ventane search chesthundi, so… kani locator pattukunedi…',
      },
      modelAnswer: {
        en: 'In Selenium, `findElement` searches the page the moment it is called. A page object that built its fields in the constructor would search for elements on a page that might not be open yet. `PageFactory` gets around that: it puts a proxy in each field, and the proxy does the real search later, when the field is used. A Playwright locator is already that. When it is built, it holds only a recipe: a role and a name, or a label. The page is searched when an action or an assertion uses it, and again each time. So the constructor can build every locator with plain fields, before `goto`, and nothing is searched until a method uses one. The reason for page objects is the same in both: each locator is written in one class, so a renamed button is one edit and not forty.',
        te: 'Selenium lo `findElement` call chesina moment lone page ni search chesthundi. Constructor lo fields build chese page object, inka open kani page lo elements kosam vethukutundi. `PageFactory` daanini daatistundi: prathi field lo oka proxy petthundi, aa proxy field vaadinappudu, later asalu search chesthundi. Playwright locator already ade. Build ayinappudu adi recipe ni matrame pattukuntundi: role, name, leka label. Action leka assertion vaadinappude page search avthundi, prathi saari malli. So constructor anni locators ni simple fields tho, `goto` mundu build cheyyagaladu, oka method vaadevaraku emi search avvadu. Page objects ki karanam rendu chotla ade: prathi locator oka class lo undi, so button peru maarithe forty edits kaadu, okate edit.',
      },
      keyIdeas: [
        {
          en: '`findElement` searches at once, so Selenium needed proxies to delay the search',
          te: '`findElement` ventane search chesthundi, so search ni aalasyam cheyyadaniki Selenium ki proxies kavali',
        },
        {
          en: 'A Playwright locator holds only a recipe, and the page is searched each time an action or assertion uses it',
          te: 'Playwright locator recipe ni matrame pattukuntundi, action leka assertion vaadina prathi saari page search avthundi',
        },
        {
          en: 'The point of a page object is the same in both tools: each locator lives in one place',
          te: 'Page object udeshyam rendu tools lo ade: prathi locator oka chota untundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Set up the little shop that the rest of this module uses, then watch a locator that is built early and found late. You make three files here and keep all of them.',
        te: 'Ee module antha vaade chinna shop ni set up chesi, mundu build chesi taruvata dorike locator ni chudu. Ikkada moodu files create chesi, anni alage unchuko.',
      },
      steps: [
        {
          text: {
            en: 'In your Playwright project, make a folder `pom-tests`. In it, make `shop-server.mjs`, paste this in and save. It is a small made-up shop that keeps its orders in memory.',
            te: 'Nee Playwright project lo `pom-tests` folder create chey. Daanilo `shop-server.mjs` create chesi idi paste chesi save chey. Idi orders ni memory lo unchukune chinna kalpita shop.',
          },
          code: { lang: 'ts', filename: 'pom-tests/shop-server.mjs', code: shopServer },
        },
        {
          text: {
            en: 'In the project folder, next to `playwright.config.ts`, make `playwright.pom.config.ts` and paste this in. It starts the shop before the tests.',
            te: 'Project folder lo, `playwright.config.ts` pakkana, `playwright.pom.config.ts` create chesi idi paste chey. Tests mundu idi shop ni start chesthundi.',
          },
          code: { lang: 'ts', filename: 'playwright.pom.config.ts', code: pomConfig },
        },
        {
          text: {
            en: 'In `pom-tests`, make `lazy.spec.ts`, paste this in and run it.',
            te: '`pom-tests` lo `lazy.spec.ts` create chesi, idi paste chesi run cheyyi.',
          },
          code: { lang: 'ts', filename: 'pom-tests/lazy.spec.ts', code: lazySpec },
          command: 'npx playwright test --config=playwright.pom.config.ts --reporter=list',
        },
        {
          text: {
            en: 'Both lines print, and the test stops on the button that is not there. It looks like this.',
            te: 'Rendu lines print avthayi, ledu ani button daggara test aagipothundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: lazyResult },
        },
        {
          text: {
            en: 'In `lazy.spec.ts`, cut the line `const exportButton = …` and paste it just after `await page.goto(\'/orders\');`. Before you run, decide whether the result changes. Then run it again.',
            te: '`lazy.spec.ts` lo `const exportButton = …` line ni cut chesi `await page.goto(\'/orders\');` taruvata paste chey. Run cheyyakamundu, result maaruthundo decide chesuko. Tarvatha malli run cheyyi.',
          },
          command: 'npx playwright test --config=playwright.pom.config.ts --reporter=list',
        },
      ],
      expect: {
        en: 'Both runs print `both locators built` and `heading found`, then stop on `exportButton.click()` with `Timeout 3000ms exceeded`. Where the locator is built makes no difference. The page is searched at `click`.',
        te: 'Rendu runs `both locators built`, `heading found` print chesi, `exportButton.click()` daggara `Timeout 3000ms exceeded` tho aagipothayi. Locator ekkada build chesina pharkam ledu. `click` daggara page search avthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The run says `http://localhost:4300/login is already used`',
            te: 'Run `http://localhost:4300/login is already used` antundi',
          },
          fix: {
            en: 'Something is already answering on port 4300, such as a shop left running from an earlier try. Stop it with Ctrl+C in its terminal, or close that terminal, and run again.',
            te: 'Port 4300 meeda edo already answer chesthundi, mundu try lo run lo vadilesina shop laantidi. Aa terminal lo Ctrl+C tho aapu, leka aa terminal close chesi, malli run cheyyi.',
          },
        },
        {
          symptom: {
            en: 'The run says `No tests found`',
            te: 'Run `No tests found` antundi',
          },
          fix: {
            en: 'Check that `lazy.spec.ts` is inside `pom-tests`, and that the config says `testDir: \'./pom-tests\'`. The config only looks in that folder.',
            te: '`lazy.spec.ts` `pom-tests` lopala undo, config lo `testDir: \'./pom-tests\'` undo chusuko. Config aa folder lo matrame chusthundi.',
          },
        },
      ],
    },
  ],
});
