import { defineLesson } from '../../curriculum';
import { basketSpec } from './specs';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'UI Mode is a window for running and watching tests. It exists for the TypeScript and JavaScript test runner only. Playwright Java has no UI Mode, though it does have the Inspector and the Trace Viewer. Start it with `npx playwright test --ui`. The timeline lets you hover over a step to see the page at that moment. The eye icon turns on watch mode, so a test reruns each time you save the file. The Locator tab has a pick-locator tool: click an element on the page and it shows you a locator.',
        te: 'UI Mode tests ni run chesi chudadaniki oka window. Adi TypeScript, JavaScript test runner ki matrame undi. Playwright Java lo UI Mode ledu, kani Inspector, Trace Viewer unnayi. `npx playwright test --ui` tho start cheyyi. Timeline lo oka step meeda hover chesthe aa moment lo page kanipisthundi. Eye icon watch mode on chesthundi, so file save chesinappudalla test malli run avthundi. Locator tab lo pick-locator tool undi: page lo oka element meeda click chesthe adi meeku oka locator chupistundi.',
      },
      code: {
        lang: 'bash',
        code: `npx playwright test --ui`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'You run `npx playwright test --ui` in a project with 12 tests, and you have not clicked anything yet. Which tests are running? Does a browser window open on your screen? What does the terminal print?',
        te: '12 tests unna project lo `npx playwright test --ui` run chesav, inkaa emi click cheyyaledu. Ye tests run avthunnayi? Nee screen meeda browser window open avthunda? Terminal emi print chesthundi?',
      },
      code: { lang: 'bash', code: `npx playwright test --ui` },
      nudge: {
        en: 'Think about what a window for watching tests would do before you ask it to run anything.',
        te: 'Tests ni chudadaniki unna window, nuvvu run cheyyamani cheppakamundu emi chesthundo alochinchu.',
      },
      reveal: {
        en: '**Nothing is running.** UI Mode opens idle, with the 12 tests listed, and waits. **Run all** (F5) starts them all, and the play button beside a test starts just that one.\n\nBy default no separate browser window opens. The page appears inside the UI Mode window, as a snapshot you can hover over.\n\nThe terminal prints nothing while the window is open. It stays quiet until you close it.',
        te: '**Emi run avvadam ledu.** UI Mode idle ga open avthundi, 12 tests list ga untayi, wait chesthundi. **Run all** (F5) anni start chesthundi, test pakkana play button aa okkati start chesthundi.\n\nDefault ga vere browser window open avvadu. Page UI Mode window lone, hover cheyyagala snapshot ga kanipisthundi.\n\nWindow open ga unnanta varaku terminal emi print cheyyadu. Nuvvu close chesevaraku quiet ga untundi.',
      },
    },

    /* 3. Do: pick the tool for a Java colleague */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'UI Mode is the tool the lesson just taught, so the pull is to say yes. She has to notice two facts the question hides: the colleague is on Java, which has no UI Mode, and the failure happens on CI, so nothing running on a laptop would reproduce it. The tool that works in both cases is a trace recorded on the CI run, opened in the Trace Viewer, which Java does have.',
      prompt: {
        en: 'A colleague on a Playwright **Java** project says: "A test stops only on CI. Can I just open UI Mode and watch it?" What do you tell them?',
        te: 'Playwright **Java** project lo unna colleague antaru: "Oka test CI lo matrame aagipothundi. UI Mode open chesi chudochha?" Meeru emi cheptaru?',
      },
      options: [
        {
          label: {
            en: 'Yes, add `--ui` to the Maven command that runs the tests, and watch the failing test run',
            te: 'Avunu, tests run chese Maven command ki `--ui` add chesi, aagipoyina test run avvadam chudandi',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the first sentence of the Show step. UI Mode belongs to the TypeScript and JavaScript runner, so a Maven command has no `--ui` flag to add.',
            te: 'Daggaraki vachav — Show step modati sentence chudu. UI Mode TypeScript, JavaScript runner ki sambandham, so Maven command ki add cheyyadaniki `--ui` flag ledu.',
          },
        },
        {
          label: {
            en: 'Yes, run `npx playwright test --ui` in the Java project, and watch the failing test run',
            te: 'Avunu, Java project lo `npx playwright test --ui` run chesi, aagipoyina test run avvadam chudandi',
          },
          correct: false,
          feedback: {
            en: 'Almost — that command starts the TypeScript test runner, and it looks for TypeScript tests. It cannot run the Java ones.',
            te: 'Daggaraki vachav — aa command TypeScript test runner ni start chesthundi, adi TypeScript tests kosam vethukuthundi. Java tests ni run cheyyaledu.',
          },
        },
        {
          label: {
            en: 'Use Codegen to record the failing test again, then replay it on your laptop to see it',
            te: 'Aagipoyina test ni malli record cheyyadaniki Codegen vaadi, nee laptop lo replay chesi chudandi',
          },
          correct: false,
          feedback: {
            en: 'Almost — Codegen records what you do and writes it as code. It does not replay an existing test, and it would not show what happened on CI.',
            te: 'Daggaraki vachav — Codegen nuvvu chesindi record chesi code ga rasthundi. Unna test ni replay cheyyadu, CI lo emi jarigindo kuda chupinchadu.',
          },
        },
        {
          label: {
            en: 'No UI Mode in Java: record a trace on the CI run and open that trace in the Trace Viewer',
            te: 'Java lo UI Mode ledu: CI run lo trace record chesi, aa trace ni Trace Viewer lo open cheyyandi',
          },
          correct: true,
          feedback: {
            en: 'Java has the Trace Viewer, and it shows the panels you would use in UI Mode. It also fits the problem: the test stops on CI, and a trace records what happened there. UI Mode on a laptop would run the test somewhere it may pass.',
            te: 'Java lo Trace Viewer undi, UI Mode lo vaade panels chupistundi. Problem ki kuda saripothundi: test CI lo aagipothundi, trace akkada jarigindi record chesthundi. Laptop lo UI Mode test ni pass ayye chota run chesthundi.',
          },
        },
      ],
      hints: [
        {
          en: 'There are two facts in the question that change the answer. One is the language, and the other is where the test stops.',
          te: 'Question lo answer ni maarche rendu facts unnayi. Okati language, inkokati test ekkada aagipothundi.',
        },
        {
          en: 'Java has no UI Mode, and a laptop is not CI. Which tool works for Java, and records what happened on another machine?',
          te: 'Java lo UI Mode ledu, laptop CI kaadu. Java ki pani chese, vere machine lo jarigindi record chese tool edi?',
        },
        {
          text: {
            en: 'Record a trace on the CI run and open it in the Trace Viewer.',
            te: 'CI run lo trace record chesi Trace Viewer lo open cheyyandi.',
          },
          why: {
            en: 'The Trace Viewer is in Java too, with the same action list, call log and snapshots. A trace is recorded where the test stopped, so it shows the CI run itself.',
            te: 'Java lo kuda Trace Viewer undi, ade action list, call log, snapshots tho. Test aagipoyina chota trace record avthundi, so CI run ne chupistundi.',
          },
        },
      ],
      success: {
        en: 'UI Mode is for TypeScript, and it runs the test on your own machine. For a Java project, or for a stop that happens only on CI, the trace is the tool that fits, and it is the same set of panels.',
        te: 'UI Mode TypeScript ki, adi test ni nee machine lone run chesthundi. Java project ki, leka CI lo matrame jarige stop ki, trace ye saripoye tool, mariyu ade panels untayi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what is UI Mode good for, and which of its tools would you use first when a locator keeps missing? When would you open a trace instead?',
        te: 'Nee maatallo cheppu: UI Mode ethiki manchidi, locator miss avuthune unte daanilo ye tool modata vaadatav? Eppudu trace open chesthav?',
      },
      starter: {
        en: 'UI Mode is for… When a locator misses I…',
        te: 'UI Mode … kosam. Locator miss ayithe nenu…',
      },
      modelAnswer: {
        en: 'UI Mode is for working on a test at my own desk. I can run one test, hover along the timeline to see the page at every step, and turn on watch mode so it reruns each time I save. When a locator keeps missing, I open the Locator tab, use pick locator, click the element on the page, and compare what it gives me with what I wrote. It only exists for the TypeScript runner, so Java has nothing like it. A trace is for a run I was not there for, such as a stop on CI. It carries the same panels, but it was recorded where the test stopped.',
        te: 'UI Mode naa desk daggara test meeda pani cheyyadaniki. Oka test run chesi, timeline meeda hover chesi prathi step lo page chudochu, watch mode on chesthe save chesinappudalla malli run avthundi. Locator miss avuthune unte Locator tab open chesi, pick locator vaadi, page lo element meeda click chesi, adi ichhindi nenu rasindi tho polchi chusthanu. Adi TypeScript runner ki matrame undi, Java ki daanito saripolchedi ledu. Nenu lekunda jarigina run ki, CI lo aagipoyinatlu, trace vaadatanu. Daanilo ade panels untayi, kani test aagipoyina chota record ayindi.',
      },
      keyIdeas: [
        {
          en: 'UI Mode runs and watches tests on your own machine, and only in the TypeScript and JavaScript runner',
          te: 'UI Mode nee machine lo tests run chesi chusthundi, TypeScript, JavaScript runner lo matrame',
        },
        {
          en: 'The timeline, watch mode and pick locator are the three tools to reach for',
          te: 'Timeline, watch mode, pick locator ee moodu tools modata vaadali',
        },
        {
          en: 'A trace is for a run you were not at, like CI, and has the same panels',
          te: 'Trace nuvvu lekunda jarigina run ki, CI laaga, daanilo ade panels untayi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Open UI Mode on three small tests, run them, hover the timeline, try pick locator, and turn on watch mode. There is nothing to read in the terminal, so each step says what to look for in the window.',
        te: 'Moodu chinna tests meeda UI Mode open chesi, run chesi, timeline meeda hover chesi, pick locator try chesi, watch mode on cheyyi. Terminal lo chadavadaniki emi undadu, so prathi step window lo emi chudalo chepthundi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `basket.spec.ts` and paste this in. A passes, B and C stop on purpose.',
            te: '`tests` folder lo `basket.spec.ts` create chesi idi paste chey. A pass avthundi, B, C kavalani aagipothayi.',
          },
          code: { lang: 'ts', filename: 'tests/basket.spec.ts', code: basketSpec },
        },
        {
          text: {
            en: 'Start UI Mode. A window opens with the three tests listed and nothing run. The terminal stays quiet.',
            te: 'UI Mode start cheyyi. Window open avthundi, moodu tests list ga untayi, emi run avvavu. Terminal quiet ga untundi.',
          },
          command: 'npx playwright test --ui',
        },
        {
          text: {
            en: 'Press **Run all** (F5). Test A turns green. B and C turn red, because `retries` is 0 here.',
            te: '**Run all** (F5) nokku. Test A green avthundi. B, C red avthayi, endukante ikkada `retries` 0.',
          },
        },
        {
          text: {
            en: 'Click test C. Move the pointer along the timeline at the top: the page below it changes as you move. Click the `Expect` action and open the **Call** tab. It is the same call log as in the terminal.',
            te: 'Test C meeda click chey. Paina unna timeline meeda pointer kadapu: kinda page nuvvu kadilinatlu maruthundi. `Expect` action meeda click chesi **Call** tab open chey. Adi terminal lo unna call log ye.',
          },
        },
        {
          text: {
            en: 'Open the **Locator** tab, press the pick-locator button, and click the text `Total: 40` on the page. It shows a locator for that element. Compare it with the one in the test.',
            te: '**Locator** tab open chesi, pick-locator button nokki, page lo `Total: 40` text meeda click chey. Aa element ki oka locator chupistundi. Daanini test lo unna daanitho polchi chudu.',
          },
        },
        {
          text: {
            en: 'Hover over test A and click the eye icon, which is watch. In `basket.spec.ts`, change A\'s expected text to `Total: 41` and save. A reruns by itself and turns red. Change it back, save again, and it turns green.',
            te: 'Test A meeda hover chesi eye icon nokku, adi watch. `basket.spec.ts` lo A expected text ni `Total: 41` ki marchi save chey. A thane malli run ayyi red avthundi. Malli marchi save chesthe green avthundi.',
          },
        },
      ],
      expect: {
        en: 'A window with the three tests, nothing run until you press Run all, and a quiet terminal. After the run: A green, B and C red. Hovering the timeline changes the page. Saving the file with watch on reruns test A.',
        te: 'Moodu tests unna window, Run all nokkevaraku emi run avvadu, terminal quiet. Run tarvatha: A green, B, C red. Timeline hover chesthe page maruthundi. Watch on lo file save chesthe test A malli run avthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The window does not open, or it says the browsers are missing',
            te: 'Window open avvadam ledu, leka browsers missing antundi',
          },
          fix: {
            en: 'Run `npx playwright install chromium`, then start UI Mode again.',
            te: '`npx playwright install chromium` run chesi, malli UI Mode start cheyyi.',
          },
        },
        {
          symptom: {
            en: 'All three tests stay green, or B turns green on its own',
            te: 'Moodu tests green ga undipothunnayi, leka B thane green avthundi',
          },
          fix: {
            en: 'Your config may set `retries` above 0 for local runs. B passes on its retry. Set `retries: 0` while you try this, or read B\'s first attempt in the list.',
            te: 'Nee config local runs ki `retries` ni 0 kante ekkuva pettundochu. B retry lo pass avthundi. Idi try chese varaku `retries: 0` pettu, leka list lo B first attempt chudu.',
          },
        },
      ],
    },
  ],
});
