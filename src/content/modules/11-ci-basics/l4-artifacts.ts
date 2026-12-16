import { defineLesson } from '../../curriculum';
import { uploadNoIf, workflowV2 } from './specs';
import { brokenResult, resultsListing } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'The runner is deleted when the job ends, and its files go with it. A red run with no evidence only tells you that something broke. Upload the report and the traces as artifacts, and they stay on the run page. From Module 7 you know what a trace holds: every step, the page before and after it, the network and the console. Add `if: ${{ !cancelled() }}` to the upload step. Steps after a red step are skipped unless you say otherwise, so without it the upload would run only when the tests pass.',
        te: 'Job aipoyinappudu runner delete avthundi, daani files kuda poyayi. Evidence lekunda red run, edo break ayindani matrame cheptundi. Report ni, traces ni artifacts laaga upload chesthe, avi run page meeda untayi. Trace lo emi untayo Module 7 nunchi telusu: prathi step, daani mundu tarvatha page, network, console. Upload step ki `if: ${{ !cancelled() }}` add chey. Red step taruvata steps skip avthayi, nuvvu veru ga cheppakapothe, so adi lekapothe upload tests pass ayinappude run avthundi.',
      },
      code: {
        lang: 'text',
        filename: '.github/workflows/playwright.yml',
        code: `      - run: npx playwright test

      - uses: actions/upload-artifact@v7
        if: \${{ !cancelled() }}      # run after a red step too, skip only if someone cancelled
        with:
          name: playwright-report     # the name shown on the run page
          path: playwright-report/    # the folder to upload
          retention-days: 14          # GitHub deletes it after two weeks`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'This is the first draft of the upload step. The test step before it turns red. **What does the upload step do, and what does the Artifacts section of the run page show?**',
        te: 'Idi upload step modati draft. Daani mundu unna test step red avthundi. **Upload step emi chesthundi, run page lo Artifacts section emi chupisthundi?**',
      },
      code: { lang: 'text', filename: '.github/workflows/playwright.yml', code: uploadNoIf },
      nudge: {
        en: 'Think about what happens to a step when an earlier step ended in an error. Is it still run?',
        te: 'Mundu step error tho aipoyinappudu, taruvata step ki emi avthundo aalochinchu. Adi inka run avthundaa?',
      },
      reveal: {
        en: '**The upload step is skipped.** It shows as grey, with `Skipped`. A step runs only if every step before it succeeded, unless it says otherwise.\n\n**The Artifacts section is empty.** The report would exist only on green runs. A green run is the one you never need to open.\n\nThe evidence you wanted, from the run that broke, died with the runner. That is why the step needs `if: ${{ !cancelled() }}`.',
        te: '**Upload step skip avthundi.** Adi grey lo `Skipped` tho kanipisthundi. Step run avvalante daani mundu anni steps succeed avvali, adi veru ga cheppakapothe.\n\n**Artifacts section khaali.** Report green runs lo matrame untundi. Green run nuvvu eppudu open cheyyalsina avasaram leni run.\n\nNeeku kavalsina evidence, break ayina run nunchi, runner tho paatu poyindi. Anduke step ki `if: ${{ !cancelled() }}` kavali.',
      },
    },

    /* 3. Do: the traces step */
    {
      kind: 'do',
      task: 'write',
      decision:
        'The Show step uploads the HTML report. She has to write a second upload for the test-results folder, with a new name, path and retention. The prompt never mentions the condition. She has to see that a red test step skips every later step, and add an `if` that still runs. `!cancelled()`, `always()` and `failure()` all do; leaving it out, or `success()`, does not.',
      prompt: {
        en: 'Write the step that uploads the `test-results` folder as an artifact named `traces`, kept for 7 days. The test step before it can be red, and the upload must still run.',
        te: '`test-results` folder ni `traces` ane artifact laaga, 7 rojulu unchi upload chese step raayi. Daani mundu unna test step red avvachu, upload inka run avvali.',
      },
      context: {
        lang: 'text',
        filename: 'what Playwright leaves on the runner after a red test',
        code: resultsListing,
      },
      answerLang: 'bash',
      placeholder: '- uses: …',
      check: {
        accept: [
          /^(?=[\s\S]*uses: actions\/upload-artifact@v\d+)(?=[\s\S]*(?:^|\n)(?:- )?if: (?:\$\{\{ ?(?:!cancelled\(\)|always\(\)|failure\(\)) ?\}\}|!cancelled\(\)|always\(\)|failure\(\))(?: #[^\n]*)?(?:\n|$))(?=[\s\S]*\nname: '?traces'?(?: #[^\n]*)?(?:\n|$))(?=[\s\S]*\npath: '?test-results\/?'?(?: #[^\n]*)?(?:\n|$))(?=[\s\S]*\nretention-days: '?7'?(?: #[^\n]*)?(?:\n|$))/,
        ],
        almost: [
          {
            when: /^(?![\s\S]*uses: actions\/upload-artifact)/,
            say: {
              en: 'Almost — look at how the step is written. Uploading an artifact is done by an action, so the step starts with `uses:` and the name of that action.',
              te: 'Daggaraki vachav — step ela raasavo chudu. Artifact upload cheyyadam oka action chesthundi, so step `uses:` tho, aa action peru tho start avvali.',
            },
          },
          {
            when: /^(?![\s\S]*(?:^|\n)(?:- )?if:)/,
            say: {
              en: 'Almost — look at when the step runs. After a red step, every later step is skipped unless it has an `if:` that says to run.',
              te: 'Daggaraki vachav — step eppudu run avthundo chudu. Red step taruvata, `if:` run avvamani cheppakapothe prathi taruvata step skip avthundi.',
            },
          },
          {
            when: /(?:^|\n)(?:- )?if: (?:\$\{\{ ?)?success\(\)/,
            say: {
              en: 'Almost — look at the condition. `success()` is what a step already has by default, so it is skipped after a red step.',
              te: 'Daggaraki vachav — condition chudu. `success()` step ki default ga undedi, so red step taruvata skip avthundi.',
            },
          },
          {
            when: /^(?![\s\S]*\npath: '?test-results\/?'?(?:\n|$))/,
            say: {
              en: 'Almost — look at `path`. It has to be the folder Playwright writes traces to.',
              te: 'Daggaraki vachav — `path` chudu. Playwright traces ni rase folder avvali.',
            },
          },
          {
            when: /^(?![\s\S]*\nname: '?traces'?(?:\n|$))/,
            say: {
              en: 'Almost — look at `name`. The prompt gives the name the artifact should have.',
              te: 'Daggaraki vachav — `name` chudu. Artifact ki ye peru undalo prompt lo undi.',
            },
          },
          {
            when: /^(?![\s\S]*\nretention-days: '?7'?(?:\n|$))/,
            say: {
              en: 'Almost — look at how long the artifact is kept. The setting is `retention-days`.',
              te: 'Daggaraki vachav — artifact entha kaalam untundo chudu. Aa setting `retention-days`.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at the step again. It needs `uses`, an `if`, and a `with` block holding `name`, `path` and `retention-days`.',
          te: 'Daggaraki vachav — step malli chudu. Daaniki `uses`, `if`, `name`, `path`, `retention-days` unna `with` block kavali.',
        },
      },
      hints: [
        {
          en: 'Start from the report step in the Show step. Change what is different: the name, the folder and the days. Then ask when it would run.',
          te: 'Show step lo report step nunchi start chey. Maarinavi maarchu: peru, folder, rojulu. Tarvatha adi eppudu run avthundo aalochinchu.',
        },
        {
          en: 'The test step can be red, and a red step skips what follows. Add a line under `uses:` that makes the upload run anyway.',
          te: 'Test step red avvachu, red step taruvata vaatini skip chesthundi. `uses:` kinda upload ni anyway run chese line add chey.',
        },
        {
          code: `- uses: actions/upload-artifact@v7
  if: \${{ !cancelled() }}
  with:
    name: traces
    path: test-results/
    retention-days: 7`,
          why: {
            en: 'The `if` lets the step run after a red test step. The `with` block names the artifact, the folder to upload, and how long GitHub keeps it.',
            te: '`if` red test step taruvata kuda step ni run chesthundi. `with` block artifact peru, upload cheyyalsina folder, GitHub entha kaalam unchutundo cheptundi.',
          },
        },
      ],
      success: {
        en: 'The step runs whatever the test step did. `!cancelled()` skips only a cancelled run, and `always()` also runs after a cancel.',
        te: 'Test step emi chesina step run avthundi. `!cancelled()` cancel ayina run ni matrame skip chesthundi, `always()` cancel taruvata kuda run avthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why does the upload step need an `if`, and what do you do with the artifact once you have downloaded it?',
        te: 'Nee maatallo cheppu: upload step ki `if` enduku kavali, artifact download chesina tarvatha daanitho emi chesthav?',
      },
      starter: {
        en: 'Without the if, the upload is skipped when… With the artifact I can…',
        te: 'If lekapothe, upload skip avthundi… Artifact tho nenu…',
      },
      modelAnswer: {
        en: 'A step runs only if the steps before it succeeded. When a test is red, the upload step would be skipped, and the runner is deleted with the evidence on it. `if: ${{ !cancelled() }}` tells the step to run after a red step too. The run page then keeps the report and the test results. I download the test results, unzip them, and open `trace.zip` with `npx playwright show-trace`. It is the same trace I would get on my laptop. I can step through the red run, see the page before and after each action, and read the network and console.',
        te: 'Step run avvalante daani mundu steps succeed avvali. Test red ayinappudu, upload step skip avthundi, evidence tho paatu runner delete avthundi. `if: ${{ !cancelled() }}` step ni red step taruvata kuda run avvamani cheptundi. Appudu run page report ni, test results ni pettukuntundi. Nenu test results download chesi, unzip chesi, `trace.zip` ni `npx playwright show-trace` tho open chesthanu. Adi nee laptop lo vachche trace laage. Red run lo step by step velli, prathi action mundu tarvatha page chusi, network, console chadavagalanu.',
      },
      keyIdeas: [
        {
          en: 'A step after a red step is skipped unless its `if` says to run',
          te: 'Red step taruvata step, daani `if` run avvamani cheppakapothe skip avthundi',
        },
        {
          en: 'The runner is deleted, so the artifact is the only evidence that is left',
          te: 'Runner delete avthundi, so artifact okkate migiliina evidence',
        },
        {
          en: 'A downloaded `trace.zip` opens with `show-trace`, as in Module 7',
          te: 'Download chesina `trace.zip` Module 7 laage `show-trace` tho open avthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'This is the task that makes CI real. You add the uploads, break a test on purpose, and open a trace from a machine that no longer exists.',
        te: 'CI ni nijam chese task idi. Uploads add chesi, oka test ni kavalane break chesi, ippudu lenti machine nunchi vachina trace ni open chesthav.',
      },
      steps: [
        {
          text: {
            en: 'Replace the whole content of `.github/workflows/playwright.yml` with this. It adds two upload steps at the end.',
            te: '`.github/workflows/playwright.yml` motham content ni idi tho replace chey. Chivarlo rendu upload steps add avthayi.',
          },
          code: { lang: 'text', filename: '.github/workflows/playwright.yml', code: workflowV2 },
        },
        {
          text: {
            en: 'Commit and push. In the **Actions** tab, open the run and scroll to the bottom of its page. The **Artifacts** section lists `playwright-report` and `test-results`, even though the run is green.',
            te: 'Commit chesi push chey. **Actions** tab lo run open chesi, daani page chivarki scroll chey. Run green ayina, **Artifacts** section lo `playwright-report`, `test-results` untayi.',
          },
          command: 'git add .; git commit -m "Upload the report and the traces"; git push',
        },
        {
          text: {
            en: 'Now break a test. In `tests/basics.spec.ts`, change `toHaveText(\'1\')` to `toHaveText(\'2\')`. Run it on your laptop first.',
            te: 'Ippudu oka test break chey. `tests/basics.spec.ts` lo `toHaveText(\'1\')` ni `toHaveText(\'2\')` ki maarchu. Modata nee laptop lo run chey.',
          },
          command: 'npx playwright test',
        },
        {
          text: {
            en: 'One test is red, after 5 seconds. The message ends with where Playwright wrote the trace.',
            te: 'Oka test red avthundi, 5 seconds taruvata. Message chivara Playwright trace ni ekkada rasindo cheptundi.',
          },
          code: { lang: 'text', code: brokenResult },
        },
        {
          text: {
            en: 'Push the broken test.',
            te: 'Break ayina test ni push chey.',
          },
          command: 'git commit -am "Break a test on purpose"; git push',
        },
        {
          text: {
            en: 'Open the new run in the **Actions** tab. The test step is red, and the two upload steps after it are green, because of the `if`. At the bottom of the run page, click `test-results` to download it.',
            te: '**Actions** tab lo kotha run open chey. Test step red, daani taruvata rendu upload steps `if` valla green. Run page chivara, `test-results` meeda click chesi download chey.',
          },
        },
        {
          text: {
            en: 'Unzip it. This assumes the zip is in your Downloads folder.',
            te: 'Unzip chey. Zip nee Downloads folder lo undani anukuntunnam.',
          },
          command: 'Expand-Archive -Path "$HOME\\Downloads\\test-results.zip" -DestinationPath "$HOME\\Downloads\\ci-traces"',
        },
        {
          text: {
            en: 'Open the trace from the run that happened on GitHub.',
            te: 'GitHub lo jarigina run nunchi trace ni open chey.',
          },
          command: 'npx playwright show-trace "$HOME\\Downloads\\ci-traces\\basics-a-click-adds-one-to-the-counter-chromium\\trace.zip"',
        },
        {
          text: {
            en: 'In the trace, find the red `Expect "toHaveText"` step. Click it, then open the **After** snapshot. The page shows `Count: 1` while the test waited for 2. That is the answer, read from a machine that has been deleted.',
            te: 'Trace lo red `Expect "toHaveText"` step ni kanuko. Daanimeeda click chesi, **After** snapshot open chey. Test 2 kosam wait chesinappudu page `Count: 1` chupisthundi. Delete ayipoyina machine nunchi chaduvukunna jawab adi.',
          },
        },
        {
          text: {
            en: 'Put the test back by undoing the commit.',
            te: 'Commit ni undo chesi test ni tirigi petti.',
          },
          command: 'git revert --no-edit HEAD; git push',
        },
      ],
      expect: {
        en: 'The broken run is red at the test step, and its Artifacts section holds two zips. The trace opens in the viewer and shows `Count: 1` after the click. The last run is green.',
        te: 'Break ayina run test step daggara red, daani Artifacts section lo rendu zips untayi. Trace viewer lo open ayyi click taruvata `Count: 1` chupisthundi. Chivari run green.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The run has no Artifacts section',
            te: 'Run ki Artifacts section ledu',
          },
          fix: {
            en: 'Scroll to the very bottom of the run summary page, not a job page. If it is still missing, check that both upload steps are in the file and that `path` matches a folder that exists.',
            te: 'Job page kaadu, run summary page chivarki scroll chey. Inka ledu ante, rendu upload steps file lo unnayo, `path` unna folder ki match avthundo chusuko.',
          },
        },
        {
          symptom: {
            en: '`Expand-Archive` cannot find the zip',
            te: '`Expand-Archive` zip ni kanukkoledu',
          },
          fix: {
            en: 'Your browser saved it somewhere else. Open your Downloads folder, copy the real path of the zip, and put it in `-Path`.',
            te: 'Nee browser veroka chota save chesindi. Downloads folder open chesi, zip asalu path copy chesi `-Path` lo pettu.',
          },
        },
        {
          symptom: {
            en: '`show-trace` says the file does not exist',
            te: '`show-trace` file ledu antundi',
          },
          fix: {
            en: 'List the unzipped folder with `Get-ChildItem "$HOME\\Downloads\\ci-traces" -Recurse -Name` and copy the real path of `trace.zip` from it.',
            te: 'Unzip chesina folder ni `Get-ChildItem "$HOME\\Downloads\\ci-traces" -Recurse -Name` tho list chesi, daanilo `trace.zip` asalu path copy chey.',
          },
        },
      ],
    },
  ],
});
