import { defineLesson } from '../../curriculum';
import {
  authConfigFile,
  authConfigNoDependency,
  authSetupFile,
  authSetupTooEarly,
  dashboardFile,
  fakeAppFile,
} from './specs';
import { authNoDependency, authPassed, authTooEarly } from './real-output';

/** The rest of one statement: characters on its line, and lines a formatter wraps it onto (not a new statement). */
const STATEMENT = String.raw`(?:[^\n]|\n(?!await\b|const\b|let\b|\}))*`;

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Signing in through the page before every test is slow, and it repeats work. A **setup project** signs in once and saves the browser\'s cookies and local storage to a file, with `storageState({ path })`. Other projects list it in `dependencies` and load that file. Every test then starts signed in, in a fresh context. The file holds live session tokens. Add it to `.gitignore`, because anyone who can read it can act as that user.',
        te: 'Prathi test mundu page dwara sign in avvadam slow, pani repeat avthundi. **Setup project** okkasari sign in chesi, browser cookies mariyu local storage ni `storageState({ path })` tho oka file lo save chesthundi. Migilina projects daanini `dependencies` lo petti aa file ni load chesukuntayi. Appudu prathi test sign in ayye start avthundi, kotha context lo. Aa file lo live session tokens untayi. Daanini `.gitignore` lo pettu, endukante aa file chadivina evaraina aa user laaga act cheyyagalaru.',
      },
      code: {
        lang: 'ts',
        code: `// playwright.config.ts
projects: [
  { name: 'setup', testMatch: /.*\\.setup\\.ts/ },
  {
    name: 'chromium',
    use: { storageState: 'playwright/.auth/user.json' },
    dependencies: ['setup'],   // run setup first
  },
],

// auth.setup.ts, after signing in:
await page.context().storageState({ path: 'playwright/.auth/user.json' });`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `@BeforeClass
public void signIn() {
  driver.get(baseUrl + "/sign-in");
  // fill the form, click, wait for the page...
  // this driver is now signed in, and only this driver
}`,
        },
        playwright: {
          lang: 'ts',
          code: `setup('sign in', async ({ page }) => {
  // fill the form, click, wait for the page...
  await page.context().storageState({ path: authFile });
});`,
        },
        note: {
          en: 'A Selenium driver keeps its login for its own life, so each new driver signs in again. A saved storage state lets every new browser context start with that login.',
          te: 'Selenium driver tana login ni tana life antha unchukuntundi, so prathi kotha driver malli sign in avvali. Save chesina storage state prathi kotha browser context ni aa login tho start cheyyisthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'You clone the repo and run `--project=chromium` from this config. No `user.json` exists yet, and the `chromium` project has no `dependencies`. **Does the setup test run? What does the dashboard test do, and what does the message say?**',
        te: 'Nuvvu repo clone chesi ee config nunchi `--project=chromium` run chesthav. Inka `user.json` ledu, `chromium` project ki `dependencies` ledu. **Setup test run avthundaa? Dashboard test emi chesthundi, message emi antundi?**',
      },
      code: { lang: 'ts', filename: 'playwright.auth.config.ts', code: authConfigNoDependency },
      nudge: {
        en: 'What makes the setup project run when you ask for only `chromium`? And what does the project do with `storageState` before the first line of a test?',
        te: '`chromium` matrame adigite setup project ni emi run chesthundi? Test first line mundu project `storageState` tho emi chesthundi?',
      },
      reveal: {
        en: '**Setup does not run, and the test stops before it opens a page.**\n\nNothing names the setup project, so `--project=chromium` runs `chromium` alone. The context is made from `playwright/.auth/user.json` before the test starts, and the file is not there. The message is `Error reading storage state from playwright/.auth/user.json:` followed by `ENOENT: no such file or directory`.\n\nThat is a missing file, not a sign-in that did not work, and no `Please sign in` page is involved. `dependencies: [\'setup\']` makes Playwright run setup first, even for `--project=chromium`.',
        te: '**Setup run avvadu, test page teruvakamunde aagipothundi.**\n\nSetup project peru evaru cheppaledu, so `--project=chromium` `chromium` ni matrame run chesthundi. Test start ayye mundu `playwright/.auth/user.json` nunchi context create avthundi, aa file ledu. Message `Error reading storage state from playwright/.auth/user.json:` tarvatha `ENOENT: no such file or directory`.\n\nIdi file ledu, sign in tappipovadam kaadu, `Please sign in` page asalu ledu. `dependencies: [\'setup\']` `--project=chromium` ki kuda Playwright ni mundu setup run cheyyisthundi.',
      },
    },

    /* 3. Do: the file is saved before the sign-in has finished */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'The setup test passes, `user.json` exists and the config is right, so every obvious check is green. The message only says the heading is missing. She has to work out that `click()` returns when the click is done, not when the sign-in is, so the file was written with no session in it. The fix is a wait for something that only appears after signing in, placed above the save. Show never mentions waiting before `storageState`.',
      prompt: {
        en: 'The setup test passes and `user.json` is there. The dashboard test still looks for **Welcome back** and finds nothing. Setup is the only file you may change. **Change it** so the saved file really holds the signed-in session.',
        te: 'Setup test pass avthundi, `user.json` undi. Dashboard test inka **Welcome back** kosam vethukuthundi, emi dorakadu. Marchalsindi setup file matrame. **Daanini marchu**, save chesina file lo nijanga signed-in session undela.',
      },
      context: { lang: 'text', filename: 'terminal: auth-tests', code: authTooEarly },
      buggy: { lang: 'ts', filename: 'auth-tests/auth.setup.ts', code: authSetupTooEarly },
      check: {
        accept: [
          // `S` is one statement: its first line, and any continuation lines a formatter wraps it onto.
          new RegExp(
            String.raw`^(?=[\s\S]*\.click\(\))(?=[\s\S]*await expect\((?=S*Welcome back)S*\)\n?\.to(?:BeVisible|HaveText|ContainText)\([\s\S]*\.storageState\()(?![\s\S]*waitForTimeout)[\s\S]+$`.replace(/S\*/g, STATEMENT),
          ),
          new RegExp(
            String.raw`^(?=[\s\S]*\.click\(\))(?=[\s\S]*(?:getBy\w+|locator)\(S*Welcome backS*\)\n?\.waitFor\([\s\S]*\.storageState\()(?![\s\S]*waitForTimeout)[\s\S]+$`.replace(/S\*/g, STATEMENT),
          ),
        ],
        almost: [
          {
            when: /\.storageState\([\s\S]*(?:expect\(|waitFor)/,
            say: {
              en: 'Almost — look at the order. The `storageState` call is what writes the file, so whatever you wait for has to come before it.',
              te: 'Daggaraki vachav — order chudu. File ni raase di `storageState` call, so nuvvu edi kosam wait chesina adi daani mundu raavali.',
            },
          },
          {
            when: /waitForTimeout\(/,
            say: {
              en: 'Almost — a fixed wait guesses how long the sign-in takes. This one finishes when the heading changes, so that is what to wait for.',
              te: 'Daggaraki vachav — fixed wait sign in entha sepu pattutundo guess chesthundi. Idi heading maarinappudu mugusthundi, so daani kosam wait cheyyali.',
            },
          },
          {
            when: /waitForURL\(/,
            say: {
              en: 'Almost — `waitForURL` waits for the address to change. This sign-in changes the heading, and the address stays as it was.',
              te: 'Daggaraki vachav — `waitForURL` address maare varaku wait chesthundi. Ee sign in heading ni maarchutundi, address alaage untundi.',
            },
          },
          {
            when: /waitForLoadState\(/,
            say: {
              en: 'Almost — `waitForLoadState` is about the page loading. This sign-in finishes after the click, when the heading changes.',
              te: 'Daggaraki vachav — `waitForLoadState` page load gurinchi. Ee sign in click tarvatha, heading maarinappudu mugusthundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: before the `storageState` call, the setup has to wait for something that appears only once the sign-in has finished, such as the **Welcome back** heading.',
          te: 'Daggaraki vachav — ee part inkosari chudu: `storageState` call mundu, sign in aipoyaka matrame kanipinche daani kosam setup wait cheyyali, **Welcome back** heading laanidi.',
        },
      },
      hints: [
        {
          en: 'The file exists, so something was saved. If it had been written before the sign-in finished, what would it hold?',
          te: 'File undi, so edo save ayyindi. Sign in aipovadaniki mundu raasthe, daanilo emi untundi?',
        },
        {
          en: '`click()` returns when the click is done, not when the sign-in is. Here the cookie arrives a moment later. Wait for the heading that only appears after signing in, and save after that.',
          te: '`click()` click aipoyaka return avthundi, sign in aipoyaka kaadu. Ikkada cookie konchem tarvatha vasthundi. Sign in tarvatha matrame kanipinche heading kosam wait chesi, tarvatha save chey.',
        },
        {
          code: `await page.getByRole('button', { name: 'Sign in' }).click();
await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
await page.context().storageState({ path: authFile });`,
          why: {
            en: 'The assertion waits until the heading shows, which happens only when the session cookie has been set. The file is written after that, so it holds the session. Without the wait, the file was saved with `"cookies": []`.',
            te: 'Assertion heading kanipinche varaku wait chesthundi, adi session cookie set ayinappude jarugutundi. File daani tarvatha raayabadutundi, so daanilo session untundi. Wait lekapothe file `"cookies": []` tho save ayyindi.',
          },
        },
      ],
      success: {
        en: 'The setup passed before because nothing in it checked the sign-in. Waiting for the heading puts the cookie in the context before the file is written, so every test that loads the file starts signed in.',
        te: 'Setup mundu pass ayyindi, endukante daanilo sign in ni check chese daani emi ledu. Heading kosam wait cheyyadam file raayadaniki mundu context lo cookie pedutundi, so aa file load chese prathi test sign in ayye start avthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: how does a setup project give every test a signed-in start? Why must the file be gitignored, and why did saving it too early give a green setup and a stopped test?',
        te: 'Nee maatallo cheppu: setup project prathi test ki sign in ayina start ela istundi? Aa file ni enduku gitignore cheyyali, mundugane save chesthe setup green, test aagipovadam enduku jarigindi?',
      },
      starter: {
        en: 'The setup project signs in once and… every test then…',
        te: 'Setup project okkasari sign in chesi… appudu prathi test…',
      },
      modelAnswer: {
        en: 'A setup project signs in once through the page. It saves the context\'s cookies and local storage to a file with `storageState({ path })`. The other projects list it in `dependencies`, so it runs first. They load the file in `use`, so each test gets a fresh context that already has the login, with no sign-in steps of its own. The file holds live session tokens, so it goes in `.gitignore`: anyone who can read it can act as that user. If the setup saves before the sign-in has finished, the file holds no session. The setup still passes because it asserted nothing, and the dashboard test stops later with a missing heading. So the setup waits for a sign of success first, and saves after it.',
        te: 'Setup project okkasari page dwara sign in chesthundi. Context cookies mariyu local storage ni `storageState({ path })` tho oka file lo save chesthundi. Migilina projects daanini `dependencies` lo petthayi, so adi mundu run avthundi. Avi aa file ni `use` lo load chesukuntayi, so prathi test ki appatike login unna kotha context vasthundi, daani sontham sign in steps lekunda. Aa file lo live session tokens untayi, so `.gitignore` lo pettali: chadivina evaraina aa user laaga act cheyyagalaru. Sign in aipovadaniki mundu setup save chesthe, file lo session undadu. Setup emi assert cheyyaledu kabatti pass avthundi, dashboard test tarvatha heading ledani aagipothundi. So setup mundu success sign kosam wait chesi, tarvatha save chesthundi.',
      },
      keyIdeas: [
        {
          en: 'The setup project signs in once, saves `storageState`, and the other projects start from that file through `dependencies`',
          te: 'Setup project okkasari sign in chesi `storageState` save chesthundi, migilina projects `dependencies` dwara aa file nunchi start avthayi',
        },
        {
          en: 'The file holds live session tokens, so it is gitignored',
          te: 'Aa file lo live session tokens untayi, so gitignore chestham',
        },
        {
          en: 'Save only after something shows the sign-in has finished, or the file is empty and the setup still passes',
          te: 'Sign in aipoyindani edo chupinchina tarvatha matrame save chey, lekapothe file khali, setup inka pass avthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Build a setup project for a made-up app on `app.test`. Then look at the file it saves, keep it out of git, and take away `dependencies` to see the missing-file message. Everything lives in a new `auth-tests` folder, so your own tests stay as they are.',
        te: '`app.test` lo kalpita app kosam setup project build cheyyi. Tarvatha adi save chese file chudu, git nunchi dooram pettu, `dependencies` teesesi file ledu ane message chudu. Anthaa kotha `auth-tests` folder lo untundi, so nee tests alaage untayi.',
      },
      steps: [
        {
          text: {
            en: 'Next to your `tests` folder, make a folder `auth-tests`. In it make `fake-app.ts`, paste this in and save. It answers `https://app.test` with a sign-in page and a dashboard.',
            te: 'Nee `tests` folder pakkana `auth-tests` folder create chey. Daanilo `fake-app.ts` create chesi, idi paste chesi save chey. Idi `https://app.test` ki sign-in page, dashboard tho answer istundi.',
          },
          code: { lang: 'ts', filename: 'auth-tests/fake-app.ts', code: fakeAppFile },
        },
        {
          text: {
            en: 'In `auth-tests`, make `auth.setup.ts` and paste this in. It signs in, waits for the heading, and saves the file.',
            te: '`auth-tests` lo `auth.setup.ts` create chesi idi paste chey. Idi sign in chesi, heading kosam wait chesi, file save chesthundi.',
          },
          code: { lang: 'ts', filename: 'auth-tests/auth.setup.ts', code: authSetupFile },
        },
        {
          text: {
            en: 'In `auth-tests`, make `dashboard.spec.ts` and paste this in. It never signs in.',
            te: '`auth-tests` lo `dashboard.spec.ts` create chesi idi paste chey. Idi eppudu sign in avvadu.',
          },
          code: { lang: 'ts', filename: 'auth-tests/dashboard.spec.ts', code: dashboardFile },
        },
        {
          text: {
            en: 'In the project folder, next to `playwright.config.ts`, make `playwright.auth.config.ts` and paste this in. Then run it.',
            te: 'Project folder lo, `playwright.config.ts` pakkana, `playwright.auth.config.ts` create chesi idi paste chey. Tarvatha run cheyyi.',
          },
          code: { lang: 'ts', filename: 'playwright.auth.config.ts', code: authConfigFile },
          command: 'npx playwright test --config=playwright.auth.config.ts --reporter=list',
        },
        {
          text: {
            en: 'The setup runs first, then the dashboard test starts already signed in. It looks like this.',
            te: 'Setup mundu run avthundi, tarvatha dashboard test appatike sign in ayye start avthundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: authPassed },
        },
        {
          text: {
            en: 'Open the file the setup saved. The `session` cookie is a made-up one here, and in a real app it is a live token.',
            te: 'Setup save chesina file open cheyyi. `session` cookie ikkada kalpitam, nijamaina app lo adi live token.',
          },
          command: 'Get-Content playwright/.auth/user.json',
        },
        {
          text: {
            en: 'Open `.gitignore`. If it has no line `/playwright/.auth/`, add one. Then ask git whether it ignores the file.',
            te: '`.gitignore` open chey. `/playwright/.auth/` line lekapothe add chey. Tarvatha git aa file ni ignore chesthundo adugu.',
          },
          command: 'git check-ignore -v playwright/.auth/user.json',
        },
        {
          text: {
            en: 'Now take `dependencies` away. In `playwright.auth.config.ts`, delete the line `dependencies: [\'setup\'],`. Delete the saved file, and run only the `chromium` project.',
            te: 'Ippudu `dependencies` teesey. `playwright.auth.config.ts` lo `dependencies: [\'setup\'],` line delete chey. Save chesina file delete chesi, `chromium` project matrame run cheyyi.',
          },
          command:
            'Remove-Item playwright/.auth/user.json; npx playwright test --config=playwright.auth.config.ts --project=chromium --reporter=list',
        },
        {
          text: {
            en: 'The setup does not run, and the test stops on the missing file. It looks like this. Put the `dependencies` line back when you are done.',
            te: 'Setup run avvadu, test file ledani aagipothundi. Idi laage untundi. Ayipoyaka `dependencies` line ni malli pettu.',
          },
          code: { lang: 'text', code: authNoDependency },
        },
      ],
      expect: {
        en: 'First run: `2 passed`, the setup and then the dashboard test. `git check-ignore` prints the `.gitignore` line that matches the file. Without `dependencies`: `1 failed`, with `Error reading storage state from playwright/.auth/user.json` and `ENOENT`.',
        te: 'First run: `2 passed`, setup, tarvatha dashboard test. `git check-ignore` aa file ki saripoye `.gitignore` line print chesthundi. `dependencies` lekunda: `1 failed`, `Error reading storage state from playwright/.auth/user.json`, `ENOENT` tho.',
      },
      ifStuck: [
        {
          symptom: {
            en: '`git check-ignore` prints nothing',
            te: '`git check-ignore` emi print cheyyadu',
          },
          fix: {
            en: 'Git does not ignore the file yet. Add the line `/playwright/.auth/` to `.gitignore`, save it, and run the command again. If it says `not a git repository`, the folder is not under git, and the line is still worth adding for when it is.',
            te: 'Git aa file ni inka ignore cheyyadam ledu. `.gitignore` lo `/playwright/.auth/` line add chesi save chesi, command malli run cheyyi. `not a git repository` antey, folder git lo ledu, ayina adi unnappudu kosam aa line add cheyyadam manchidi.',
          },
        },
        {
          symptom: {
            en: 'The first run says `Error reading storage state` even with `dependencies`',
            te: '`dependencies` unna kuda first run `Error reading storage state` antundi',
          },
          fix: {
            en: 'Check that `testMatch: /.*\\.setup\\.ts/` is in the `setup` project and the file is named `auth.setup.ts`. If the setup project finds no test, it writes no file.',
            te: '`setup` project lo `testMatch: /.*\\.setup\\.ts/` undo, file peru `auth.setup.ts` ah chusuko. Setup project ki test dorakkapothe file raayadu.',
          },
        },
      ],
    },
  ],
});
