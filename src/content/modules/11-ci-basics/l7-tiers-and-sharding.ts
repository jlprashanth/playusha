import { defineLesson } from '../../curriculum';
import { taggedSpec, workflowNightly, workflowSmoke } from './specs';
import { shardNoParallelResult, shardOneResult, shardTwoResult, smokeResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Not every change needs the whole suite. Tag a small, fast set of tests `@smoke`, and run only those on every push with `--grep "@smoke"`. Run the full suite on a schedule, such as every night. Workers and shards both add parallelism, at different levels. Workers are processes on one machine, set with `workers`. A shard is a slice of the suite that one machine runs, set with `--shard=2/4`. They compose: four machines with two workers each run eight tests at once.',
        te: 'Prathi change ki motham suite avasaram ledu. Chinna, vegamga run ayye tests set ki `@smoke` tag petti, prathi push ki `--grep "@smoke"` tho aa tests ni matrame run chey. Motham suite ni schedule meeda, prathi raatri laanti daanilo run chey. Workers, shards rendu parallelism penchutayi, veru levels lo. Workers oka machine meeda unna processes, `workers` tho set avthayi. Shard ante oka machine run chese suite slice, `--shard=2/4` tho set avthundi. Avi kalisi pani chesthayi: nalugu machines, prathidaaniki rendu workers, ekkasaari enimidi tests run chesthayi.',
      },
      code: {
        lang: 'text',
        filename: 'a tag, and three ways to run',
        code: `test('a click adds one to the counter', { tag: '@smoke' }, async ({ page }) => { … });

npx playwright test --grep "@smoke"    # every push: the small set
npx playwright test                    # nightly, on one machine: everything
npx playwright test --shard=2/4        # nightly, on four machines: this one runs slice 2`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'The suite has three tests, all in one file, and `fullyParallel: true` is set. Three machines run `--shard=1/3`, `--shard=2/3` and `--shard=3/3`. **How many tests does each run?** And what changes if `fullyParallel: true` is removed?',
        te: 'Suite lo moodu tests unnayi, anni oka file lo, `fullyParallel: true` set undi. Moodu machines `--shard=1/3`, `--shard=2/3`, `--shard=3/3` run chesthayi. **Prathidi enni tests run chesthundi?** `fullyParallel: true` teesesthe emi maarthundi?',
      },
      code: { lang: 'ts', filename: 'tests/basics.spec.ts', code: taggedSpec },
      nudge: {
        en: 'A shard is a slice. Ask what the slice is made of: single tests, or whole files? What decides it?',
        te: 'Shard ante slice. Slice enti tho tayaru avthundo adugu: single tests aa, motham files aa? Adi edi decide chesthundi?',
      },
      reveal: {
        en: '**With `fullyParallel: true`, each machine runs one test.** The three tests are dealt out one each, and the output says `Running 1 test using 1 worker, shard 1 of 3`.\n\n**Without it, one machine gets everything.** Playwright then shards by file, and all three tests are in one file. Shard 1 runs all three. Shards 2 and 3 run nothing, and print nothing.\n\nSo if you shard a suite, set `fullyParallel: true`. Otherwise a few big files decide how evenly the work is shared.',
        te: '**`fullyParallel: true` unte, prathi machine oka test run chesthundi.** Moodu tests okokkati panchabadathayi, output `Running 1 test using 1 worker, shard 1 of 3` antundi.\n\n**Adi lekapothe, oka machine ki anni vasthayi.** Appudu Playwright files bati shard chesthundi, moodu tests oka file lo unnayi. Shard 1 moodu run chesthundi. Shards 2, 3 emi run cheyyavu, emi print cheyyavu.\n\nSo suite ni shard chesthe, `fullyParallel: true` pettu. Lekapothe konni pedda files pani entha samanam ga panchabaduthundo decide chesthayi.',
      },
    },

    /* 3. Do: nightly shard, skipping smoke */
    {
      kind: 'do',
      task: 'write',
      decision:
        'The Show step has two separate commands: one that keeps the smoke tests and one that takes a slice. She needs a third thing it does not show: leaving the smoke tests out. She has to join `--shard` to the opposite of `--grep`, with the right slice, because the push run already covers `@smoke`.',
      prompt: {
        en: 'The nightly run uses four machines. Every push already runs the `@smoke` tests, so the nightly run should skip them. **Write the command that machine 3 of the 4 runs.**',
        te: 'Nightly run nalugu machines vaadutundi. Prathi push already `@smoke` tests run chesthundi, so nightly run vaatini skip cheyyali. **4 lo 3vadi machine run chese command raayi.**',
      },
      answerLang: 'bash',
      placeholder: 'npx playwright test …',
      check: {
        accept: [
          /^(- )?(run: )?npx playwright test( --shard[= ]3\/4 --grep-invert[= ]'?@smoke'?| --grep-invert[= ]'?@smoke'? --shard[= ]3\/4)$/,
        ],
        almost: [
          {
            when: /--grep(?!-invert)/,
            say: {
              en: 'Almost — look at the `--grep` flag. It keeps the matching tests. This run has to leave them out, and there is a flag for the opposite.',
              te: 'Daggaraki vachav — `--grep` flag chudu. Adi match ayye tests ni unchutundi. Ee run vaatini vadilevaali, daaniki viruddham ga inko flag undi.',
            },
          },
          {
            when: /--shard[= ](?!3\/4)/,
            say: {
              en: 'Almost — look at the slice. The shard is written `machine/total`, and this is machine 3 of 4.',
              te: 'Daggaraki vachav — slice chudu. Shard `machine/total` ga raasthaaru, idi 4 lo 3vadi machine.',
            },
          },
          {
            when: /^(?![\s\S]*--grep-invert)[\s\S]*--shard[= ]3\/4/,
            say: {
              en: 'Almost — look at what the slice would run. With no `--grep-invert`, this machine also runs the `@smoke` tests that every push already ran.',
              te: 'Daggaraki vachav — slice emi run chesthundo chudu. `--grep-invert` lekapothe, prathi push already run chesina `@smoke` tests ni ee machine kuda run chesthundi.',
            },
          },
          {
            when: /^(?![\s\S]*--shard)[\s\S]*--grep-invert/,
            say: {
              en: 'Almost — look at what the machine runs. With no `--shard`, every machine would run the whole suite, not its own slice.',
              te: 'Daggaraki vachav — machine emi run chesthundo chudu. `--shard` lekapothe, prathi machine tana slice kaakunda motham suite run chesthundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at the command again. It is `npx playwright test`, then one flag for the slice and one that leaves `@smoke` out.',
          te: 'Daggaraki vachav — command malli chudu. Adi `npx playwright test`, tarvatha slice kosam oka flag, `@smoke` ni vadile inko flag.',
        },
      },
      hints: [
        {
          en: 'You need two flags together. One picks the slice for this machine. The other changes which tests are in the suite before it is sliced.',
          te: 'Neeku rendu flags kalipi kavali. Okati ee machine slice ni ennukuntundi. Inkokati slice cheyyadaniki mundu suite lo ye tests undalo maarchutundi.',
        },
        {
          en: 'The slice is `3/4`. The flag that skips tests matching a tag has the same name as `--grep`, with `-invert` added.',
          te: 'Slice `3/4`. Tag match ayye tests ni skip chese flag peru `--grep` ke, `-invert` add chesthe.',
        },
        {
          code: 'npx playwright test --shard=3/4 --grep-invert "@smoke"',
          why: {
            en: '`--grep-invert "@smoke"` removes the tagged tests, then `--shard=3/4` takes the third quarter of what is left. The quotes keep PowerShell from reading `@smoke` as a variable.',
            te: '`--grep-invert "@smoke"` tag unna tests ni teesesthundi, tarvatha `--shard=3/4` migilinavi lo moodo naalgo bhagam teesukuntundi. Quotes PowerShell `@smoke` ni variable ga chadavakunda aaputhayi.',
          },
        },
      ],
      success: {
        en: 'The tag filter runs first, and the slice is cut from what is left. That keeps the four machines evenly loaded without the smoke tests.',
        te: 'Tag filter modata run avthundi, migilinavi nunchi slice cut avthundi. Adi smoke tests lekunda nalugu machines ki samanam ga pani istundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why run a small smoke set on every push and the full suite at night? And what is the difference between workers and shards?',
        te: 'Nee maatallo cheppu: prathi push ki chinna smoke set, raatri motham suite enduku run chesthaaru? Workers, shards madhya difference enti?',
      },
      starter: {
        en: 'Every push needs an answer fast, so… A worker is… A shard is…',
        te: 'Prathi push ki answer vegam kavali, so… Worker ante… Shard ante…',
      },
      modelAnswer: {
        en: 'Every push needs an answer within minutes, or people stop waiting for it. A small `@smoke` set gives that answer on the things that must never break. The full suite is slower, so it runs on a schedule, when nobody is waiting. A worker is a process, and `workers` sets how many run at once on one machine. A shard is a slice of the suite, and `--shard=2/4` makes one machine run only the second quarter. Shards spread the suite over machines, and workers spread each slice over the cores of a machine. They compose, so four machines with two workers each run eight tests at once.',
        te: 'Prathi push ki konni nimishalalo answer kavali, lekapothe janalu daani kosam wait cheyyadam maanestharu. Chinna `@smoke` set eppudu break kaakudani vishayala meeda aa answer istundi. Motham suite nemmadi, so evaru wait cheyyani appudu schedule meeda run avthundi. Worker oka process, `workers` oka machine meeda okesari enni run avvalo set chesthundi. Shard suite slice, `--shard=2/4` oka machine ni rendo naalgo bhagam matrame run cheyyistundi. Shards suite ni machines madhya panchutayi, workers prathi slice ni machine cores madhya panchutayi. Avi kalisi pani chesthayi, so nalugu machines, prathidaaniki rendu workers, ekkasaari enimidi tests run chesthayi.',
      },
      keyIdeas: [
        {
          en: 'A small tagged set gives a fast answer on every push, and the full suite runs on a schedule',
          te: 'Chinna tagged set prathi push ki vegam answer istundi, motham suite schedule meeda run avthundi',
        },
        {
          en: 'Workers are processes on one machine, and shards are slices of the suite across machines',
          te: 'Workers oka machine meeda processes, shards machines madhya suite slices',
        },
        {
          en: 'They compose, so machines times workers is how many tests run at once',
          te: 'Avi kalisi pani chesthayi, so machines guninchi workers ekkasaari run ayye tests',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Split `ci-practice` into two tiers: a smoke workflow on every push, and a nightly workflow that shards the full suite over three machines. You start the nightly one by hand, because you do not want to wait for midnight.',
        te: '`ci-practice` ni rendu tiers ga vidadeeyyi: prathi push ki smoke workflow, motham suite ni moodu machines meeda shard chese nightly workflow. Nightly daanini hand tho start chesthav, endukante nuvvu ardharaatri varaku wait cheyyalekapovachu.',
      },
      steps: [
        {
          text: {
            en: 'Replace `tests/basics.spec.ts` with this. Two of the three tests now carry the `@smoke` tag.',
            te: '`tests/basics.spec.ts` ni idi tho replace chey. Moodu lo rendu tests ki ippudu `@smoke` tag undi.',
          },
          code: { lang: 'ts', filename: 'tests/basics.spec.ts', code: taggedSpec },
        },
        {
          text: {
            en: 'Run only the smoke set. The quotes matter in PowerShell, where a bare `@smoke` is read as a variable.',
            te: 'Smoke set ni matrame run chey. PowerShell lo quotes mukhyam, akkada quotes lekunda `@smoke` variable ga chaduvabaduthundi.',
          },
          command: 'npx playwright test --grep "@smoke"',
        },
        {
          text: {
            en: 'Two tests run. The tag is shown after each title.',
            te: 'Rendu tests run avthayi. Prathi title taruvata tag kanipisthundi.',
          },
          code: { lang: 'text', code: smokeResult },
        },
        {
          text: {
            en: 'Now run slice 1 of 3, then slice 2 of 3. Your `playwright.config.ts` from Lesson 5 has `fullyParallel: true`.',
            te: 'Ippudu 3 lo slice 1, tarvatha slice 2 run chey. Lesson 5 nunchi nee `playwright.config.ts` lo `fullyParallel: true` undi.',
          },
          command: 'npx playwright test --shard=1/3; npx playwright test --shard=2/3',
        },
        {
          text: {
            en: 'Each slice runs one test.',
            te: 'Prathi slice oka test run chesthundi.',
          },
          code: { lang: 'text', code: `${shardOneResult}\n\n${shardTwoResult}` },
        },
        {
          text: {
            en: 'An experiment. Delete the line `fullyParallel: true,` from `playwright.config.ts`, and run slice 1 of 3 again. Decide first what you expect.',
            te: 'Oka experiment. `playwright.config.ts` nunchi `fullyParallel: true,` line ni delete chesi, 3 lo slice 1 malli run chey. Mundu emi anukuntunnavo decide chesuko.',
          },
          command: 'npx playwright test --shard=1/3',
        },
        {
          text: {
            en: 'Without it, one machine gets the whole file.',
            te: 'Adi lekapothe, oka machine ki motham file vasthundi.',
          },
          code: { lang: 'text', code: shardNoParallelResult },
        },
        {
          text: {
            en: 'Put the config back.',
            te: 'Config ni tirigi petti.',
          },
          command: 'git restore playwright.config.ts',
        },
        {
          text: {
            en: 'Replace the content of `.github/workflows/playwright.yml` with the smoke workflow.',
            te: '`.github/workflows/playwright.yml` content ni smoke workflow tho replace chey.',
          },
          code: { lang: 'text', filename: '.github/workflows/playwright.yml', code: workflowSmoke },
        },
        {
          text: {
            en: 'Make `.github/workflows/nightly.yml`. The `cron` line is in UTC, so `21:00` is 2:30 in the morning in India. `workflow_dispatch` adds a button to start it by hand.',
            te: '`.github/workflows/nightly.yml` create chey. `cron` line UTC lo untundi, so `21:00` India lo tella vaaru 2:30. `workflow_dispatch` daanini hand tho start chese button add chesthundi.',
          },
          code: { lang: 'text', filename: '.github/workflows/nightly.yml', code: workflowNightly },
        },
        {
          text: {
            en: 'Commit and push. The smoke workflow runs at once, and runs two tests.',
            te: 'Commit chesi push chey. Smoke workflow ventane run avthundi, rendu tests run chesthundi.',
          },
          command: 'git add .; git commit -m "Smoke on every push, the full suite at night"; git push',
        },
        {
          text: {
            en: 'In the **Actions** tab, choose "Full suite, nightly" in the list of workflows, press **Run workflow**, and press it again in the pop-up. Three jobs start at the same time, called `full (1)`, `full (2)` and `full (3)`. Open each one and read its test step.',
            te: '**Actions** tab lo workflows list lo "Full suite, nightly" ennuko, **Run workflow** nokku, pop-up lo malli nokku. `full (1)`, `full (2)`, `full (3)` ane moodu jobs okesari start avthayi. Prathidi open chesi daani test step chaduvu.',
          },
        },
      ],
      expect: {
        en: 'The push run is green with two tests. The nightly run has three green jobs, and each one prints `shard 1 of 3`, `shard 2 of 3` or `shard 3 of 3` and runs one test.',
        te: 'Push run green, rendu tests tho. Nightly run lo moodu green jobs unnayi, prathidi `shard 1 of 3`, `shard 2 of 3` leka `shard 3 of 3` print chesi oka test run chesthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'There is no **Run workflow** button',
            te: '**Run workflow** button ledu',
          },
          fix: {
            en: 'GitHub shows it only for a workflow file on the default branch that has `workflow_dispatch`. Check that `nightly.yml` is pushed to `main`, and reload the page.',
            te: 'GitHub daanini default branch lo `workflow_dispatch` unna workflow file ki matrame chupisthundi. `nightly.yml` `main` ki push ayyindo chusi, page reload chey.',
          },
        },
        {
          symptom: {
            en: 'An upload says an artifact with that name already exists',
            te: 'Upload ki aa peru tho artifact already undi antundi',
          },
          fix: {
            en: 'Artifact names must be unique in a run. The nightly file puts the shard number in the name, `test-results-shard-${{ matrix.shard }}`. Check that you kept that part.',
            te: 'Oka run lo artifact names unique ga undali. Nightly file shard number ni peru lo petthundi, `test-results-shard-${{ matrix.shard }}`. Aa bhagam unchavo chusuko.',
          },
        },
        {
          symptom: {
            en: 'The smoke run still runs all three tests',
            te: 'Smoke run inka moodu tests run chesthundi',
          },
          fix: {
            en: 'The tags are missing. Open `tests/basics.spec.ts` and check that two tests have `{ tag: \'@smoke\' }` after the title, and that you pushed the file.',
            te: 'Tags ledu. `tests/basics.spec.ts` open chesi, rendu tests ki title taruvata `{ tag: \'@smoke\' }` undo, file push chesavo chusuko.',
          },
        },
      ],
    },
  ],
});

