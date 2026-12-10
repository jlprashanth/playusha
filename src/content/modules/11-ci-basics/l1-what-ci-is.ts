import { defineLesson } from '../../curriculum';
import { basicsSpec, configV1, gitignoreFile } from './specs';
import { localPassed } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'CI means continuous integration. A machine runs your tests on every change, and nobody has to ask it to. It starts as a fresh computer, runs the steps you wrote, and shows the result to the whole team. A suite that only runs on your laptop is easy to forget. It rots: the app changes, tests break, and nobody notices. A suite in CI cannot be forgotten, because every push and every pull request runs it.',
        te: 'CI ante continuous integration. Prathi change ki oka machine mee tests ni run chesthundi, evaru adagakkarledu. Adi fresh computer laaga start ayyi, nuvvu raasina steps run chesi, result ni motham team ki chupisthundi. Nee laptop lo matrame run ayye suite ni marchipovadam easy. Adi rot avthundi: app maaruthundi, tests break avthayi, evariki teliyadu. CI lo unna suite ni marchipolemu, endukante prathi push, prathi pull request daanini run chesthayi.',
      },
      code: {
        lang: 'text',
        filename: 'what happens after a push',
        code: `you push a change
  → GitHub starts a fresh machine
  → the machine runs your tests
  → the result shows on the pull request, for everyone`,
      },
      selenium: {
        java: {
          lang: 'text',
          filename: 'Jenkinsfile',
          code: `stage('Test') {
  steps { sh 'mvn test' }   // a Jenkins server your team looks after
}`,
        },
        playwright: {
          lang: 'text',
          filename: '.github/workflows/playwright.yml',
          code: `steps:
  - run: npx playwright test   # a machine GitHub starts and throws away`,
        },
        note: {
          en: 'Jenkins runs the job on a server your team keeps alive. GitHub Actions starts a new machine for each run and deletes it afterwards. The idea is the same in both: a command runs on every change.',
          te: 'Jenkins job ni mee team maintain chese server meeda run chesthundi. GitHub Actions prathi run ki kotha machine start chesi, tarvatha delete chesthundi. Idea rendu chotla ade: prathi change ki oka command run avthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A team has 120 Playwright tests. Meena runs them by hand before each release. Look at the calendar. **What does Meena see in week 12?** Name two reasons the suite is worth less than it was in week 1.',
        te: 'Oka team ki 120 Playwright tests unnayi. Prathi release mundu Meena vaatini hand tho run chesthundi. Calendar chudu. **Week 12 lo Meena ki emi kanipisthundi?** Week 1 kante ee suite viluva enduku takkuva ayyindo rendu karanalu cheppu.',
      },
      code: {
        lang: 'text',
        filename: 'the team calendar',
        code: `Week 1    Meena runs the suite before the release. All 120 pass.
Week 6    The login page gets a new button. Nobody runs the suite.
Week 9    The checkout page is redesigned. Nobody runs the suite.
Week 12   Release day. Meena runs the suite.`,
      },
      nudge: {
        en: 'Two pages changed while nobody was looking. What would a test for each of them do now?',
        te: 'Evaru chudakunda rendu pages maarayi. Aa rendu pages tests ippudu emi chesthayi?',
      },
      reveal: {
        en: '**Many tests are red, and Meena cannot tell why.** Some are real bugs from week 6 or 9. Some are tests that nobody updated after the pages changed.\n\n**The first reason: the bad news comes late.** A bug from week 6 is found in week 12, with six weeks of other changes on top of it. Finding the cause now takes far longer.\n\n**The second reason: the suite loses trust.** When 30 tests are red, the team stops believing any red test. Someone skips them, and the release goes out.\n\nCI would have run the suite on the week 6 change. The red test would have appeared on the pull request that caused it.',
        te: '**Chaala tests red lo untayi, Meena ki enduko teliyadu.** Konni week 6 leka 9 nunchi vachina asalu bugs. Konni pages maarina tarvatha evaru update cheyyani tests.\n\n**Modati karanam: bad news late ga vasthundi.** Week 6 bug week 12 lo dorukuthundi, daani meeda aaru weeks changes untayi. Cause kanukkovadam chaala time paduthundi.\n\n**Rendo karanam: suite meeda trust pothundi.** 30 tests red unte, team e red test ni kuda nammadu. Evaro vaatini skip chesthaaru, release velthundi.\n\nCI week 6 change meeda suite ni run chesedi. Red test, daanini tecchina pull request meeda kanipinchedi.',
      },
    },

    /* 3. Do: which setup is CI */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'The Show step gave the idea: a machine runs the tests on every change, automatically, and the result is visible to the team. She has to test four setups against all three parts. Each wrong one passes two parts and fails one: the Friday run is manual, the nightly script is one person\'s machine, and the pre-push hook is private to each laptop and can be skipped.',
      prompt: {
        en: 'Four teams all say "we have CI". **Which one does?** Check each against the three parts: every change, automatic, and visible to the whole team.',
        te: 'Naalugu teams anni "maaku CI undi" antunnayi. **Ye team ki nijanga undi?** Prathi daanini moodu bhagalatho check chey: prathi change, automatic, motham team ki kanipinchadam.',
      },
      context: {
        lang: 'text',
        filename: 'four teams',
        code: `Team A   Meena runs the suite on her laptop every Friday and posts the result in chat.
Team B   A script on Ravi's desktop runs the suite every night and emails Ravi.
Team C   A file in the repo starts the suite on every push and pull request. The result shows on the pull request.
Team D   A pre-push hook runs the suite on each developer's laptop before a push.`,
      },
      options: [
        {
          label: { en: 'Team A', te: 'Team A' },
          correct: false,
          feedback: {
            en: 'Almost — look at the first two parts. Meena starts it by hand, once a week. Six days of changes go in before anyone runs the suite.',
            te: 'Daggaraki vachav — modati rendu bhagalu chudu. Meena hand tho, vaaraniki okasaari start chesthundi. Suite run avvadaniki mundu aaru rojula changes velthayi.',
          },
        },
        {
          label: { en: 'Team B', te: 'Team B' },
          correct: false,
          feedback: {
            en: 'Almost — look at the last part. It is automatic, but one machine runs it and one person sees the result. The team does not see it on their pull requests.',
            te: 'Daggaraki vachav — chivari bhagam chudu. Adi automatic, kani oka machine run chesthundi, oka manishi ki matrame result kanipisthundi. Team ki vaari pull requests meeda kanipinchadu.',
          },
        },
        {
          label: { en: 'Team C', te: 'Team C' },
          correct: true,
          feedback: {
            en: 'Every change starts it, nobody has to ask, and the result sits on the pull request where the whole team reads it. That is CI.',
            te: 'Prathi change daanini start chesthundi, evaru adagakkarledu, result pull request meeda motham team chaduvutharu. Adi CI.',
          },
        },
        {
          label: { en: 'Team D', te: 'Team D' },
          correct: false,
          feedback: {
            en: 'Almost — look at who sees it and who controls it. It runs on each laptop, nobody else sees the result, and `git push --no-verify` skips it.',
            te: 'Daggaraki vachav — evariki kanipisthundo, evaru control chesthaaro chudu. Adi prathi laptop lo run avthundi, result inkevariki kanipinchadu, `git push --no-verify` daanini skip chesthundi.',
          },
        },
      ],
      hints: [
        {
          en: 'Take the three parts one by one: every change, automatic, visible to the whole team. Find the team that has all three.',
          te: 'Moodu bhagalni okokkati teesuko: prathi change, automatic, motham team ki kanipinchadam. Moodu unna team ni kanuko.',
        },
        {
          en: 'Teams A, B and D each have two parts and miss one. Ask for each: who starts it, how often, and who sees the result?',
          te: 'Teams A, B, D ki prathi daaniki rendu bhagalu unnayi, okati ledu. Prathi daaniki adugu: evaru start chesthaaru, entha tarachu, result evariki kanipisthundi?',
        },
        {
          text: { en: 'Team C.', te: 'Team C.' },
          why: {
            en: 'Only Team C has all three parts. A starts by hand, B shows the result to one person, and D runs privately on each laptop.',
            te: 'Moodu bhagalu Team C ki matrame unnayi. A hand tho start chesthundi, B result ni oka manishi ki chupisthundi, D prathi laptop lo private ga run avthundi.',
          },
        },
      ],
      success: {
        en: 'CI is three things together: it runs on every change, it starts itself, and the result is public to the team.',
        te: 'CI moodu vishayalu kalipi: prathi change ki run avthundi, daanantata adi start avthundi, result team andariki kanipisthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what is CI, and why is a suite that only runs on one laptop worth so little? Use the calendar from the Predict step.',
        te: 'Nee maatallo cheppu: CI ante enti, oka laptop lo matrame run ayye suite viluva enduku takkuva? Predict lo calendar vaadu.',
      },
      starter: {
        en: 'CI runs the tests on every change, so… without it…',
        te: 'CI prathi change ki tests run chesthundi, so… adi lekapothe…',
      },
      modelAnswer: {
        en: 'CI means a machine runs the tests on every push and pull request, by itself, and the whole team sees the result. A suite that runs only when someone remembers goes stale. In the calendar, the login and checkout changes broke tests, and nobody knew for six weeks. By then the bugs were buried, and so many tests were red that the team stopped trusting red. With CI, the red test shows up on the pull request that broke it, the same day, when the cause is one small change.',
        te: 'CI ante prathi push, pull request ki oka machine tests ni thaane run chesi, motham team ki result chupinchadam. Evaro gurthu techukunnappude run ayye suite pata paduthundi. Calendar lo, login, checkout changes tests ni break chesayi, aaru weeks evariki teliyaledu. Appatiki bugs lopala paathukupoyayi, chaala tests red ga undi team red ni nammadam maanesindi. CI unte, red test daanini break chesina pull request meeda, aa roje kanipisthundi, appudu cause oka chinna change.',
      },
      keyIdeas: [
        {
          en: 'A machine runs the tests on every change, automatically',
          te: 'Prathi change ki oka machine automatic ga tests run chesthundi',
        },
        {
          en: 'The result is visible to the whole team, on the pull request',
          te: 'Result motham team ki, pull request meeda kanipisthundi',
        },
        {
          en: 'A suite nobody runs rots, and bad news that comes late costs more',
          te: 'Evaru run cheyyani suite rot avthundi, late ga vachche bad news ki ekkuva kharchu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'You build one small project for the whole module, and push it to a public GitHub repository. Its tests need no website, so a run depends on nothing outside the repo. At the end, GitHub has your suite and runs nothing.',
        te: 'Ee module antha oka chinna project build chesi, public GitHub repository ki push chesthav. Daani tests ki website avasaram ledu, so run repo bayata emi meeda adharapadadu. Chivarlo, GitHub lo nee suite untundi, kani emi run avvadu.',
      },
      steps: [
        {
          text: {
            en: 'Make a new folder for this module, away from your other projects, and open it in VS Code. Run this in the folder where you keep your projects.',
            te: 'Ee module kosam kotha folder create chesi, nee migilina projects nunchi veru ga, VS Code lo open chey. Nee projects unna folder lo idi run cheyyi.',
          },
          command: 'mkdir ci-practice; cd ci-practice; code .',
        },
        {
          text: {
            en: 'In the terminal of the new VS Code window, create the project, install Playwright and download Chromium.',
            te: 'Kotha VS Code window terminal lo, project create chesi, Playwright install chesi, Chromium download chey.',
          },
          command: 'npm init -y; npm install -D @playwright/test; npx playwright install chromium',
        },
        {
          text: {
            en: 'Make `.gitignore`. It keeps downloaded packages and run results out of the repository.',
            te: '`.gitignore` create chey. Download chesina packages, run results repository lo rakunda adi aaputhundi.',
          },
          code: { lang: 'text', filename: '.gitignore', code: gitignoreFile },
        },
        {
          text: {
            en: 'Make `playwright.config.ts`.',
            te: '`playwright.config.ts` create chey.',
          },
          code: { lang: 'ts', filename: 'playwright.config.ts', code: configV1 },
        },
        {
          text: {
            en: 'Make a `tests` folder, and in it `basics.spec.ts`. Each test builds its own page with `page.setContent`, so nothing outside the file is needed.',
            te: '`tests` folder create chesi, daanilo `basics.spec.ts` create chey. Prathi test tana page ni `page.setContent` tho build chesukuntundi, so file bayata emi avasaram ledu.',
          },
          code: { lang: 'ts', filename: 'tests/basics.spec.ts', code: basicsSpec },
        },
        {
          text: {
            en: 'Run the suite on your laptop. All three should pass.',
            te: 'Suite ni nee laptop lo run cheyyi. Moodu pass avvali.',
          },
          command: 'npx playwright test',
        },
        {
          text: {
            en: 'It looks like this. The lines can come in a different order, because the tests run at the same time.',
            te: 'Idi ilaa untundi. Tests okesari run avthayi, so lines vere order lo raavachu.',
          },
          code: { lang: 'text', code: localPassed },
        },
        {
          text: {
            en: 'Put the project in a git repository and make the first commit.',
            te: 'Project ni git repository lo petti, modati commit chey.',
          },
          command: 'git init; git add .; git commit -m "A small suite"; git branch -M main',
        },
        {
          text: {
            en: 'On github.com, choose New repository. Name it `ci-practice`, choose **Public**, leave "Add a README" unticked, and press Create repository. A public repository can use GitHub Actions for free.',
            te: 'github.com lo New repository ennuko. Daaniki `ci-practice` ani peru petti, **Public** ennuko, "Add a README" tick cheyyakunda, Create repository nokku. Public repository GitHub Actions ni free ga vaadukovachu.',
          },
        },
        {
          text: {
            en: 'GitHub now shows the commands for an existing project. Run the `git remote add origin …` line and the `git push -u origin main` line from that page, in your terminal.',
            te: 'GitHub ippudu existing project kosam commands chupisthundi. Aa page lo `git remote add origin …` line, `git push -u origin main` line nee terminal lo run cheyyi.',
          },
        },
        {
          text: {
            en: 'Open the **Actions** tab of your new repository. It offers to set up a workflow, and there are no runs. Your suite is on GitHub, and nothing runs it. That is the gap the next lessons close.',
            te: 'Nee kotha repository **Actions** tab open chey. Adi workflow set up cheyyamani adugutundi, runs emi levu. Nee suite GitHub lo undi, kani daanini emi run cheyyadam ledu. Ee gap ni taruvata lessons close chesthayi.',
          },
        },
      ],
      expect: {
        en: 'Three tests pass on your laptop, your code is on GitHub, and the Actions tab shows no runs.',
        te: 'Nee laptop lo moodu tests pass avthayi, nee code GitHub lo untundi, Actions tab lo runs emi undavu.',
      },
      ifStuck: [
        {
          symptom: {
            en: '`git push` asks you to sign in, or a browser window opens',
            te: '`git push` sign in cheyyamani adugutundi, leka browser window open avthundi',
          },
          fix: {
            en: 'Git for Windows signs you in to GitHub through the browser the first time. Approve it there, and the push carries on.',
            te: 'Git for Windows modatisaari browser dwara GitHub lo sign in chesthundi. Akkada approve chey, push munduku velthundi.',
          },
        },
        {
          symptom: {
            en: 'The terminal says `remote origin already exists`',
            te: 'Terminal `remote origin already exists` antundi',
          },
          fix: {
            en: 'An earlier try added it with a different address. Run `git remote set-url origin` with the address GitHub shows, then push again.',
            te: 'Mundu try lo vere address tho add ayindi. GitHub chupinche address tho `git remote set-url origin` run chesi, malli push chey.',
          },
        },
        {
          symptom: {
            en: 'The terminal says `git` is not recognised',
            te: 'Terminal `git` recognise cheyyadam ledu antundi',
          },
          fix: {
            en: 'Git is not installed, or the terminal was open before you installed it. Install Git for Windows, close VS Code, open it again and retry.',
            te: 'Git install avvaledu, leka install chese mundu nundi terminal open lo undi. Git for Windows install chesi, VS Code close chesi, malli open chesi retry chey.',
          },
        },
      ],
    },
  ],
});
