import { defineLesson } from '../../curriculum';

export default defineLesson({
  id: 'm01-l02-create-project',
  title: {
    en: 'Create a Playwright project',
    te: 'Playwright project create cheyyadam',
  },
  minutes: 12,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'One command sets up a whole Playwright project: `npm init playwright@latest`. It asks a few questions, then does three jobs: it creates the files, installs the `@playwright/test` package into `node_modules`, and downloads the browsers. Those browsers are Playwright\'s own builds of Chromium, Firefox and WebKit, kept in a shared folder on your laptop, not inside the project. If any one of the three jobs is skipped, the project looks fine but the tests will not run.',
        te: 'Okka command tho motham Playwright project setup aipothundi: `npm init playwright@latest`. Adi konni questions adigi, moodu panulu chesthundi: files create chesthundi, `@playwright/test` package ni `node_modules` lo install chesthundi, browsers download chesthundi. Aa browsers Playwright di sontha Chromium, Firefox, WebKit builds — avi project lopala kaadu, nee laptop lo oka shared folder lo untayi. Ee moodu panullo okkati skip ayina, project chudataniki baagane untundi kaani tests run avvavu.',
      },
      code: {
        lang: 'text',
        filename: 'the three jobs',
        code: `1. files      → playwright.config.ts, tests/example.spec.ts, package.json
2. package    → node_modules/@playwright/test
3. browsers   → a shared folder (ms-playwright) outside the project`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'You run `npm init playwright@latest` in an empty folder and accept the defaults. Afterwards, which files or folders do you expect to see in that folder? Guess at least two, and what you think each is for.',
        te: 'Empty folder lo `npm init playwright@latest` run chesi, defaults accept chesav. Tarvatha aa folder lo e files, folders untayi anukuntunnav? Kanisam rendu guess cheyyi, prathi daani pani enti anukuntunnavo kuda raayi.',
      },
      nudge: {
        en: 'Think about what a Selenium Maven project always has: a place for settings, a place for tests, a list of dependencies…',
        te: 'Selenium Maven project lo eppudu emi untayi gurthu chesuko: settings kosam oka chota, tests kosam oka chota, dependencies list…',
      },
      reveal: {
        en: 'You get `playwright.config.ts` (settings for the whole test run), a `tests` folder with `example.spec.ts` inside, `package.json` (like a `pom.xml`: the project\'s dependencies), `node_modules` (the installed packages) and a `.gitignore`.\n\nWhat you will **not** see in the folder are the browsers. They are downloaded once into a shared folder on your laptop, so every Playwright project can use them.',
        te: 'Neeku `playwright.config.ts` (motham test run ki settings), lopala `example.spec.ts` unna `tests` folder, `package.json` (`pom.xml` laantidi — project dependencies), `node_modules` (install ayina packages), oka `.gitignore` kanipisthayi.\n\nFolder lo **kanipinchanivi** browsers. Avi okkasaari nee laptop lo oka shared folder lo download avthayi, anni Playwright projects vaatine vaaduthayi.',
      },
    },

    /* 3. Do: diagnose a broken setup */
    {
      kind: 'do',
      task: 'write',
      decision:
        'Diagnose which of the three setup jobs was skipped by reading real output (files and package exist, browser executable missing), then choose the CLI command that does only that job. The command is never shown in Show.',
      prompt: {
        en: 'A teammate set up a project and ran the tests. Below is what they saw. **What is missing?** Write the one command that would fix it.',
        te: 'Mana teammate oka project setup chesi tests run chesaru. Kinda vaallaki kanipinchindi. **Emi miss ayyindi?** Daanni fix chese okka command raayi.',
      },
      context: {
        lang: 'text',
        filename: 'terminal (shortened)',
        code: `Folder: playwright-practice
  node_modules/
  tests/
  package.json
  playwright.config.ts

> npx playwright test
Running 6 tests using 3 workers

  1) [chromium] › example.spec.ts:3:5 › has title

    Error: browserType.launch: Executable doesn't exist at
    C:\\Users\\you\\AppData\\Local\\ms-playwright\\chromium_headless_shell-1187\\chrome-win\\headless_shell.exe`,
      },
      answerLang: 'bash',
      placeholder: 'npx …',
      check: {
        accept: [/^npx playwright install( (chromium|firefox|webkit|--with-deps))*$/],
        almost: [
          {
            when: /^npx install playwright/,
            say: {
              en: 'Almost — look at the order again. Playwright commands start with `npx playwright`, and then comes what you want it to do.',
              te: 'Daggaraki vachav — order inkosari chudu. Playwright commands `npx playwright` tho start avthayi, tarvatha nuvvu emi cheyyalanukuntunnavo adi.',
            },
          },
          {
            when: /^npx playwright test/,
            say: {
              en: 'Almost — that is the command that produced this error. Running it again gives the same message. Something has to be installed first. What does the error say does not exist?',
              te: 'Daggaraki vachav — ee error vachindi aa command valle. Malli run chesthe same message vasthundi. Mundu edo install avvali. Error lo "doesn\'t exist" ani dheeni gurinchi cheptondi?',
            },
          },
          {
            when: /^npm init/,
            say: {
              en: 'Almost — that would set up the whole project again. Look at the folder listing: the files are there and `node_modules` is there. Only one of the three jobs was skipped. Which one?',
              te: 'Daggaraki vachav — adi motham project ni malli setup chesthundi. Folder list chudu: files unnayi, `node_modules` undi. Moodu panullo okkate skip ayyindi. Edi?',
            },
          },
          {
            when: /^npm (install|i)\b|@playwright\/test/,
            say: {
              en: 'Almost — that installs packages, and the package is already there (`node_modules` is in the listing, and the error comes from inside Playwright). What is missing lives outside the project. Look at the path in the error.',
              te: 'Daggaraki vachav — adi packages install chesthundi, package already undi (list lo `node_modules` undi, error kuda Playwright lopala nundi vasthondi). Miss ayyindi project bayata untundi. Error lo path chudu.',
            },
          },
          {
            when: /^npx playwright (?!install)\w+/,
            say: {
              en: 'Close — you have the right start. Now pick the word that means "put the missing thing onto my laptop".',
              te: 'Daggaraki vachav — start correct ga undi. Ippudu "miss ayina daanni naa laptop lo pettu" ane ardham vache word select cheyyi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: the path in the error ends in `chromium_headless_shell…\\headless_shell.exe`. What kind of thing is that? Which of the three setup jobs makes it?',
          te: 'Daggaraki vachav — ee part inkosari chudu: error lo path `chromium_headless_shell…\\headless_shell.exe` tho end avthundi. Adi emi type vishayam? Moodu setup panullo edi daanni create chesthundi?',
        },
      },
      hints: [
        {
          en: 'Check the three jobs one by one against the listing and the error. Files? Package? Browsers?',
          te: 'Moodu panulni okkokkati list tho, error tho compare cheyyi. Files? Package? Browsers?',
        },
        {
          en: 'The files and `node_modules` are there. The error says a **browser** executable does not exist. Playwright\'s own command-line tool starts with `npx playwright`; you want it to install the missing browsers.',
          te: 'Files, `node_modules` unnayi. Error lo **browser** executable ledu antondi. Playwright command-line tool `npx playwright` tho start avthundi; miss ayina browsers ni install cheyyamani daaniki cheppali.',
        },
        {
          code: 'npx playwright install',
          why: {
            en: 'The browsers were never downloaded, probably because someone answered "no" to the browser question during setup. `npx playwright install` downloads Playwright\'s Chromium, Firefox and WebKit into the shared folder. The project itself did not need to change.',
            te: 'Browsers download avvaledu — setup appudu browser question ki evaro "no" cheppi untaru. `npx playwright install` Playwright Chromium, Firefox, WebKit ni shared folder lo download chesthundi. Project lo emi maarchanakkarledu.',
          },
        },
      ],
      success: {
        en: 'That is it: the files and package were fine, and only the browsers were missing. You just diagnosed a setup from its output, which is half of real-world testing.',
        te: 'Adhe: files, package baagane unnayi, browsers matrame miss ayyayi. Output chusi setup ni diagnose chesav — real-world testing lo sagam pani ade.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what is `playwright.config.ts` for? Compare it with where those settings live in a Selenium project.',
        te: 'Nee maatallo cheppu: `playwright.config.ts` enduku? Selenium project lo aa settings ekkada untayo daanitho compare cheyyi.',
      },
      starter: {
        en: 'playwright.config.ts is where…',
        te: 'playwright.config.ts lo…',
      },
      modelAnswer: {
        en: 'It is the settings file for the whole test run: which browsers to use (called projects), where the tests live, timeouts, retries and reporters. In Selenium those settings are spread across `testng.xml`, a base test class and driver setup code. In Playwright they are all in one file, and every test picks them up automatically.',
        te: 'Adi motham test run ki settings file: e browsers vaadali (vaatini projects antaru), tests ekkada unnayi, timeouts, retries, reporters. Selenium lo ivi `testng.xml`, base test class, driver setup code lo chellachedhuruga untayi. Playwright lo anni okate file lo untayi, prathi test vaatini automatic ga teeskuntundi.',
      },
      keyIdeas: [
        { en: 'Settings for the whole test run', te: 'Motham test run ki settings' },
        { en: 'Which browsers (projects) to run', te: 'E browsers (projects) run avvali' },
        {
          en: 'One file instead of testng.xml + base class + driver setup',
          te: 'testng.xml + base class + driver setup badulu okate file',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Now set up your own project. When it asks questions, use the answers below.',
        te: 'Ippudu nee sontha project setup cheyyi. Questions adiginappudu kinda unna answers ivvu.',
      },
      steps: [
        {
          text: {
            en: 'In the VS Code terminal, make a folder for your project and go into it:',
            te: 'VS Code terminal lo project kosam oka folder create chesi, daanilo ki vellu:',
          },
          command: 'mkdir playwright-practice\ncd playwright-practice',
        },
        {
          text: { en: 'Run the setup:', te: 'Setup run cheyyi:' },
          command: 'npm init playwright@latest',
        },
        {
          text: {
            en: 'Answer the questions: **TypeScript** · tests folder **tests** · GitHub Actions workflow **no** (that comes in Module 11) · install Playwright browsers **yes**. Press Enter to accept a default.',
            te: 'Questions ki answers: **TypeScript** · tests folder **tests** · GitHub Actions workflow **no** (adi Module 11 lo) · Playwright browsers install **yes**. Default kaavalante Enter nokkithe chaalu.',
          },
        },
        {
          text: {
            en: 'Open the folder in VS Code (**File → Open Folder…**) and look around.',
            te: 'Aa folder ni VS Code lo open cheyyi (**File → Open Folder…**), files anni chudu.',
          },
        },
      ],
      expect: {
        en: 'The setup finishes with "Happy hacking!" and a list of commands. In the folder you see `playwright.config.ts`, `tests/example.spec.ts`, `package.json` and `node_modules`.',
        te: 'Setup "Happy hacking!" ani, konni commands list tho end avthundi. Folder lo `playwright.config.ts`, `tests/example.spec.ts`, `package.json`, `node_modules` kanipisthayi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'It asks "Need to install the following packages: create-playwright… Ok to proceed?"',
            te: '"Need to install the following packages: create-playwright… Ok to proceed?" ani adigithe',
          },
          fix: {
            en: 'That is normal. Type `y` and press Enter.',
            te: 'Adi normal eh. `y` type chesi Enter nokku.',
          },
        },
        {
          symptom: {
            en: 'The browser download is very slow or stops',
            te: 'Browser download chaala slow ga undi or aagipoyindi',
          },
          fix: {
            en: 'Office networks sometimes block it. Try another network, then run the setup again in the same folder. It will skip the parts that are already done.',
            te: 'Office networks konni sarlu block chesthayi. Vere network lo try chesi, same folder lo setup malli run cheyyi. Already ayina parts ni adi skip chesthundi.',
          },
        },
      ],
    },
  ],
});
