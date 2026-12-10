import { defineLesson } from '../../curriculum';
import { workflowDocker } from './specs';
import { dockerMismatchMessage } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A container job runs inside a Docker image, not on the bare runner. Playwright publishes images that already hold the browsers and the Linux libraries, so there is no install step. Docker gives a container only 64MB of shared memory by default. Chromium uses shared memory heavily, so it can crash when it runs out. The Playwright docs say to run Chromium containers with `--ipc=host`. Each image holds the browsers of one Playwright version, so the tag must match the version in `package.json`.',
        te: 'Container job bare runner meeda kaakunda, oka Docker image lopala run avthundi. Playwright publish chese images lo browsers, Linux libraries already untayi, so install step avasaram ledu. Docker default ga container ki 64MB shared memory matrame istundi. Chromium shared memory ni ekkuva vaadutundi, so adi aipothe crash avvachu. Playwright docs Chromium containers ni `--ipc=host` tho run cheyyamani cheptayi. Prathi image lo oka Playwright version browsers untayi, so tag `package.json` lo version ki match avvali.',
      },
      code: {
        lang: 'text',
        filename: '.github/workflows/docker.yml',
        code: `jobs:
  test:
    runs-on: ubuntu-latest
    container:
      image: mcr.microsoft.com/playwright:v1.65.2-noble   # the same version as package.json
      options: --ipc=host                                 # shared memory for Chromium
    steps:
      - uses: actions/checkout@v7
      - run: npm ci
      - run: npx playwright test    # no install step: the browsers are in the image`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: '`package-lock.json` pins Playwright 1.65.2, so `npm ci` installs 1.65.2. The job uses the image shown here. **What does the first test print, and what does Playwright tell you to do?**',
        te: '`package-lock.json` Playwright 1.65.2 ni pin chesthundi, so `npm ci` 1.65.2 install chesthundi. Job ikkada chupinchina image vaadutundi. **Modati test emi print chesthundi, Playwright emi cheyyamantundi?**',
      },
      code: {
        lang: 'text',
        filename: '.github/workflows/docker.yml',
        code: `container:
  image: mcr.microsoft.com/playwright:v1.60.0-noble
  options: --ipc=host`,
      },
      nudge: {
        en: 'The image was built for Playwright 1.60.0, and the package is 1.65.2. Do the browsers inside the image belong to 1.65.2?',
        te: 'Image Playwright 1.60.0 kosam build chesaru, package 1.65.2. Image lopala browsers 1.65.2 ki chendinavena?',
      },
      reveal: {
        en: '**The test is red at the browser launch.** The message is `Executable doesn\'t exist at /ms-playwright/…`, and a box after it says `Looks like Playwright was just updated to 1.65.2. Please update docker image as well.` It names the `current` tag and the `required` tag.\n\nThe image holds the browsers for 1.60.0. Playwright 1.65.2 looks for its own browsers, and they are not there. Playwright reads a version note inside the image, so it can tell you the fix.\n\nPinning the tag to the package version avoids this. Update both together when you upgrade Playwright.',
        te: '**Browser launch daggara test red.** Message `Executable doesn\'t exist at /ms-playwright/…`, daani taruvata box lo `Looks like Playwright was just updated to 1.65.2. Please update docker image as well.` untundi. Adi `current` tag, `required` tag rendu cheptundi.\n\nImage lo 1.60.0 browsers unnayi. Playwright 1.65.2 tana sontha browsers kosam vethukutundi, avi akkada levu. Playwright image lopala version note chaduvutundi, so fix cheppagaladu.\n\nTag ni package version ki pin cheyyadam deenni aaputhundi. Playwright upgrade chesinappudu rendu kalipi update chey.',
      },
    },

    /* 3. Do: pick the fix */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'The Predict showed the cause: the image and the package are on different versions. Four changes are plausible, and the goal is fixed: keep Playwright 1.65.2 and keep the browsers inside the image. Downgrading the package breaks the first, adding an install step breaks the second, and `--ipc=host` is about memory and does nothing for a version mismatch. Only moving the tag fixes it.',
      prompt: {
        en: 'The job is red with the message shown here. The team keeps Playwright 1.65.2, and wants the browsers to stay inside the image. **Which change fixes it?**',
        te: 'Job ikkada chupinchina message tho red ga undi. Team Playwright 1.65.2 ni unchutundi, browsers image lopale undali anukuntundi. **Ye change daanini fix chesthundi?**',
      },
      context: { lang: 'text', filename: 'the test step', code: dockerMismatchMessage },
      options: [
        {
          label: {
            en: 'Change the image tag to `v1.65.2-noble`, the version `package-lock.json` pins.',
            te: 'Image tag ni `v1.65.2-noble` ki maarchu, `package-lock.json` pin chesina version.',
          },
          correct: true,
          feedback: {
            en: 'The message names the `required` tag, and it is the one that matches the package. The image then holds the browsers this Playwright looks for.',
            te: 'Message `required` tag peru cheptundi, adi package ki match ayye daani. Appudu image lo ee Playwright vethike browsers untayi.',
          },
        },
        {
          label: {
            en: 'Add `npx playwright install` after `npm ci`, so the job downloads the right browsers.',
            te: '`npm ci` taruvata `npx playwright install` add chey, so job sarina browsers ni download chesthundi.',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the goal. That does make the job run, but it downloads the browsers on every run, and the image was there to hold them.',
            te: 'Daggaraki vachav — goal chudu. Adi job ni run chesthundi, kani prathi run lo browsers download avthayi, vaatini pettukovadaniki ne image undi.',
          },
        },
        {
          label: {
            en: 'Change `package.json` to Playwright 1.60.0, to match the image.',
            te: '`package.json` ni Playwright 1.60.0 ki maarchu, image ki match avvadaniki.',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at what the team decided. They keep 1.65.2. That change makes the two match, and moves the tests back five versions.',
            te: 'Daggaraki vachav — team em nirnayinchindo chudu. Vaaru 1.65.2 ni unchutaaru. Aa change rendu match chesi, tests ni aidu versions venakki teesukelthundi.',
          },
        },
        {
          label: {
            en: 'Add `--ipc=host` to the container options.',
            te: 'Container options ki `--ipc=host` add chey.',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at what the flag does. `--ipc=host` gives Chromium more shared memory. The message is about two versions that differ, and memory does not change that.',
            te: 'Daggaraki vachav — flag emi chesthundo chudu. `--ipc=host` Chromium ki ekkuva shared memory istundi. Message rendu versions veru ani cheptundi, memory daanini maarchadu.',
          },
        },
      ],
      hints: [
        {
          en: 'Read the box. It shows two image names, `current` and `required`. Ask which change makes the image and the package agree, and keeps the goal.',
          te: 'Box chaduvu. Adi rendu image names chupisthundi, `current`, `required`. Ye change image, package ni agree chesi, goal ni unchutundo aalochinchu.',
        },
        {
          en: 'The team keeps 1.65.2 and keeps the browsers in the image. That rules out the replies that change the package or add a download.',
          te: 'Team 1.65.2 ni, image lo browsers ni unchutundi. Adi package maarche, download add chese replies ni teesesthundi.',
        },
        {
          text: {
            en: 'Change the image tag to `v1.65.2-noble`, the version `package-lock.json` pins.',
            te: 'Image tag ni `v1.65.2-noble` ki maarchu, `package-lock.json` pin chesina version.',
          },
          why: {
            en: 'The image has to follow the package, because each image holds the browsers of one version. Moving the tag is the only change that keeps both parts of the goal.',
            te: 'Image package ni follow avvali, endukante prathi image lo oka version browsers untayi. Tag ni maarchadam goal rendu bhagalni unche okka change.',
          },
        },
      ],
      success: {
        en: 'The image follows the package. When you upgrade Playwright, change the tag in the same commit, and the two stay together.',
        te: 'Image package ni follow avthundi. Playwright upgrade chesinappudu, tag ni same commit lo maarchu, appudu rendu kalisi untayi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why does the Docker job use `--ipc=host`, and why must the image tag match the Playwright version in `package.json`?',
        te: 'Nee maatallo cheppu: Docker job `--ipc=host` enduku vaadutundi, image tag `package.json` lo Playwright version ki enduku match avvali?',
      },
      starter: {
        en: 'Docker gives a container only… and each image holds…',
        te: 'Docker container ki kevalam… ichchi, prathi image lo…',
      },
      modelAnswer: {
        en: 'Docker gives a container only 64MB of shared memory by default. Chromium uses shared memory heavily, so under load it can run out and the page crashes. In a test run that looks like a tab closing at random. `--ipc=host` lets the container use the host\'s shared memory, and the Playwright docs recommend it for Chromium. The image tag matters because each image holds the browsers of one Playwright version. If `npm ci` installs a different version, Playwright looks for browsers that are not in the image and refuses to run. So I pin the tag to the version in `package.json`, and change both together.',
        te: 'Docker default ga container ki 64MB shared memory matrame istundi. Chromium shared memory ni ekkuva vaadutundi, so load lo adi aipoyi page crash avvachu. Test run lo adi random ga tab close ayyinatlu kanipisthundi. `--ipc=host` container ni host shared memory vaadukonistundi, Playwright docs Chromium ki daanini recommend chesthayi. Image tag mukhyam endukante prathi image lo oka Playwright version browsers untayi. `npm ci` vere version install chesthe, Playwright image lo lenti browsers kosam vethiki run avvadu. So tag ni `package.json` version ki pin chesi, rendu kalipi maarustanu.',
      },
      keyIdeas: [
        {
          en: 'Docker\'s default shared memory is 64MB, and Chromium can crash when it runs out',
          te: 'Docker default shared memory 64MB, Chromium daani aipothe crash avvachu',
        },
        {
          en: '`--ipc=host` gives the container the host\'s shared memory',
          te: '`--ipc=host` container ki host shared memory istundi',
        },
        {
          en: 'The image tag must match the Playwright version, because each image holds one version\'s browsers',
          te: 'Image tag Playwright version ki match avvali, endukante prathi image lo oka version browsers untayi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Add a second workflow that runs your suite inside the Playwright image. You do not need Docker on your laptop, because GitHub runs the container. Then break the tag on purpose.',
        te: 'Playwright image lopala nee suite ni run chese rendo workflow add chey. Nee laptop lo Docker avasaram ledu, endukante container ni GitHub run chesthundi. Tarvatha tag ni kavalane break chey.',
      },
      steps: [
        {
          text: {
            en: 'Find the Playwright version your project uses. The image tag must be this version.',
            te: 'Nee project vaade Playwright version kanuko. Image tag ee version avvali.',
          },
          command: 'npm ls @playwright/test',
        },
        {
          text: {
            en: 'Make `.github/workflows/docker.yml` and paste this in. If your version is not 1.65.2, change the tag, for example `v1.65.3-noble`.',
            te: '`.github/workflows/docker.yml` create chesi idi paste chey. Nee version 1.65.2 kaakapothe, tag maarchu, udaharanaki `v1.65.3-noble`.',
          },
          code: { lang: 'text', filename: '.github/workflows/docker.yml', code: workflowDocker },
        },
        {
          text: {
            en: 'Commit and push. In the **Actions** tab, open the run called "Playwright in Docker". The first step, "Initialize containers", pulls the image. There is no install step, and the tests pass.',
            te: 'Commit chesi push chey. **Actions** tab lo "Playwright in Docker" run open chey. Modati step "Initialize containers" image ni pull chesthundi. Install step ledu, tests pass avthayi.',
          },
          command: 'git add .; git commit -m "A job in the Playwright Docker image"; git push',
        },
        {
          text: {
            en: 'Now break the tag. In `docker.yml`, change `v1.65.2-noble` to `v1.60.0-noble`, or any older version. Commit and push.',
            te: 'Ippudu tag ni break chey. `docker.yml` lo `v1.65.2-noble` ni `v1.60.0-noble` ki, leka edaina pata version ki maarchu. Commit chesi push chey.',
          },
          command: 'git commit -am "Use an older image"; git push',
        },
        {
          text: {
            en: 'The test step turns red. Its message is built from the text in Playwright\'s own source, so yours shows your two tags. It reads like this.',
            te: 'Test step red avthundi. Daani message Playwright source lo text nunchi vasthundi, so neeku nee rendu tags kanipisthayi. Idi ilaa untundi.',
          },
          code: { lang: 'text', code: dockerMismatchMessage },
        },
        {
          text: {
            en: 'Put the tag back by undoing that commit.',
            te: 'Aa commit ni undo chesi tag ni tirigi petti.',
          },
          command: 'git revert --no-edit HEAD; git push',
        },
      ],
      expect: {
        en: 'The first Docker run is green. With the older tag, the test step is red and the message names the `current` and `required` images. After the revert it is green again.',
        te: 'Modati Docker run green. Pata tag tho test step red, message `current`, `required` images peru chebuthundi. Revert taruvata malli green.',
      },
      ifStuck: [
        {
          symptom: {
            en: '"Initialize containers" is red and says the image was not found',
            te: '"Initialize containers" red ayyi image dorakaledu antundi',
          },
          fix: {
            en: 'The tag does not exist. Check the spelling, and that the version is the one `npm ls` printed, with `v` in front and `-noble` at the end.',
            te: 'Aa tag ledu. Spelling chusuko, `npm ls` print chesina version ye ani chusuko, mundu `v`, chivara `-noble` undali.',
          },
        },
        {
          symptom: {
            en: 'With the right tag, the tests are red at the browser launch',
            te: 'Sarina tag tho kuda tests browser launch daggara red avthayi',
          },
          fix: {
            en: 'The tag and the installed version differ by a patch number. Run `npm ls @playwright/test` again and use exactly that version.',
            te: 'Tag, install ayina version patch number tho veru. `npm ls @playwright/test` malli run chesi exact ga aa version vaadu.',
          },
        },
      ],
    },
  ],
});
