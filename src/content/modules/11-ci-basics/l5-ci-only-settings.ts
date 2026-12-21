import { defineLesson } from '../../curriculum';
import { configV2, configInverted, deadSpec } from './specs';
import { deadResult, onlyCIResult, onlyLocalResult, retriesListing, retriesResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'CI is a different place from your laptop. Nobody is watching it, so it needs different settings. Every CI system sets the `CI` environment variable, so one config can serve both places. `retries: 2` and `trace: \'on-first-retry\'` give a red test a trace, and a flaky one a warning. `forbidOnly` turns a stray `test.only` into a red build. `maxFailures` stops the run once enough tests are red, so a dead environment does not burn forty minutes.',
        te: 'CI nee laptop kante veru chota. Daanini evaru chudatam ledu, so daaniki veru settings kavali. Prathi CI system `CI` environment variable ni set chesthundi, so oka config rendu chotlaki saripothundi. `retries: 2`, `trace: \'on-first-retry\'` red test ki trace ni, flaky test ki warning ni istayi. `forbidOnly` marchipoyina `test.only` ni red build ga marchesthundi. `maxFailures` chaala tests red ayyaka run ni aapesthundi, so dead environment nalabhai nimishalu kaalchadu.',
      },
      code: {
        lang: 'ts',
        filename: 'playwright.config.ts',
        code: `const inCI = !!process.env.CI;      // GitHub Actions sets CI=true

export default defineConfig({
  forbidOnly: inCI,                 // a leftover test.only turns the build red
  retries: inCI ? 2 : 0,            // two retries in CI, none on your laptop
  maxFailures: inCI ? 5 : 0,        // stop after 5 red tests, 0 means no limit
  use: { trace: 'on-first-retry' }, // record a trace when a test is retried
});`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'The server for these tests is not running, so every `goto` is refused. CI has `retries: 2`, `maxFailures: 5` and one worker. **How many tests are reported red, and how many never run?** Count the retries too.',
        te: 'Ee tests server run avvatam ledu, so prathi `goto` refuse avthundi. CI lo `retries: 2`, `maxFailures: 5`, oka worker unnayi. **Enni tests red ga report avthayi, enni asalu run avvavu?** Retries kuda lekkapettu.',
      },
      code: {
        lang: 'ts',
        filename: 'tests/dead.spec.ts',
        code: deadSpec,
      },
      nudge: {
        en: 'Does `maxFailures` count each attempt, or each test? Work out how many tests are red when the run stops.',
        te: '`maxFailures` prathi attempt ni lekkistunda, prathi test ni lekkistunda? Run aagipoyinappudu enni tests red o lekkaveyyi.',
      },
      reveal: {
        en: '**Five are red, and three never run.** Each red test runs three times: once, and two retries. That is 15 runs before the stop, and the three tests after it do not start.\n\nThe run says `Testing stopped early after 5 maximum allowed failures.` The summary has a line about one error that is not part of any test. That line is the stop message.\n\nWithout `maxFailures`, all eight tests would use their three attempts. In a suite of hundreds, each waiting on a dead server, that is how a run takes forty minutes to say one thing.',
        te: '**Ayidu red, moodu asalu run avvavu.** Prathi red test moodu saarlu run avthundi: okasaari, rendu retries. Aagadaniki mundu 15 runs, daani taruvata moodu tests start avvavu.\n\nRun `Testing stopped early after 5 maximum allowed failures.` antundi. Summary lo e test lonidi kani oka error gurinchi oka line untundi. Aa line stop message.\n\n`maxFailures` lekapothe, anni enimidi tests moodu attempts vaaduthayi. Veelalo tests unna suite lo, prathidi dead server kosam wait chesthe, oka run oka vishayam cheppadaniki nalabhai nimishalu paduthundi.',
      },
    },

    /* 3. Do: both settings are the other way round */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'The Show step has the correct settings. Here two of them are the other way round, and only one of them is in the symptom. She has to read the symptom, find the retries line, and then notice that `forbidOnly` is reversed too, which no symptom mentions. Fixing only the retries leaves the `.only` guard off in CI and on locally.',
      prompt: {
        en: 'This config has two settings the other way round. Fix both. The `inCI` line stays as it is.',
        te: 'Ee config lo rendu settings tirigipoyayi. Rendu fix chey. `inCI` line alage undali.',
      },
      context: {
        lang: 'text',
        filename: 'what the team sees',
        code: `On my laptop, a red test is retried twice and takes 15 seconds to tell me.
In CI, the same red test is reported at once, and there is never a trace.`,
      },
      buggy: { lang: 'ts', code: configInverted },
      check: {
        accept: [
          /^(?=[\s\S]*forbidOnly: (?:inCI|!!process\.env\.CI|process\.env\.CI|Boolean\((?:process\.env\.CI|inCI)\))(?: \? true : false)?(?:,|\n|$))(?=[\s\S]*retries: (?:inCI|!!process\.env\.CI|process\.env\.CI|Boolean\((?:process\.env\.CI|inCI)\)) \? 2 : 0(?:,|\n|$))/,
        ],
        almost: [
          {
            when: /forbidOnly: !(?:inCI|process\.env\.CI)/,
            say: {
              en: 'Almost — look at `forbidOnly`. As written, it is on for your laptop and off in CI. It should guard the place where nobody is watching.',
              te: 'Daggaraki vachav — `forbidOnly` chudu. Ippudu adi nee laptop lo on, CI lo off. Evaru chudani chota daanini kaapaadali.',
            },
          },
          {
            when: /retries: (?:inCI|!!process\.env\.CI|process\.env\.CI) \? 0 : 2/,
            say: {
              en: 'Almost — look at `retries`. The symptom says your laptop retries and CI does not. Swap the two numbers.',
              te: 'Daggaraki vachav — `retries` chudu. Symptom nee laptop retry chesthundi, CI cheyyadu antundi. Rendu numbers ni maarchu.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at both lines again. `forbidOnly` and `retries` each need `inCI` on the side that means "in CI".',
          te: 'Daggaraki vachav — rendu lines malli chudu. `forbidOnly`, `retries` prathidaaniki "CI lo" ani ardham vachche vaipu `inCI` undali.',
        },
      },
      hints: [
        {
          en: 'Start with the symptom. Which setting makes a laptop retry, and which should do that only in CI? Then check the other line for the same mistake.',
          te: 'Symptom tho start chey. Ye setting laptop ni retry chesthundi, adi CI lo matrame cheyyali. Tarvatha inko line lo kuda adi ade pani chesindo chudu.',
        },
        {
          en: '`retries: inCI ? 2 : 0` means two retries in CI, none locally. `forbidOnly` should be `true` in CI, so it takes `inCI` itself.',
          te: '`retries: inCI ? 2 : 0` ante CI lo rendu retries, local lo levu. `forbidOnly` CI lo `true` avvali, so adi `inCI` ne teesukuntundi.',
        },
        {
          code: `const inCI = !!process.env.CI;

export default defineConfig({
  forbidOnly: inCI,
  retries: inCI ? 2 : 0,
  use: { trace: 'on-first-retry' },
});`,
          why: {
            en: '`forbidOnly: inCI` is true only in CI. `retries: inCI ? 2 : 0` gives two retries in CI and none on your laptop. With a retry, `on-first-retry` has a first retry to record.',
            te: '`forbidOnly: inCI` CI lo matrame true. `retries: inCI ? 2 : 0` CI lo rendu retries, nee laptop lo levu. Retry unte, `on-first-retry` ki record cheyyadaniki modati retry untundi.',
          },
        },
      ],
      success: {
        en: 'Both settings now apply in CI. Locally a red test reports at once, because there are no retries. A trace needs a retry to record on, so CI is where `on-first-retry` records.',
        te: 'Rendu settings ippudu CI lo apply avthayi. Local lo red test ventane report avthundi, endukante retries levu. Trace record avvadaniki retry kavali, so `on-first-retry` CI lo record chesthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why are retries off on your laptop and on in CI? What do `forbidOnly` and `maxFailures` protect you from?',
        te: 'Nee maatallo cheppu: retries nee laptop lo enduku off, CI lo enduku on? `forbidOnly`, `maxFailures` neeku emi nunchi kaapaduthayi?',
      },
      starter: {
        en: 'On my laptop I want… In CI nobody is watching, so…',
        te: 'Nee laptop lo naaku kavalsindi… CI lo evaru chudaru, so…',
      },
      modelAnswer: {
        en: 'On my laptop I want a red test to tell me at once, and I am there to look. In CI nobody is watching. A retry gives a flaky test another chance, and `trace: \'on-first-retry\'` records the evidence the first time it is retried. A test that passes on retry is reported as flaky, so the problem is not hidden. `forbidOnly` turns a forgotten `test.only` into a red build. Without it, the suite runs one test, passes, and the rest is silently skipped. `maxFailures` stops a run once enough tests are red, so a dead environment gives a quick answer, not forty minutes of waiting.',
        te: 'Nee laptop lo red test ventane cheppali, nenu chudataniki akkade untanu. CI lo evaru chudaru. Retry flaky test ki inko chance istundi, `trace: \'on-first-retry\'` modatisaari retry ayinappudu evidence record chesthundi. Retry lo pass ayye test flaky ga report avthundi, so samasya dachipodu. `forbidOnly` marchipoyina `test.only` ni red build chesthundi. Adi lekapothe, suite oka test run chesi, pass ayyi, migilinavi chappudu lekunda skip avthayi. `maxFailures` chaala tests red ayyaka run ni aapesthundi, so dead environment tvaraga answer istundi, nalabhai nimishala wait kaadu.',
      },
      keyIdeas: [
        {
          en: 'Retries and traces are for CI, where nobody watches. Locally you want red at once',
          te: 'Retries, traces CI kosam, akkada evaru chudaru. Local lo red ventane kavali',
        },
        {
          en: '`forbidOnly` stops a stray `test.only` from silently skipping the rest of the suite',
          te: '`forbidOnly` marchipoyina `test.only` migilina suite ni chappudu lekunda skip cheyyakunda aaputhundi',
        },
        {
          en: '`maxFailures` makes a dead environment fail fast instead of burning minutes',
          te: '`maxFailures` dead environment ni nimishalu kaalchakunda tvaraga red chesthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Put the CI settings in `ci-practice`. Then pretend to be CI by setting the `CI` variable in your terminal, and watch each setting bite.',
        te: '`ci-practice` lo CI settings pettu. Tarvatha nee terminal lo `CI` variable set chesi CI laaga natinchi, prathi setting ela pani chesthundo chudu.',
      },
      steps: [
        {
          text: {
            en: 'Replace `playwright.config.ts` with this.',
            te: '`playwright.config.ts` ni idi tho replace chey.',
          },
          code: { lang: 'ts', filename: 'playwright.config.ts', code: configV2 },
        },
        {
          text: {
            en: 'In `tests/basics.spec.ts`, change `test(\'a click adds one to the counter\'` to `test.only(\'a click adds one to the counter\'`. Run the suite on your laptop.',
            te: '`tests/basics.spec.ts` lo `test(\'a click adds one to the counter\'` ni `test.only(\'a click adds one to the counter\'` ki maarchu. Suite ni nee laptop lo run chey.',
          },
          command: 'npx playwright test',
        },
        {
          text: {
            en: 'One test runs and passes, and the other two are skipped without a word.',
            te: 'Oka test run ayyi pass avthundi, migilina rendu oka maata lekunda skip avthayi.',
          },
          code: { lang: 'text', code: onlyLocalResult },
        },
        {
          text: {
            en: 'Now run it as CI would. This sets `CI` for your terminal, so every later command in this window sees it.',
            te: 'Ippudu CI laaga run chey. Idi nee terminal ki `CI` set chesthundi, so ee window lo taruvata prathi command daanini chusthundi.',
          },
          command: '$env:CI = "1"; npx playwright test',
        },
        {
          text: {
            en: 'Nothing runs. The build is red before the first test starts.',
            te: 'Emi run avvadu. Modati test start avvaka mundu ne build red.',
          },
          code: { lang: 'text', code: onlyCIResult },
        },
        {
          text: {
            en: 'Take `.only` out. Then, in the same test, change `toHaveText(\'1\')` to `toHaveText(\'2\')` and run again. `CI` is still set.',
            te: '`.only` teeseyyi. Tarvatha aa test lo `toHaveText(\'1\')` ni `toHaveText(\'2\')` ki maarchi malli run chey. `CI` inka set ayye undi.',
          },
          command: 'npx playwright test',
        },
        {
          text: {
            en: 'The red test runs three times. The error blocks are cut here, because each attempt prints the same one.',
            te: 'Red test moodu saarlu run avthundi. Prathi attempt same error print chesthundi, so error blocks ikkada cut chesam.',
          },
          code: { lang: 'text', code: retriesResult },
        },
        {
          text: {
            en: 'List what Playwright wrote. Only the first retry holds a `trace.zip`.',
            te: 'Playwright em rasindo list chey. Modati retry lo matrame `trace.zip` untundi.',
          },
          command: 'Get-ChildItem test-results -Recurse -Name',
        },
        {
          text: {
            en: 'It looks like this.',
            te: 'Idi ilaa untundi.',
          },
          code: { lang: 'text', code: retriesListing },
        },
        {
          text: {
            en: 'Now make a dead environment. Add `tests/dead.spec.ts` with this. Its tests need a server that nobody started.',
            te: 'Ippudu dead environment create chey. Idi tho `tests/dead.spec.ts` add chey. Daani tests evaru start cheyyani server kavali.',
          },
          code: { lang: 'ts', filename: 'tests/dead.spec.ts', code: deadSpec },
        },
        {
          text: {
            en: 'Put `basics.spec.ts` back as it was. Then run only the dead tests, with one worker, so the count matches the lesson. `CI` is still set.',
            te: '`basics.spec.ts` ni munupati laage tirigi petti. Tarvatha dead tests ni matrame oka worker tho run chey, so count lesson laage untundi. `CI` inka set ayye undi.',
          },
          command: 'git restore tests/basics.spec.ts; npx playwright test tests/dead.spec.ts --workers=1 --reporter=list',
        },
        {
          text: {
            en: 'The run stops after five red tests. The error blocks are cut here too.',
            te: 'Run ayidu red tests taruvata aagipothundi. Ikkada kuda error blocks cut chesam.',
          },
          code: { lang: 'text', code: deadResult },
        },
        {
          text: {
            en: 'Clean up: delete the dead tests, turn `CI` off in this terminal, and push the config.',
            te: 'Clean up: dead tests delete chesi, ee terminal lo `CI` off chesi, config ni push chey.',
          },
          command: 'Remove-Item tests/dead.spec.ts; Remove-Item Env:CI; git add playwright.config.ts; git commit -m "Settings that only apply in CI"; git push',
        },
      ],
      expect: {
        en: 'On your laptop `.only` runs one test. With `CI` set, it stops with `item focused with \'.only\' is not allowed`. The red test runs three times, and only the first retry has a trace. The dead run stops after 5.',
        te: 'Nee laptop lo `.only` oka test run chesthundi. `CI` set chesthe, `item focused with \'.only\' is not allowed` tho aagipothundi. Red test moodu saarlu run avthundi, modati retry ki matrame trace untundi. Dead run 5 taruvata aagipothundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'PowerShell says `$env:` is not recognised, or you are on macOS, Linux or cmd',
            te: 'PowerShell `$env:` recognise cheyyadam ledu antundi, leka nuvvu macOS, Linux, cmd lo unnav',
          },
          fix: {
            en: 'Use `CI=1 npx playwright test` in macOS or Linux. In cmd, use `set CI=1`, then the command. To switch it off, use `unset CI` or `set CI=`.',
            te: 'macOS, Linux lo `CI=1 npx playwright test` vaadu. cmd lo `set CI=1` tarvatha command. Off cheyyadaniki `unset CI` leka `set CI=` vaadu.',
          },
        },
        {
          symptom: {
            en: 'The retries run shows `1 flaky` or `1 passed`, not `1 failed`',
            te: 'Retries run `1 failed` kaaka `1 flaky` leka `1 passed` chupisthundi',
          },
          fix: {
            en: 'The test is green. Check that you changed `toHaveText(\'1\')` to `toHaveText(\'2\')` and saved the file, and that `CI` is set in this terminal.',
            te: 'Test green. `toHaveText(\'1\')` ni `toHaveText(\'2\')` ki maarchi file save chesavo, ee terminal lo `CI` set undo chusuko.',
          },
        },
      ],
    },
  ],
});
