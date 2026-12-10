import { defineLesson } from '../../curriculum';
import { basketSpec, ordersSpec } from './specs';
import { cartFolder, cartRun, ordersRun, ordersTraces } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A screenshot shows one moment. A video shows a sequence, but you cannot click into it. A trace is a full recording: every action, the page before and after it, the network and the console. Set `trace: \'on-first-retry\'` in the config. A run that passes records nothing, so it costs nothing. A run that stops is retried once with the trace on, and that retry leaves a `trace.zip`. Retries are 0 on your laptop by default, so a trace appears only when you ask for a retry.',
        te: 'Screenshot oka moment ni matrame chupistundi. Video oka sequence ni chupistundi, kani daanilo click chesi inspect cheyyalemu. Trace antha record chesthundi: prathi action, daani mundu mariyu tarvatha page, network, console. Config lo `trace: \'on-first-retry\'` pettu. Pass ayye run emi record cheyyadu, so daaniki cost ledu. Aagipoyina run ni trace on tho okasari retry chesthundi, aa retry `trace.zip` vadilesthundi. Nee laptop lo retries default ga 0, so retry adigithe matrame trace vasthundi.',
      },
      code: {
        lang: 'ts',
        filename: 'playwright.config.ts',
        code: `export default defineConfig({
  // reads "if the CI variable is set, 2, otherwise 0": two retries on a CI machine, none on your laptop
  retries: process.env.CI ? 2 : 0,
  use: {
    trace: 'on-first-retry',          // a full recording, but only when a test is retried
    screenshot: 'only-on-failure',    // one picture, when a test stops
    video: 'retain-on-failure',       // a clip, kept only when a test stops
  },
});`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `// a screenshot, usually inside a TestNG listener
File shot = ((TakesScreenshot) driver).getScreenshotAs(OutputType.FILE);`,
        },
        playwright: {
          lang: 'ts',
          code: `// all three are settings in the config, and the trace is the one Selenium has no match for
use: { screenshot: 'only-on-failure', video: 'retain-on-failure', trace: 'on-first-retry' }`,
        },
        note: {
          en: 'In Selenium you wire a screenshot into a listener, and a video needs another tool. Playwright records all three from the config, and the trace has no Selenium equivalent.',
          te: 'Selenium lo screenshot ni listener lo wire cheyyali, video ki inko tool kavali. Playwright anni moodu config nundi record chesthundi, trace ki Selenium lo equivalent ledu.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'The config has `retries: 2` and `trace: \'on-first-retry\'`. You run this file. **A** passes first time. **B** stops once, then passes on the retry. **C** stops every time. Which of them leave a `trace.zip`, and how many each? What changes if `retries` is 0?',
        te: 'Config lo `retries: 2`, `trace: \'on-first-retry\'` unnayi. Nuvvu ee file run chesthav. **A** first time pass avthundi. **B** okasari aagipoyi, retry lo pass avthundi. **C** prathi sari aagipothundi. Evarivi `trace.zip` vadilesthayi, ela entha? `retries` 0 aithe emi maruthundi?',
      },
      code: { lang: 'ts', filename: 'tests/basket.spec.ts', code: basketSpec },
      nudge: {
        en: 'A trace is only recorded for a retry. How many retries does each test get, and in which of them is the trace on?',
        te: 'Trace retry ki matrame record avthundi. Prathi test ki enni retries vasthayi, ye retry lo trace on untundi?',
      },
      reveal: {
        en: '**B and C leave one each. A leaves none.**\n\nThe command `Get-ChildItem test-results -Recurse -Filter trace.zip -Name` printed two paths: `basket-B-fails-once-then-passes-chromium-retry1\\trace.zip` and `basket-C-fails-every-time-chromium-retry1\\trace.zip`.\n\nA never needed a retry, so nothing was recorded. B\'s trace belongs to the retry that passed. C was retried twice, but only the first retry has a trace.\n\nWith `retries: 0` nothing is ever retried, so there is no trace at all, not even for C.',
        te: '**B, C ki okkokkati. A ki ledu.**\n\n`Get-ChildItem test-results -Recurse -Filter trace.zip -Name` command rendu paths print chesindi: `basket-B-fails-once-then-passes-chromium-retry1\\trace.zip`, `basket-C-fails-every-time-chromium-retry1\\trace.zip`.\n\nA ki retry avasaram radu, so emi record avvaledu. B trace pass ayina retry di. C ni rendu sarlu retry chesaru, kani modati retry ki matrame trace undi.\n\n`retries: 0` aithe asalu retry ye undadu, so C ki kuda trace undadu.',
      },
    },

    /* 3. Do: ask for the retry, or record every time */
    {
      kind: 'do',
      task: 'write',
      decision:
        'The listing has no trace.zip, and the config looks right: it says on-first-retry. She has to see that the run had no retry, since retries is 0 locally, so the setting never switched on. Then she picks how to fix it for one run, without touching the config: ask for a retry, or record every run. A command that only changes the mode to another retry-based one still records nothing.',
      prompt: {
        en: 'This test stopped, and the folder has no `trace.zip`. The config has `retries: process.env.CI ? 2 : 0` and `trace: \'on-first-retry\'`. Write **one command** that runs `cart.spec.ts` on Chromium again so that a trace is recorded. Leave the config as it is.',
        te: 'Ee test aagipoyindi, folder lo `trace.zip` ledu. Config lo `retries: process.env.CI ? 2 : 0`, `trace: \'on-first-retry\'` unnayi. `cart.spec.ts` ni Chromium lo malli run chesi trace record ayyela **okka command** rayi. Config ni alaage vadilei.',
      },
      context: {
        lang: 'text',
        filename: 'terminal: cart.spec.ts',
        code: `> npx playwright test cart.spec.ts --project=chromium --reporter=list
${cartRun}

> Get-ChildItem test-results -Recurse -Name
${cartFolder}`,
      },
      answerLang: 'bash',
      placeholder: 'npx playwright test …',
      check: {
        accept: [
          /^npx playwright test(?=[^\n]*(?:--retries[= ]'?[1-9]|--trace[= ]'?(?:on|retain-on-failure|retain-on-first-failure|retain-on-failure-and-retries)'?(?: |$)))(?![^\n]*--trace[= ]'?off)[^\n]*$/,
        ],
        almost: [
          {
            when: /--trace[= ]'?on-(?:first|all)-retr(?:y|ies)/,
            say: {
              en: 'Almost — that mode is the one in the config, and it records only on a retry. This run had no retry, so nothing would be recorded again. Make the retry happen, or pick a mode that does not wait for one.',
              te: 'Daggaraki vachav — ade mode config lo undi, adi retry ki matrame record chesthundi. Ee run ki retry ledu, so malli emi record avvadu. Retry jarigela chey, leka retry kosam wait cheyyani mode pick chey.',
            },
          },
          {
            when: /--retries[= ]'?0/,
            say: {
              en: 'Almost — `--retries=0` is what you already had. A trace is recorded on the first retry, so the number has to be at least 1.',
              te: 'Daggaraki vachav — `--retries=0` anthe nee daggara already undi. Modati retry lo trace record avthundi, so number kanisam 1 undali.',
            },
          },
          {
            when: /--(?:headed|debug|ui)\b/,
            say: {
              en: 'Almost — that lets you watch the run, but it does not leave a file behind. You need a run that writes a `trace.zip` into `test-results`.',
              te: 'Daggaraki vachav — idi run ni chudadaniki help chesthundi, kani file emi migalchadu. `test-results` lo `trace.zip` rase run kavali.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: the config records only on a retry, and this run had none. The command line has a flag that asks for a retry, and one that records the trace whatever happens.',
          te: 'Daggaraki vachav — ee part inkosari chudu: config retry ki matrame record chesthundi, ee run ki retry ledu. Command line lo retry adige flag undi, em jarigina trace record chese flag kuda undi.',
        },
      },
      hints: [
        {
          en: 'In the output there is one `✘` line, and no line marked `retry #1`. What does `on-first-retry` need to have happened?',
          te: 'Output lo okate `✘` line undi, `retry #1` ani unna line ledu. `on-first-retry` pani cheyyadaniki emi jaragali?',
        },
        {
          en: 'There are two ways, and neither touches the config. You can ask for a retry on this one run, or you can record every run. The command line has a flag for each: `--retries` and `--trace`.',
          te: 'Rendu daarulu unnayi, rendu config ni muttavu. Ee okka run ki retry adagochu, leka prathi run ni record cheyyochu. Command line lo rendintiki flag undi: `--retries`, `--trace`.',
        },
        {
          code: 'npx playwright test cart.spec.ts --project=chromium --retries=1',
          why: {
            en: '`--retries=1` gives this run one retry, and `on-first-retry` switches on for it. `--trace on` would also work, and records every run without needing a retry. Either way the config stays as it is.',
            te: '`--retries=1` ee run ki okka retry istundi, `on-first-retry` daaniki on avthundi. `--trace on` kuda pani chesthundi, retry kosam wait cheyyakunda prathi run ni record chesthundi. Edaina config alaage untundi.',
          },
        },
      ],
      success: {
        en: 'The setting was fine. The run never had a retry to switch it on, because `retries` is 0 locally. `--retries=1` asks for one on this run only, and `--trace on` records every run. Both leave the config alone.',
        te: 'Setting sarigga undi. `retries` local lo 0 kabatti, daanini on chese retry ye raaledu. `--retries=1` ee run ki matrame okati adugutundi, `--trace on` prathi run ni record chesthundi. Rendu config ni muttavu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why is `trace: \'on-first-retry\'` a good setting to start with? What does it do on a green run, and what on a red one?',
        te: 'Nee maatallo cheppu: `trace: \'on-first-retry\'` start cheyyadaniki enduku manchi setting? Green run lo emi chesthundi, red run lo emi chesthundi?',
      },
      starter: {
        en: 'On a green run it… On a red one it…',
        te: 'Green run lo adi… Red run lo adi…',
      },
      modelAnswer: {
        en: 'A trace records everything, so recording it on every run would be slow and would fill the disk with files nobody opens. With `on-first-retry`, a run that passes records nothing, so it costs nothing. A run that stops is retried once, and that retry is recorded in full: the actions, the page before and after each one, the network and the console. So the only runs that cost anything are the ones I need to look at, and they leave a `trace.zip` waiting. The catch is that locally `retries` is 0, so nothing is recorded until I ask for a retry with `--retries=1`, or record every run with `--trace on`.',
        te: 'Trace anni record chesthundi, so prathi run lo record cheyyadam slow, evaru open cheyyani files tho disk nindipothundi. `on-first-retry` tho pass ayye run emi record cheyyadu, so cost ledu. Aagipoyina run ni okasari retry chesthaaru, aa retry motham record avthundi: actions, prathi daani mundu tarvatha page, network, console. So cost ayyevi nenu chudalsina runs matrame, avi `trace.zip` ni ready ga vadilesthayi. Catch emitante, local lo `retries` 0, so nenu `--retries=1` tho retry adigithe leka `--trace on` tho prathi run ni record cheste tarvatha matrame emaina record avthundi.',
      },
      keyIdeas: [
        {
          en: 'A green run records nothing, so the setting costs nothing',
          te: 'Green run emi record cheyyadu, so setting ki cost ledu',
        },
        {
          en: 'A red run is retried, and the retry is recorded in full: actions, snapshots, network and console',
          te: 'Red run ni retry chesthaaru, aa retry motham record avthundi: actions, snapshots, network, console',
        },
        {
          en: 'With `retries: 0` locally there is no retry, so ask for one with `--retries=1` or use `--trace on`',
          te: 'Local lo `retries: 0` kabatti retry undadu, `--retries=1` tho adugu leka `--trace on` vaadu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Make a test stop on purpose, with a retry, so that a real `trace.zip` appears. You will open it in the next lesson, so keep the file.',
        te: 'Test ni kavalani aagipoyela chesi, retry tho, nijamaina `trace.zip` vacchela cheyyi. Next lesson lo daanini open chesthav, so file ni alaage unchuko.',
      },
      steps: [
        {
          text: {
            en: 'Open `playwright.config.ts`. Inside `use`, find `trace: \'on-first-retry\'`. It is there by default. If it is not, add it.',
            te: '`playwright.config.ts` open chey. `use` lopala `trace: \'on-first-retry\'` kosam chudu. Default ga untundi. Lekapothe add chey.',
          },
          code: { lang: 'ts', filename: 'playwright.config.ts', code: `use: {\n  trace: 'on-first-retry',\n},` },
        },
        {
          text: {
            en: 'In the `tests` folder, make `orders.spec.ts` and paste this in. The page it opens sends an order to a server that always answers with an error. The test will stop on purpose.',
            te: '`tests` folder lo `orders.spec.ts` create chesi idi paste chey. Daani page order ni oka server ki pampisthundi, aa server eppudu error tho answer istundi. Test kavalani aagipothundi.',
          },
          code: { lang: 'ts', filename: 'tests/orders.spec.ts', code: ordersSpec },
        },
        {
          text: {
            en: 'Run it with one retry. It stops twice, once on the first try and once on the retry. It looks like this.',
            te: 'Okka retry tho run cheyyi. Rendu sarlu aagipothundi, okati first try lo, inkokati retry lo. Idi laage untundi.',
          },
          command: 'npx playwright test orders.spec.ts --project=chromium --reporter=list --retries=1',
          code: { lang: 'text', code: ordersRun },
        },
        {
          text: {
            en: 'Now look for the trace. This is the PowerShell command; on macOS or Linux use `find test-results -name trace.zip`. It prints one path.',
            te: 'Ippudu trace kosam chudu. Idi PowerShell command; macOS leka Linux lo `find test-results -name trace.zip` vaadu. Okka path print chesthundi.',
          },
          command: 'Get-ChildItem test-results -Recurse -Filter trace.zip -Name',
          code: { lang: 'text', code: ordersTraces },
        },
      ],
      expect: {
        en: 'The first run shows two `✘` lines, the second marked `(retry #1)`, then `1 failed`. The search prints one path that ends in `-retry1\\trace.zip`. The folder for the first try has no trace.',
        te: 'First run lo rendu `✘` lines vasthayi, rendodi `(retry #1)` ani untundi, tarvatha `1 failed`. Search okka path print chesthundi, adi `-retry1\\trace.zip` tho mugusthundi. First try folder lo trace undadu.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The search prints nothing',
            te: 'Search emi print cheyyadam ledu',
          },
          fix: {
            en: 'Check that the run command has `--retries=1`, and that `trace` in the config is still `\'on-first-retry\'`. With no retry, no trace is recorded.',
            te: 'Run command lo `--retries=1` undo, config lo `trace` ippatiki `\'on-first-retry\'` ga undo chusuko. Retry lekapothe trace record avvadu.',
          },
        },
        {
          symptom: {
            en: '`EADDRINUSE: address already in use` at the start',
            te: 'Modatlone `EADDRINUSE: address already in use`',
          },
          fix: {
            en: 'An earlier run of this test is still going. Close that terminal, or press Ctrl+C in it, and run again.',
            te: 'Ee test lo mundu run inkaa nadusthundi. Aa terminal close chey, leka andulo Ctrl+C nokki malli run cheyyi.',
          },
        },
      ],
    },
  ],
});
