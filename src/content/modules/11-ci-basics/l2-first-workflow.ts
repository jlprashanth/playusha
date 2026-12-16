import { defineLesson } from '../../curriculum';
import { workflowV1 } from './specs';
import { hostDepsMessage, noBrowsersResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A workflow is a YAML file in `.github/workflows/`. It describes one pipeline. `on` says what starts it, and each job gets its own fresh Ubuntu machine. The machine is empty, so the first steps bring in your code and Node. `cache: npm` keeps npm\'s downloads between runs, so later runs start faster. `npm ci` installs the packages, and `npx playwright install --with-deps` installs the browsers. The last step runs the tests, and a step that exits with an error turns the job red.',
        te: 'Workflow ante `.github/workflows/` lo unna oka YAML file. Adi oka pipeline ni describe chesthundi. `on` daanini edi start chesthundo cheptundi, prathi job ki daani sontha fresh Ubuntu machine vasthundi. Machine khaali ga untundi, so modati steps nee code ni, Node ni techchukuntayi. `cache: npm` npm downloads ni runs madhya pettukuntundi, so taruvata runs vegam start avthayi. `npm ci` packages install chesthundi, `npx playwright install --with-deps` browsers install chesthundi. Chivari step tests run chesthundi, error tho exit ayye step job ni red chesthundi.',
      },
      code: {
        lang: 'text',
        filename: '.github/workflows/playwright.yml',
        code: `name: Playwright tests            # the name shown in the Actions tab

on:                               # what starts a run
  push:
    branches: [main]              # every push to main
  pull_request:                   # every pull request

jobs:
  test:                           # one job, called "test"
    runs-on: ubuntu-latest        # a fresh Linux machine, deleted afterwards
    timeout-minutes: 15           # stop a run that hangs
    steps:
      - uses: actions/checkout@v7 # copy your repository onto the machine

      - uses: actions/setup-node@v7
        with:
          node-version: lts/*     # install Node
          cache: npm              # keep npm's downloads between runs

      - run: npm ci               # install exactly what the lock file says

      - run: npx playwright install --with-deps chromium

      - run: npx playwright test  # an error here turns the run red`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'On a bare Linux machine, someone runs `npx playwright install chromium` with no `--with-deps`, then the tests. The test step prints this. **What does it say is missing, and what change to the install line would have prevented it?**',
        te: 'Bare Linux machine lo, evaro `--with-deps` lekunda `npx playwright install chromium` run chesi, tarvatha tests run chesaru. Test step idi print chesindi. **Edi ledani cheptundi, install line lo ye change daanini aapedi?**',
      },
      code: { lang: 'text', filename: 'the test step', code: hostDepsMessage },
      nudge: {
        en: 'Read the names in the box. They are files, not browsers. Which part of the install did not bring them?',
        te: 'Box lo unna peru chudu. Avi files, browsers kaadu. Install lo ye bhagam vaatini teeskuraledu?',
      },
      reveal: {
        en: '**Operating system libraries are missing.** Chromium is a large program. It needs files such as `libnss3` and `libasound` from the operating system. `npx playwright install` downloads the browser, but not those libraries.\n\n**The change is `--with-deps`.** It also installs the libraries with `apt`, the Linux package manager, using `sudo`. That is why it belongs in CI, where the machine is yours for one run.\n\nA machine without those libraries, such as a plain Ubuntu container, shows this box. You may also meet the raw form: `error while loading shared libraries: libnss3.so: cannot open shared object file`.',
        te: '**Operating system libraries ledu.** Chromium oka pedda program. Daaniki operating system nunchi `libnss3`, `libasound` laanti files kavali. `npx playwright install` browser ni download chesthundi, kani aa libraries ni kaadu.\n\n**Maarpu `--with-deps`.** Adi `sudo` tho, Linux package manager ayina `apt` dwara aa libraries ni kuda install chesthundi. Anduke adi CI ki saripothundi, akkada machine oka run ki nee ide.\n\nAa libraries lenti machine lo, plain Ubuntu container laanti daanilo, ee box kanipisthundi. Raw form kuda kanipinchavachu: `error while loading shared libraries: libnss3.so: cannot open shared object file`.',
      },
    },

    /* 3. Do: Firefox */
    {
      kind: 'do',
      task: 'write',
      decision:
        'The Show step installs Chromium with its libraries. This suite runs only on Firefox. She has to name the right browser and keep `--with-deps`, so the runner gets Firefox and the Linux libraries Firefox needs. Dropping the name installs every browser, dropping `--with-deps` leaves the libraries out, and `install-deps` alone downloads no browser.',
      prompt: {
        en: 'This suite runs on **Firefox** only. Write the workflow step that downloads Firefox and the Linux libraries it needs, and nothing else.',
        te: 'Ee suite **Firefox** meeda matrame run avthundi. Firefox ni, daaniki kavalsina Linux libraries ni download chese workflow step raayi, inkemi vaddu.',
      },
      context: {
        lang: 'ts',
        filename: 'playwright.config.ts',
        code: `projects: [{ name: 'firefox', use: { browserName: 'firefox' } }],`,
      },
      answerLang: 'bash',
      placeholder: '- run: …',
      check: {
        accept: [/^(?:(?:- )?name: [^\n]*\n+)?(- )?(run: )?npx playwright install (--with-deps firefox|firefox --with-deps)$/],
        almost: [
          {
            when: /install-deps/,
            say: {
              en: 'Almost — look at the command. `install-deps` adds the libraries, but it does not download Firefox. `install` with `--with-deps` does both.',
              te: 'Daggaraki vachav — command chudu. `install-deps` libraries add chesthundi, kani Firefox ni download cheyyadu. `--with-deps` tho `install` rendu chesthundi.',
            },
          },
          {
            when: /--with-deps (chromium|webkit)|(chromium|webkit) --with-deps/,
            say: {
              en: 'Almost — look at the browser name. The config has one project, and it is not that browser.',
              te: 'Daggaraki vachav — browser peru chudu. Config lo oka project undi, adi aa browser kaadu.',
            },
          },
          {
            when: /npx playwright install --with-deps$/,
            say: {
              en: 'Almost — look at the end of the line. With no name, it downloads every browser. Name the one this suite uses.',
              te: 'Daggaraki vachav — line chivara chudu. Peru lekunda, anni browsers download avthayi. Ee suite vaade daani peru raayi.',
            },
          },
          {
            when: /npx playwright install( firefox)?$/,
            say: {
              en: 'Almost — look at what the line leaves out. It downloads the browser, but a bare Linux machine also needs the libraries.',
              te: 'Daggaraki vachav — line enti vadilesindo chudu. Browser download avthundi, kani bare Linux machine ki libraries kuda kavali.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at the command again. It starts with `npx playwright install`, then a flag for the libraries, then the browser name.',
          te: 'Daggaraki vachav — command malli chudu. Adi `npx playwright install` tho start ayyi, tarvatha libraries kosam flag, tarvatha browser peru untundi.',
        },
      },
      hints: [
        {
          en: 'Two things change from the Show step: which browser the line names, and which libraries the machine needs. Check the config for the browser.',
          te: 'Show step nunchi rendu maruthayi: line ye browser peru petthundo, machine ki ye libraries kavali. Browser kosam config chudu.',
        },
        {
          en: 'The flag that also installs the Linux libraries is `--with-deps`. Put it before the browser name.',
          te: 'Linux libraries ni kuda install chese flag `--with-deps`. Daanini browser peru mundu pettu.',
        },
        {
          code: '- run: npx playwright install --with-deps firefox',
          why: {
            en: '`npx playwright install` downloads a browser, `--with-deps` adds the operating system libraries, and `firefox` limits it to the one this suite uses.',
            te: '`npx playwright install` browser ni download chesthundi, `--with-deps` operating system libraries add chesthundi, `firefox` ee suite vaade daaniki limit chesthundi.',
          },
        },
      ],
      success: {
        en: 'One browser and its libraries, nothing more. Naming the browser also keeps the install step short, because each browser is a large download.',
        te: 'Oka browser, daani libraries, inkemi ledu. Browser peru raayadam install step ni short ga unchuthundi, endukante prathi browser pedda download.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: the runner starts empty. Walk through the workflow and say what each of the first four steps puts on it, and why the tests cannot run without them.',
        te: 'Nee maatallo cheppu: runner khaali ga start avthundi. Workflow lo nadichi, modati naalugu steps daani meeda emi petthayo, avi lekunda tests enduku run avvavo cheppu.',
      },
      starter: {
        en: 'The runner has nothing, so first… then… then…',
        te: 'Runner ki emi ledu, so modata… tarvatha… tarvatha…',
      },
      modelAnswer: {
        en: 'The runner is a new machine with no project on it. `checkout` copies the repository onto it. `setup-node` installs Node, and `cache: npm` keeps npm\'s downloads between runs so later runs are quicker. `npm ci` installs the packages from the lock file. `npx playwright install --with-deps` downloads the browsers and installs the Linux libraries they need. Only then does `npx playwright test` have code, packages and a browser to run with. Each step depends on the one before it, and the first step to exit with an error stops the job.',
        te: 'Runner kotha machine, daani meeda project ledu. `checkout` repository ni daani meeda copy chesthundi. `setup-node` Node install chesthundi, `cache: npm` npm downloads ni runs madhya pettukuntundi, so taruvata runs vegam. `npm ci` lock file nunchi packages install chesthundi. `npx playwright install --with-deps` browsers ni download chesi, vaatiki kavalsina Linux libraries install chesthundi. Appude `npx playwright test` ki code, packages, browser untayi. Prathi step mundu step meeda adharapaduthundi, error tho exit ayye modati step job ni aapesthundi.',
      },
      keyIdeas: [
        {
          en: '`checkout` brings the code, because the runner starts empty',
          te: '`checkout` code ni techchukuntundi, endukante runner khaali ga start avthundi',
        },
        {
          en: '`setup-node` and `npm ci` bring Node and the packages',
          te: '`setup-node`, `npm ci` Node ni, packages ni techchukuntayi',
        },
        {
          en: '`--with-deps` brings the Linux libraries the browser needs, not just the browser',
          te: '`--with-deps` browser ne kaadu, daaniki kavalsina Linux libraries ni techchukuntundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Add the workflow to `ci-practice` and watch your first run. Then take the install line out on purpose, and see what a runner without browsers prints.',
        te: '`ci-practice` ki workflow add chesi, nee modati run chudu. Tarvatha install line ni kavalane teesi, browsers lenti runner emi print chesthundo chudu.',
      },
      steps: [
        {
          text: {
            en: 'In the `ci-practice` terminal, make the folder GitHub reads workflows from.',
            te: '`ci-practice` terminal lo, GitHub workflows chaduvu folder create chey.',
          },
          command: 'mkdir .github/workflows',
        },
        {
          text: {
            en: 'In that folder, make `playwright.yml` and paste this in. The spaces at the start of each line matter, so keep them.',
            te: 'Aa folder lo `playwright.yml` create chesi idi paste chey. Prathi line modatlo spaces mukhyam, so alage unchu.',
          },
          code: { lang: 'text', filename: '.github/workflows/playwright.yml', code: workflowV1 },
        },
        {
          text: {
            en: 'Commit it and push it.',
            te: 'Commit chesi push chey.',
          },
          command: 'git add .; git commit -m "Run the tests in GitHub Actions"; git push',
        },
        {
          text: {
            en: 'In your repository on GitHub, open the **Actions** tab and click the run called "Run the tests in GitHub Actions". Watch the steps turn green one by one. Open the last step to read the same test list you saw on your laptop.',
            te: 'GitHub lo nee repository lo **Actions** tab open chesi, "Run the tests in GitHub Actions" run meeda click chey. Steps okokkati green avvadam chudu. Chivari step open chesi, nee laptop lo chusina test list ne chaduvu.',
          },
        },
        {
          text: {
            en: 'Now take the install line out. Delete the line `- run: npx playwright install --with-deps chromium` and the blank line after it. Commit and push.',
            te: 'Ippudu install line teeseyyi. `- run: npx playwright install --with-deps chromium` line ni, daani taruvata blank line ni delete chey. Commit chesi push chey.',
          },
          command: 'git commit -am "Take the install line out"; git push',
        },
        {
          text: {
            en: 'Open the new run. The test step turns red. The message is the one shown here, from a laptop with no browsers. On the runner, the path starts with `/home/runner/.cache/ms-playwright/`.',
            te: 'Kotha run open chey. Test step red avthundi. Message ikkada chupinchina daaniti laage, browsers lenti laptop nunchi. Runner lo path `/home/runner/.cache/ms-playwright/` tho start avthundi.',
          },
          code: { lang: 'text', code: noBrowsersResult },
        },
        {
          text: {
            en: 'Put the line back by undoing that commit.',
            te: 'Aa commit ni undo chesi line ni tirigi petti.',
          },
          command: 'git revert --no-edit HEAD; git push',
        },
      ],
      expect: {
        en: 'The first run is green. The second is red at the test step, and the message says `Executable doesn\'t exist`. The third is green again.',
        te: 'Modati run green. Rendodi test step daggara red, message `Executable doesn\'t exist` antundi. Moododi malli green.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The Actions tab shows no run after the push',
            te: 'Push chesina tarvatha Actions tab lo run kanipinchadam ledu',
          },
          fix: {
            en: 'Check the path: `.github/workflows/playwright.yml`, with the dot at the start of `.github`. Check that the push reached `main`.',
            te: 'Path chusuko: `.github/workflows/playwright.yml`, `.github` modatlo dot undali. Push `main` ki cherindo chusuko.',
          },
        },
        {
          symptom: {
            en: 'GitHub says "Invalid workflow file" and names a line',
            te: 'GitHub "Invalid workflow file" ani, oka line peru cheptundi',
          },
          fix: {
            en: 'YAML is strict about spaces. Use spaces, never tabs, and keep each line indented as in the lesson. The message names the line to look at.',
            te: 'YAML spaces vishayam lo strict. Spaces vaadu, tabs vaddu, prathi line lesson lo laage indent chey. Message ye line chudalo cheptundi.',
          },
        },
        {
          symptom: {
            en: 'The `npm ci` step says it needs an existing `package-lock.json`',
            te: '`npm ci` step ki `package-lock.json` kavali antundi',
          },
          fix: {
            en: 'The lock file did not get committed. Run `git add package-lock.json`, commit it and push.',
            te: 'Lock file commit avvaledu. `git add package-lock.json` run chesi, commit chesi push chey.',
          },
        },
      ],
    },
  ],
});
