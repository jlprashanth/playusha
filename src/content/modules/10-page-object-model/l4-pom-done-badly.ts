import { defineLesson } from '../../curriculum';
import { buriedSpec } from './specs';
import { buriedFixed, buriedResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A page object holds locators and actions. Four habits turn it into a burden. An `expect` inside an action means no test can reuse that action to check a refused login. A chain like `BasePage`, `AuthedPage`, `AdminPage` makes every change ripple into every page that extends it. Test data inside the class, such as a fixed email, ties it to one environment. And one 900-line class per route piles every grid and dialog on that route into one place.',
        te: 'Page object locators, actions pattukuntundi. Nalugu alavatlu daanini bharam chesthayi. Action lopala `expect` unte, refuse ayye login ni check cheyyadaniki e test aa action ni reuse cheyyaledu. `BasePage`, `AuthedPage`, `AdminPage` laanti chain prathi maarpu ni daanini extend chese prathi page ki vyapimpachesthundi. Class lopala test data, fixed email laaga, daanini oke environment ki kattesthundi. Mariyu prathi route ki 900-line class okati, aa route lo prathi grid, dialog ni oke chota kuppa chesthundi.',
      },
      code: {
        lang: 'ts',
        filename: 'all four, in one class',
        code: `export class UsersPage extends AdminPage {          // 2: BasePage → AuthedPage → AdminPage → here
  static readonly email = 'qa@example.com';        // 3: test data lives in the class

  async signIn(password: string) {
    await this.emailBox.fill(UsersPage.email);
    await this.passwordBox.fill(password);
    await this.submit.click();
    await expect(this.welcome).toBeVisible();      // 1: an assertion inside an action
  }

  // …and 880 more lines: the grid, the filters, the export, the dialogs   // 4: one class per route
}`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `public class UsersPage extends AdminPage {   // AdminPage extends AuthedPage extends BasePage
  public UsersPage(WebDriver driver) { super(driver); }
}`,
        },
        playwright: {
          lang: 'ts',
          code: `export class UsersPage {
  readonly nav: NavBar;
  readonly grid: DataGrid;
  readonly dialog: Modal;
  // one parent is a limit, but a page can hold any number of components
}`,
        },
        note: {
          en: 'A class can extend only one parent, in Java and in TypeScript, so inheritance shares along one line only. Fields have no such limit. A page can hold a nav bar, a grid and a dialog, and each of them can be used by other pages.',
          te: 'Class okate parent ni extend cheyyagaladu, Java lo, TypeScript lo kuda, so inheritance oke line lo share chesthundi. Fields ki aa limit ledu. Page nav bar, grid, dialog anni pattukogaladu, avi prathi daanini inka pages kuda vaadochu.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'Here `signIn` ends with an `expect` on the Welcome heading. The second test signs in with a password the shop refuses, and then expects an error message. **What does Playwright report for the second test?** Does the test\'s own last line ever run?',
        te: 'Ikkada `signIn` Welcome heading meeda `expect` tho mugusthundi. Rendo test shop refuse chese password tho sign in chesi, tarvatha error message expect chesthundi. **Rendo test ki Playwright emi report chesthundi?** Test tana chivari line eppudaina run avthunda?',
      },
      code: { lang: 'ts', filename: 'pom-tests/buried.spec.ts', code: buriedSpec },
      nudge: {
        en: 'The refused password never reaches the dashboard. Which `expect` is waiting for the dashboard heading, and which line in the file holds it?',
        te: 'Refuse ayina password dashboard ki cheradu. Dashboard heading kosam ye `expect` wait chesthundi, adi file lo ye line lo undi?',
      },
      reveal: {
        en: '**The first test passes. The second stops inside the page object**, at `await expect(this.welcome).toBeVisible()`, with `element(s) not found` for the `Welcome back` heading. The stack runs through `LoginPage.signIn`.\n\nThe test\'s own line, `expect(login.alert).toHaveText(…)`, never runs. The shop did show `Invalid email or password`, which is exactly what the test wanted, but `signIn` was already waiting for a heading that was never going to appear.\n\nThe report is about a heading nobody asked about, not about the message the test was written for.',
        te: '**Modati test pass avthundi. Rendodi page object lopala aagipothundi**, `await expect(this.welcome).toBeVisible()` daggara, `Welcome back` heading ki `element(s) not found` tho. Stack `LoginPage.signIn` gunda velthundi.\n\nTest sontha line, `expect(login.alert).toHaveText(…)`, eppudu run avvadu. Shop `Invalid email or password` chupinchindi, test kavalsindi ade, kani `signIn` appatike eppudu raani heading kosam wait chesthundi.\n\nReport evaru adagani heading gurinchi, test raasindi aa message gurinchi kaadu.',
      },
    },

    /* 3. Do: choose the change */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Four changes are offered, and three of them keep the `expect` inside the page object: a copy of the method, a boolean flag, and a try/catch. Each looks like a small, safe fix, and each is a common way a real suite goes off course. She has to see that the problem is where the assertion lives, and not how many cases `signIn` has to handle.',
      prompt: {
        en: 'Now the team wants a third test: signing in with a locked account should show `Account locked`. `signIn` currently ends with an `expect` for the dashboard. **Which change lets all three tests share `signIn`?**',
        te: 'Ippudu team ki moodo test kavali: locked account tho sign in chesthe `Account locked` chupinchali. `signIn` ippudu dashboard `expect` tho mugusthundi. **Ye maarpu moodu tests ni `signIn` share chesukune laa chesthundi?**',
      },
      context: {
        lang: 'ts',
        filename: 'pom-tests/buried.spec.ts',
        code: `async signIn(email: string, password: string) {
  await this.email.fill(email);
  await this.password.fill(password);
  await this.submit.click();
  await expect(this.welcome).toBeVisible();
}`,
      },
      options: [
        {
          label: {
            en: 'Add `signInExpectingError`, a copy of `signIn` without the `expect`.',
            te: '`signIn` copy, `expect` lekunda, `signInExpectingError` ga add chey.',
          },
          correct: false,
          feedback: {
            en: 'Almost — it works, and now every change to the sign-in steps has to be made twice. The copy exists only because the check is stuck inside the action.',
            te: 'Daggaraki vachav — pani chesthundi, kani ippudu sign-in steps lo prathi maarpu rendu saarlu cheyyali. Check action lopala undipovadam valle aa copy undi.',
          },
        },
        {
          label: {
            en: 'Add a third parameter, `shouldSucceed`, and run the `expect` only when it is true.',
            te: 'Moodo parameter `shouldSucceed` add chesi, adi true unnappude `expect` run chey.',
          },
          correct: false,
          feedback: {
            en: 'Almost — a flag moves the test\'s decision into the page object, and each new outcome, such as locked, expired or needs a code, adds another value to it. The test already knows what it expects.',
            te: 'Daggaraki vachav — flag test decision ni page object lo ki teesukelthundi, locked, expired, code kavali laanti prathi kotha outcome daanilo inko value add chesthundi. Test ki tanaku emi kavalo already telusu.',
          },
        },
        {
          label: {
            en: 'Wrap the `expect` in `try/catch`, so a refused login does not stop the test.',
            te: '`expect` ni `try/catch` lo petti, refuse ayina login test ni aapakunda chey.',
          },
          correct: false,
          feedback: {
            en: 'Almost — the `catch` also hides every real problem on that line, so a sign-in that breaks for another reason passes silently. A check that can never stop the test is not checking anything.',
            te: 'Daggaraki vachav — `catch` aa line lo prathi nijamaina problem ni kuda daachesthundi, so vere karanam tho break ayye sign-in silent ga pass avthundi. Test ni eppudu aapaleni check emi check cheyyadu.',
          },
        },
        {
          label: {
            en: 'Take the `expect` out of `signIn`. Each test makes its own check after the call.',
            te: '`signIn` nunchi `expect` teesey. Prathi test call tarvatha tana check tanu chesukuntundi.',
          },
          correct: true,
          feedback: {
            en: 'The method does what the user does and nothing more, so any test can use it. The success test checks the dashboard, the refusal test checks the alert, and the locked test checks its message.',
            te: 'Method user chese pani matrame chesthundi, so e test ayina vaadochu. Success test dashboard check chesthundi, refusal test alert, locked test tana message.',
          },
        },
      ],
      hints: [
        {
          en: 'Three tests want the same steps and three different outcomes. Which part of `signIn` is the same for all three, and which part belongs to only one?',
          te: 'Moodu tests ki ade steps, moodu veru outcomes kavali. `signIn` lo ye part moodinti ki same, ye part okadaaniki matrame?',
        },
        {
          en: 'Three of the options keep the `expect` inside the page object and work around it. One moves it to where the outcome is known.',
          te: 'Moodu options `expect` ni page object lopale unchi daani chuttu pani chesthayi. Okati daanini outcome telisina chotiki teesukelthundi.',
        },
        {
          text: {
            en: 'Take the `expect` out of `signIn`. Each test makes its own check after the call.',
            te: '`signIn` nunchi `expect` teesey. Prathi test call tarvatha tana check tanu chesukuntundi.',
          },
          why: {
            en: 'The steps are the same for every case, and the outcome differs. So the steps stay in the page object, and the outcome is checked in the test, which is the only place that knows it.',
            te: 'Steps prathi case ki same, outcome veru. So steps page object lo ne untayi, outcome ni test lo check chesthaaru, adi telisina okate chota.',
          },
        },
      ],
      success: {
        en: 'The page object does, and the test checks. A method whose whole job is to assert, such as `expectLoaded()`, is a different thing, because the test chooses to call it.',
        te: 'Page object chesthundi, test check chesthundi. Asalu pani assert cheyyadame ayina method, `expectLoaded()` laanti, veru vishayam, endukante test daanini call cheyyalo ledo nirnayistundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: name the four anti-patterns, and for each one say what you would do instead. Why is composition easier to live with than a chain of `extends`?',
        te: 'Nee maatallo cheppu: nalugu anti-patterns peru cheppu, prathidaaniki badulu emi chesthavo cheppu. `extends` chain kante composition tho undadam enduku easy?',
      },
      starter: {
        en: 'Assertions inside actions… a deep chain of extends… data in the class… one huge class…',
        te: 'Actions lopala assertions… extends deep chain… class lo data… okka pedda class…',
      },
      modelAnswer: {
        en: 'One: an `expect` inside an action. The action then cannot be reused for a login that is supposed to be refused, so I keep actions free of assertions and let each test check its own outcome. Two: a deep chain of `extends`. Every change to a parent touches every page below it, and a class has only one parent, so sharing runs along one line. I hold components as fields instead, and a page picks the ones it has. Three: test data inside the class, like a fixed email. It ties the class to one environment, so data comes in through the arguments, and the test or a fixture supplies it. Four: one 900-line class per route. I split by what the user sees, with a component for the grid, one for the dialog, and so on, and the page object just holds them. Composition is easier because a change to a component touches only the pages that hold it.',
        te: 'Okati: action lopala `expect`. Appudu aa action ni refuse avvalsina login ki reuse cheyyaleremu, so actions ni assertions lekunda unchi, prathi test tana outcome ni tanu check chesthundi. Rendu: `extends` deep chain. Parent lo prathi maarpu daani kinda unna prathi page ni muttukuntundi, class ki oke parent, so sharing oke line lo jarugutundi. Naaku badulu components ni fields laaga pattukuntanu, page tana components ni enchukuntundi. Moodu: class lopala test data, fixed email laaga. Adi class ni oke environment ki kattesthundi, so data arguments dwara vasthundi, test leka fixture istundi. Nalugu: prathi route ki 900-line class. User chusedi batti split chesthanu, grid ki component, dialog ki component, laaga, page object avi pattukuntundi. Composition easy endukante component maarpu daanini pattukunna pages ni matrame muttukuntundi.',
      },
      keyIdeas: [
        {
          en: 'Assertions belong in the test, because only the test knows the outcome it expects',
          te: 'Assertions test lo undali, endukante test ki matrame tana outcome telusu',
        },
        {
          en: 'A chain of `extends` shares along one line and spreads every change, while components held as fields can be mixed freely',
          te: '`extends` chain oke line lo share chesi prathi maarpu ni vyapimpachesthundi, fields laaga unna components ni ishtam vachinattu kalapochu',
        },
        {
          en: 'Data comes in from the test or a fixture, and a big page splits into components',
          te: 'Data test leka fixture nunchi vasthundi, pedda page components ga split avthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Run the page object with the buried `expect`, move the check out, and then audit your own files from lessons 2 and 3 for the habits above.',
        te: 'Buried `expect` unna page object ni run chesi, check ni bayataki teesi, tarvatha paina habits kosam lesson 2, 3 nunchi nee files ni audit chey.',
      },
      steps: [
        {
          text: {
            en: 'In `pom-tests`, make `buried.spec.ts`, paste this in and run it.',
            te: '`pom-tests` lo `buried.spec.ts` create chesi, idi paste chesi run cheyyi.',
          },
          code: { lang: 'ts', filename: 'pom-tests/buried.spec.ts', code: buriedSpec },
          command: 'npx playwright test buried.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
        {
          text: {
            en: 'The second test stops inside `signIn`. It looks like this.',
            te: 'Rendo test `signIn` lopala aagipothundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: buriedResult },
        },
        {
          text: {
            en: 'In `signIn`, delete the line `await expect(this.welcome).toBeVisible();`. In the first test, add that same line straight after the `signIn` call, as `await expect(login.welcome).toBeVisible();`. Before you run, decide what the second test does now. Then run it.',
            te: '`signIn` lo `await expect(this.welcome).toBeVisible();` line delete chey. Modati test lo `signIn` call taruvata, `await expect(login.welcome).toBeVisible();` ga aa line ni add chey. Run cheyyakamundu, rendo test ippudu emi chesthundo decide chesuko. Tarvatha run cheyyi.',
          },
          command: 'npx playwright test buried.spec.ts --config=playwright.pom.config.ts --reporter=list',
        },
        {
          text: {
            en: 'Both pass now. It looks like this.',
            te: 'Rendu ippudu pass avthayi. Idi laage untundi.',
          },
          code: { lang: 'text', code: buriedFixed },
        },
        {
          text: {
            en: 'Now audit the files from lessons 2 and 3. This asks for every `expect(` inside a page object or a component. Printing nothing means there is none.',
            te: 'Ippudu lesson 2, 3 files ni audit chey. Idi page object leka component lopala prathi `expect(` ni adugutundi. Emi print avvakapothe ledu ani ardham.',
          },
          command: "Select-String -Path pom-tests\\pages.ts,pom-tests\\components.ts -Pattern 'expect\\('",
        },
        {
          text: {
            en: 'Ask the same files for `extends`, and then for how long each file is.',
            te: 'Ade files ni `extends` kosam adugu, tarvatha prathi file entha pedda ado chudu.',
          },
          command:
            "Select-String -Path pom-tests\\pages.ts,pom-tests\\components.ts -Pattern 'extends'; Get-ChildItem pom-tests\\*.ts | ForEach-Object { '{0}: {1} lines' -f $_.Name, (Get-Content $_).Count }",
        },
      ],
      expect: {
        en: 'First run: `1 passed`, `1 failed`, and the stack runs through `LoginPage.signIn`. After the move: `2 passed`. The first audit prints nothing, and neither does the search for `extends`. The line counts show `pages.ts` and `components.ts` well under a hundred lines each.',
        te: 'First run: `1 passed`, `1 failed`, stack `LoginPage.signIn` gunda velthundi. Move tarvatha: `2 passed`. Modati audit emi print cheyyadu, `extends` search kuda. Line counts `pages.ts`, `components.ts` prathidi vanda lines kante chaala takkuva ani chupisthayi.',
      },
      ifStuck: [
        {
          symptom: {
            en: '`Select-String` says it cannot find `pom-tests\\pages.ts`',
            te: '`Select-String` `pom-tests\\pages.ts` dorakaledu antundi',
          },
          fix: {
            en: 'Run the command from the project folder, the one that holds `pom-tests`. If you have not made `pages.ts` and `components.ts` yet, they come from the real tasks of lessons 2 and 3.',
            te: 'Command ni `pom-tests` unna project folder lo run cheyyi. `pages.ts`, `components.ts` inka create cheyyaledu ante, avi lesson 2, 3 real tasks nunchi vasthayi.',
          },
        },
        {
          symptom: {
            en: 'The first test stops after the move, on `login.welcome`',
            te: 'Move tarvatha modati test `login.welcome` daggara aagipothundi',
          },
          fix: {
            en: 'The test needs the `expect` straight after `await login.signIn(…)`, and `welcome` is a field on `LoginPage`, so it is `login.welcome`. Check that the line sits inside the first test and not the second.',
            te: 'Test ki `await login.signIn(…)` taruvata `expect` kavali, `welcome` `LoginPage` lo field, so adi `login.welcome`. Aa line modati test lopala undo, rendodi lo kaadu ani chusuko.',
          },
        },
      ],
    },
  ],
});
