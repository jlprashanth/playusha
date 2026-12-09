import { defineLesson } from '../../curriculum';
import { flakySpec, serialSpec } from './specs';
import { flakyResult, serialResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A worker is one process on one machine, and `workers` sets how many run at once. `--shard=2/4` is different: it splits the suite across machines, one slice each. A **project** runs the same tests again with different settings, such as another browser. `mode: \'serial\'` ties tests together: when one stops, the rest do not run. That is a smell, because each test should build the state it needs. `retries` reruns a test that stopped, and the report calls one that then passes **flaky**. A flaky mark measures how unreliable a test is, and does not repair it.',
        te: 'Worker ante oka machine lo oka process, `workers` okesari enni run avvalo cheptundi. `--shard=2/4` veru: adi suite ni machines madhya panchutundi, prathi daaniki oka slice. **Project** ante ade tests ni veru settings tho, veru browser laanti daanitho malli run cheyyadam. `mode: \'serial\'` tests ni kattesthundi: okati aagipothe migilinavi run avvavu. Adi smell, endukante prathi test ki kavalsina state daane build cheskovali. `retries` aagipoyina test ni malli run chesthundi, tarvatha pass ayite report daanini **flaky** antundi. Flaky mark oka test entha nammakam lekundo kolustundi, daanini baagu cheyyadu.',
      },
      code: {
        lang: 'ts',
        filename: 'playwright.config.ts',
        code: `export default defineConfig({
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,   // processes on this machine
  retries: process.env.CI ? 2 : 0,
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});

// another machine runs another slice:   npx playwright test --shard=2/4`,
      },
      selenium: {
        java: {
          lang: 'text',
          code: `<suite name="Regression" parallel="classes" thread-count="4">
  <!-- four threads in one JVM, and static fields are shared between them -->`,
        },
        playwright: {
          lang: 'ts',
          code: `workers: 4,        // four processes, and nothing shared between them
retries: 1,        // a test that passes on retry is reported as flaky`,
        },
        note: {
          en: 'TestNG threads run inside one JVM and share static fields. Playwright workers are separate processes, so they share nothing unless you hand it over through a file or a service.',
          te: 'TestNG threads oka JVM lopala run ayyi static fields share chesukuntayi. Playwright workers veru processes, so file leka service dwara ivvakapothe emi share cheyyavu.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'Three tests sit in a `serial` group. The first one stops, because the status never becomes `Order created`. **What happens to the second and the third?** What does the list show, and what does the summary say?',
        te: 'Moodu tests `serial` group lo unnayi. Modatidi aagipothundi, endukante status eppudu `Order created` avvadu. **Rendodi, moododi emi avthayi?** List emi chupisthundi, summary emi antundi?',
      },
      code: { lang: 'ts', filename: 'tests/serial.spec.ts', code: serialSpec },
      nudge: {
        en: 'Do the second and third tests use anything the first one made? And what does `serial` promise about the tests after a stop?',
        te: 'Rendo, moodo tests modati test create chesindi emaina vaaduthunnaya? `serial` aagipoyina tarvatha tests gurinchi emi cheptundi?',
      },
      reveal: {
        en: '**The first stops. The other two never run.**\n\nThe first waits its 2 seconds and stops with `Expected: "Order created"` and `Received: "Order pending"`. The list marks the other two with `-`, and the summary says `1 failed` and `2 did not run`. Neither of them passed or stopped, so you know nothing about them.\n\nBoth build their own page and use nothing from the first test. `serial` cost that information, and gave nothing back.',
        te: '**Modatidi aagipothundi. Migilina rendu asalu run avvavu.**\n\nModatidi 2 seconds wait chesi `Expected: "Order created"`, `Received: "Order pending"` tho aagipothundi. List migilina rendu `-` tho mark chesthundi, summary `1 failed`, `2 did not run` antundi. Avi pass avvaledu, aagipovaledu, so vaati gurinchi neeku emi teleedu.\n\nRendu tama sontham page build chesukuntayi, modati test nunchi emi vaadavu. `serial` aa information ni teesukundi, badulu emi ivvaledu.',
      },
    },

    /* 3. Do: two config lines for a new CI machine */
    {
      kind: 'do',
      task: 'write',
      decision:
        'The two lines are in her config already, with other numbers, and Show has them with yet other numbers. She has to read the situation and set each value: one retry only, four workers on CI, and on her own machine no retries and Playwright\'s own worker count (`undefined`). The part that needs thought is the local side of each line, which the prompt describes without naming.',
      prompt: {
        en: 'The CI machine now has four CPUs. The team wants a test that stops once and then passes to show up as flaky, but allows **one** retry, no more. On your own machine there are no retries, and Playwright picks the workers. **Write the two lines** for `defineConfig`.',
        te: 'CI machine ki ippudu nalugu CPUs unnayi. Oka sari aagipoyi tarvatha pass ayye test flaky ga kanapadali, kani **okate** retry, inka kaadu ani team kovali. Nee machine lo retries levu, workers ni Playwright pick chesthundi. `defineConfig` kosam **rendu lines raayi**.',
      },
      context: {
        lang: 'ts',
        filename: 'playwright.config.ts (now)',
        code: `  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,`,
      },
      answerLang: 'ts',
      placeholder: 'retries: …',
      check: {
        accept: [
          /^(?=[\s\S]*\bretries:\s*(?:!!)?process\.env\.CI\s*\?\s*1\s*:\s*0\b)(?=[\s\S]*\bworkers:\s*(?:!!)?process\.env\.CI\s*\?\s*4\s*:\s*undefined\b)[\s\S]+$/,
        ],
        almost: [
          {
            when: /^(?![\s\S]*process\.env\.CI)/,
            say: {
              en: 'Almost — each setting is different on CI and on your machine, so each line has to look at `process.env.CI`.',
              te: 'Daggaraki vachav — prathi setting CI lo, nee machine lo veru, so prathi line `process.env.CI` ni chudali.',
            },
          },
          {
            when: /^(?![\s\S]*\bretries:)/,
            say: {
              en: 'Almost — one of the two lines is `retries`, and it is not there yet.',
              te: 'Daggaraki vachav — rendu lines lo okati `retries`, adi inka ledu.',
            },
          },
          {
            when: /^(?![\s\S]*\bworkers:)/,
            say: {
              en: 'Almost — one of the two lines is `workers`, and it is not there yet.',
              te: 'Daggaraki vachav — rendu lines lo okati `workers`, adi inka ledu.',
            },
          },
          {
            when: /\bretries:[^\n]*\?\s*(?!1\b)\d/,
            say: {
              en: 'Almost — look at the number of retries on CI. The team allows one, so a test that stops twice stops the run.',
              te: 'Daggaraki vachav — CI lo retries number chudu. Team okati ki matrame ok, so rendu sarlu aagipoyina test run ni aapesthundi.',
            },
          },
          {
            when: /\bretries:[^\n]*:\s*(?!\s|0\b)/,
            say: {
              en: 'Almost — look at the retries on your own machine. With none there, a test that stops is shown at once.',
              te: 'Daggaraki vachav — nee machine lo retries chudu. Akkada levu ante, aagipoyina test ventane kanipisthundi.',
            },
          },
          {
            when: /\bworkers:[^\n]*\?\s*(?!4\b)\d/,
            say: {
              en: 'Almost — look at the number of workers on CI. The machine has four CPUs, and one worker runs on each.',
              te: 'Daggaraki vachav — CI lo workers number chudu. Machine ki nalugu CPUs unnayi, prathi daanipai oka worker run avthundi.',
            },
          },
          {
            when: /\bworkers:[^\n]*:\s*(?!\s|undefined\b)/,
            say: {
              en: 'Almost — look at the workers on your own machine. `undefined` leaves the choice to Playwright, which is what the team asked for.',
              te: 'Daggaraki vachav — nee machine lo workers chudu. `undefined` ante Playwright ki vadilesthaam, team adigindi adi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: `retries` and `workers` each take `process.env.CI ? (the CI value) : (the local value)`.',
          te: 'Daggaraki vachav — ee part inkosari chudu: `retries`, `workers` prathi okkati `process.env.CI ? (CI value) : (local value)` teesukuntayi.',
        },
      },
      hints: [
        {
          en: '`process.env.CI ? A : B` gives `A` on CI and `B` on your machine. Work out A and B for each line from the paragraph above.',
          te: '`process.env.CI ? A : B` CI lo `A`, nee machine lo `B` istundi. Paina unna paragraph nunchi prathi line ki A, B lu telusuko.',
        },
        {
          en: 'Retries: one on CI, none on your machine. Workers: four on CI, and the value that means "Playwright picks" on your machine.',
          te: 'Retries: CI lo okati, nee machine lo levu. Workers: CI lo nalugu, nee machine lo "Playwright pick chesthundi" ane value.',
        },
        {
          code: `retries: process.env.CI ? 1 : 0,
workers: process.env.CI ? 4 : undefined,`,
          why: {
            en: 'On CI a test that stops gets one more attempt, and one that then passes is reported as flaky. Four workers use the four CPUs. On your machine nothing is retried, and `undefined` lets Playwright choose how many workers.',
            te: 'CI lo aagipoyina test ki inko attempt vasthundi, tarvatha pass ayite flaky ani report avthundi. Nalugu workers nalugu CPUs ni vaduthayi. Nee machine lo emi retry avvadu, `undefined` enni workers ani Playwright ki vadilesthundi.',
          },
        },
      ],
      success: {
        en: 'Each line has a CI value and a local value. One retry keeps a flaky test visible without hiding a real stop, and `undefined` leaves the worker count to Playwright.',
        te: 'Prathi line ki CI value, local value untayi. Okati retry flaky test ni kanipinchela chesthundi, nijamaina aagipoyedaanni daachadu, `undefined` worker count ni Playwright ki vadilesthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: how do workers differ from shards? Why is `serial` a smell? What does a **flaky** mark tell you, and what does it not tell you?',
        te: 'Nee maatallo cheppu: workers, shards nunchi ela veru? `serial` enduku smell? **Flaky** mark neeku emi cheptundi, emi cheppadu?',
      },
      starter: {
        en: 'Workers are… shards are… flaky means…',
        te: 'Workers ante… shards ante… flaky ante…',
      },
      modelAnswer: {
        en: 'Workers are processes on one machine, set by `workers`. A shard is a slice of the suite that runs on a different machine, set by `--shard`. Projects run the same tests again with different settings. `serial` makes tests depend on each other. One stop leaves the rest as `did not run`, and I learn nothing about them. Each test should build the state it needs, so tests can run in any order. A retry reruns a test that stopped, and when it then passes the report marks it **flaky**. That is a measurement: it says the test is unreliable and how often it was caught. It is not a repair, and the cause is still in the test or the page, waiting to be found.',
        te: 'Workers oka machine lo processes, `workers` set chesthundi. Shard ante suite lo oka slice, veru machine lo run avthundi, `--shard` set chesthundi. Projects ade tests ni veru settings tho malli run chesthayi. `serial` tests ni okadaanipai okati aadharapadela chesthundi. Okati aagipothe migilinavi `did not run` ayyi, vaati gurinchi naaku emi teliyadu. Prathi test ki kavalsina state daane build chesukovali, appude tests ye order lo ayina run avvagalavu. Retry aagipoyina test ni malli run chesthundi, tarvatha pass ayite report daanini **flaky** ani mark chesthundi. Adi oka measurement: test nammakam ledani, entha sepu pattukunnamo cheptundi. Adi repair kaadu, karanam inka test lo leka page lo dorakadaniki undi.',
      },
      keyIdeas: [
        {
          en: 'Workers split a run across processes on one machine, and a shard splits it across machines',
          te: 'Workers run ni oka machine lo processes madhya panchutayi, shard machines madhya panchutundi',
        },
        {
          en: 'Serial mode leaves later tests as `did not run` and hides what they would have shown',
          te: 'Serial mode tarvatha tests ni `did not run` ga vadilesthundi, avi chupinchedi daachesthundi',
        },
        {
          en: 'A retry that passes is reported as flaky, which measures the problem and does not fix it',
          te: 'Pass ayye retry flaky ga report avthundi, adi samasya ni kolustundi, parishkarinchadu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'See what `serial` hides, and what a retry reports. Then list the same tests across projects.',
        te: '`serial` edi daachesthundo, retry edi report chesthundo chudu. Tarvatha ade tests ni projects madhya list cheyyi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `serial.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `serial.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/serial.spec.ts', code: serialSpec },
          command: 'npx playwright test serial.spec.ts --project=chromium --reporter=list',
        },
        {
          text: {
            en: 'The first test stops, and the other two never run. It looks like this.',
            te: 'Modati test aagipothundi, migilina rendu asalu run avvavu. Idi laage untundi.',
          },
          code: { lang: 'text', code: serialResult },
        },
        {
          text: {
            en: 'Delete the line `test.describe.configure({ mode: \'serial\' });` and run again.',
            te: '`test.describe.configure({ mode: \'serial\' });` line ni delete chesi malli run cheyyi.',
          },
          command: 'npx playwright test serial.spec.ts --project=chromium --reporter=list',
        },
        {
          text: {
            en: 'Now make `flaky.spec.ts`, paste this in and save. The first test sees an unsettled page on its first attempt only. Run it with no retries.',
            te: 'Ippudu `flaky.spec.ts` create chesi, idi paste chesi save chey. Modati test first attempt lo matrame settle avvani page chusthundi. Retries lekunda run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/flaky.spec.ts', code: flakySpec },
          command: 'npx playwright test flaky.spec.ts --project=chromium --reporter=list',
        },
        {
          text: {
            en: 'Run it again with two retries. It looks like this.',
            te: 'Rendu retries tho malli run cheyyi. Idi laage untundi.',
          },
          command: 'npx playwright test flaky.spec.ts --project=chromium --reporter=list --retries=2',
        },
        {
          text: {
            en: 'The same test stops and then passes, and the summary calls it flaky.',
            te: 'Ade test aagipoyi tarvatha pass avthundi, summary daanini flaky antundi.',
          },
          code: { lang: 'text', code: flakyResult },
        },
        {
          text: {
            en: 'Last, list the tests without running them. Each test is listed once for every project in your config.',
            te: 'Chivara, tests ni run cheyyakunda list cheyyi. Nee config lo prathi project ki prathi test okasari list avthundi.',
          },
          command: 'npx playwright test serial.spec.ts flaky.spec.ts --list',
        },
      ],
      expect: {
        en: 'First run: `1 failed` and `2 did not run`. After deleting the line: `1 failed` and `2 passed`. Flaky, no retries: `1 failed`, `1 passed`. With `--retries=2`: `1 flaky` and `1 passed`. The list ends with `Total: 15 tests in 2 files` when your config has the three default projects.',
        te: 'First run: `1 failed`, `2 did not run`. Line delete chesaka: `1 failed`, `2 passed`. Flaky, retries lekunda: `1 failed`, `1 passed`. `--retries=2` tho: `1 flaky`, `1 passed`. Nee config lo moodu default projects unte list `Total: 15 tests in 2 files` tho mugusthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'With `--retries=2` I see `1 failed` and no `flaky`',
            te: '`--retries=2` tho naaku `1 failed` kanipisthundi, `flaky` ledu',
          },
          fix: {
            en: 'Check that the `testInfo.retry === 0` line in the test is as pasted. A test is flaky only when a later attempt passes, and this one passes from attempt 1 onwards.',
            te: 'Test lo `testInfo.retry === 0` line paste chesinatlu undo chusuko. Tarvatha attempt pass ayite matrame test flaky, ee test attempt 1 nunchi pass avthundi.',
          },
        },
      ],
    },
  ],
});
