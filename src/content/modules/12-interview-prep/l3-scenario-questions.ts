import { defineLesson } from '../../curriculum';
import { notesLesson3 } from './specs';
import { ciRepeatResult, repeatResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A scenario question has no single right answer. The interviewer is listening to how you think. Start with evidence, not with a fix. Say what you would look at first. Then name a likely root cause, and how you would check it. Then fix it, and say how you would stop it coming back.',
        te: 'Scenario question ki oka sarain answer undadu. Nuvvu ela alochistavo interviewer vintaru. Fix tho kaadu, evidence tho start chey. Mundu edi chustavo cheppu. Taruvata root cause ani anipinchedi cheppi, daanini ela check chestavo cheppu. Taruvata fix chesi, malli rakunda ela chestavo cheppu.',
      },
      code: {
        lang: 'text',
        wrap: true,
        filename: 'the shape of a strong answer',
        code: `1. Evidence     What do I look at first? The error, the trace, and what differs between the two places.
2. Root cause   What is my best guess, and how do I check it?
3. Fix          The smallest change that removes the cause.
4. Prevention   What would catch this earlier next time?`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'The interviewer asks: "A test passes on your laptop and is red in CI. What do you do?" A candidate says: "I rerun it. If it goes green, I add a retry." Which of the four parts are missing?',
        te: 'Interviewer: "A test passes on your laptop and is red in CI. What do you do?" Candidate: "I rerun it. If it goes green, I add a retry." Nalugu bhaagalalo ye bhaagalu levu?',
      },
      nudge: {
        en: 'After the rerun, what does the candidate know about why the test was red?',
        te: 'Rerun taruvata, test enduku red ayyindo candidate ki em telusu?',
      },
      reveal: {
        en: '**Three are missing: evidence, root cause and prevention.** The candidate looked at nothing. The rerun throws the evidence away, because a green second run says nothing about why the first was red.\n\nThe retry then hides the problem for everyone. A strong answer opens the CI run first. It reads the error message, the trace from Module 11, and what differs from your laptop.\n\nThat could be the browser, the data, the speed or the order.',
        te: '**Moodu levu: evidence, root cause, prevention.** Candidate emi chudaledu. Rerun evidence ni paarestundi, endukante green ayina rendo run modati run enduku red ayyindo cheppadu.\n\nRetry tarvatha andari kosam samasya ni dachestundi. Strong answer mundu CI run open chesthundi. Adi error message, Module 11 lo trace, nee laptop tho em veru ani chaduvuthundi.\n\nAdi browser, data, speed leka order kavachu.',
      },
    },

    /* 3. Do: choose the rewrite that starts from evidence */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'All four options are things a real engineer might say, and three of them start with a fix. She has to see that "more machines", "delete" and "more workers" each spend something before knowing where the 90 minutes go, and pick the one that looks first. The Show step gave the shape. It did not say which of these four it is.',
      prompt: {
        en: 'This is a weak answer. Which rewrite starts the way a strong answer does?',
        te: 'Idi weak answer. Ye rewrite strong answer laaga start avthundi?',
      },
      context: {
        lang: 'text',
        wrap: true,
        code: `Interviewer: "Our suite takes 90 minutes. What would you do?"

Weak answer: "I would add more machines."`,
      },
      options: [
        {
          label: {
            en: '"I would add more machines, so more tests run at the same time and the run ends sooner."',
            te: '"I would add more machines, so more tests run at the same time and the run ends sooner." ani cheppadam',
          },
          correct: false,
          feedback: {
            en: 'Sharding can be the right fix, and it belongs in the answer later. Here it is a fix with no evidence. If one test takes 40 minutes, more machines do not shorten it.',
            te: 'Sharding sarain fix avvachu, taruvata answer lo ravali. Ikkada adi evidence lekunda fix. Oka test ki 40 minutes paduthunte, ekkuva machines daanini taggavu.',
          },
        },
        {
          label: {
            en: '"I would delete the slowest tests, so the run is shorter and nobody waits for them."',
            te: '"I would delete the slowest tests, so the run is shorter and nobody waits for them." ani cheppadam',
          },
          correct: false,
          feedback: {
            en: 'A slow test may guard something that matters. Ask why it is slow first. It may need one change, not deleting.',
            te: 'Slow test edo mukhyamaina daanini kaapadutundemo. Mundu enduku slow ani adugu. Daaniki oka maarpu chalu, delete kaadu.',
          },
        },
        {
          label: {
            en: '"I would first look at where the 90 minutes go, and then fix the biggest cost first."',
            te: '"I would first look at where the 90 minutes go, and then fix the biggest cost first." ani cheppadam',
          },
          correct: true,
          feedback: {
            en: 'This one looks before it spends. One slow test or one repeated login would change what you do next, so you want to know which it is.',
            te: 'Idi kharchu cheyyakamunde chusthundi. Oka slow test leka oka repeat avuthunna login nuvvu taruvata em chestavo maarustundi, so edo telusukovali.',
          },
        },
        {
          label: {
            en: '"I would turn on more workers and add retries, so the slow tests finish and pass."',
            te: '"I would turn on more workers and add retries, so the slow tests finish and pass." ani cheppadam',
          },
          correct: false,
          feedback: {
            en: 'More workers help only when tests do not share data. If they do, you get more red runs, and retries make each red run longer.',
            te: 'Tests data share cheyyanappudu matrame ekkuva workers sahayapaduthayi. Cheste, red runs ekkuva avthayi, retries prathi red run ni inka podugu chesthayi.',
          },
        },
      ],
      hints: [
        {
          en: 'Three of the four start with something you would do. One starts with something you would find out. Which one?',
          te: 'Naluguloo moodu nuvvu cheyyabose daanitho start avthayi. Okati nuvvu telusukunedi tho start avthundi. Edi?',
        },
        {
          en: 'Think of the shape: evidence, root cause, fix, prevention. Which option is evidence?',
          te: 'Shape gurtu techuko: evidence, root cause, fix, prevention. Ye option evidence?',
        },
        {
          text: {
            en: 'Look at where the 90 minutes go first, then fix the biggest cost.',
            te: 'Mundu 90 minutes ekkada veltunnayo chusi, taruvata pedda cost ni fix cheyyadam.',
          },
          why: {
            en: 'It is the only one that starts with evidence. The others spend money, lose tests, or add workers before they know what is slow.',
            te: 'Evidence tho start ayye okate idi. Migilinavi emi slow o telusukovadaniki mundu dabbu kharchu chesthayi, tests paarestayi, leka workers penchutayi.',
          },
        },
      ],
      success: {
        en: 'That answer opens with a question to the data, not a purchase. The fix can come next: shared login, parallel workers, tiers, or shards from Module 11.',
        te: 'Aa answer data ki oka question tho start avthundi, konadam tho kaadu. Fix taruvata: shared login, parallel workers, tiers, leka Module 11 shards.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'A developer writes in chat: "Your test is flaky." What do you say and do? Say it out loud first, in the order of the four parts, then type it.',
        te: 'Oka developer chat lo: "Your test is flaky." Nuvvu em antav, em chestav? Mundu nalugu bhaagala order lo gattiga cheppu, taruvata type chey.',
      },
      starter: {
        en: 'Thanks for telling me. First I would look at… Then I would…',
        te: 'Cheppinanduku thanks. Mundu nenu … chustanu. Taruvata…',
      },
      modelAnswer: {
        en: 'Thanks for telling me, I will look. First the evidence: I open that CI run, read the error, and open the trace from the first retry. Then I run the test twenty times in a loop, here and in CI-like settings, to see if it is red again. If it is flaky, I look for the cause: a timing gap, shared data, or test order, and I fix that, not add a retry. If the trace shows the page really misbehaved, the test was right and the app has a bug. Then I show you the trace so we can look together. Either way, I would add a note to the test so the next person sees what it taught us.',
        te: 'Cheppinanduku thanks, nenu chustanu. Mundu evidence: aa CI run open chesi, error chadivi, modati retry trace open chestanu. Taruvata test ni iravai saarlu loop lo, ikkada, CI laanti settings lo run chesi, malli red avthundo chustanu. Flaky ayite cause vethukutanu: timing gap, shared data, leka test order, daanini fix chestanu, retry add cheyyanu. Trace lo page nijanga sarigaa pani cheyyaledu ani kanipisthe, test sari, app lo bug undi. Appudu trace ni nee tho share chesi kalisi chustanu. Ye daariloo, next vyakti ki idi emi nerpindo telisela test ki oka note add chestanu.',
      },
      keyIdeas: [
        {
          en: 'Evidence first: the error and the trace, before any conclusion',
          te: 'Mundu evidence: conclusion mundu error, trace',
        },
        {
          en: 'A cause named, such as timing, shared data or order, not a retry as the cure',
          te: 'Cause peru petti cheppadam: timing, shared data, order, retry ni cure ga kaadu',
        },
        {
          en: 'Open to the test being right and the app having a bug',
          te: 'Test sari, app lo bug undochu ani open ga undadam',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Make the evidence yourself, the way you would after that chat message. These commands are what you would say you did: "I ran it many times, here and as CI would."',
        te: 'Aa chat message taruvata laage, evidence ni nuvve create chey. Ee commands nuvvu "nenu chala saarlu run chesanu, ikkada, CI laaga kuda" ani cheppedi.',
      },
      steps: [
        {
          text: {
            en: 'In `ci-practice`, run every test 20 times. The `line` reporter prints one short line per run.',
            te: '`ci-practice` lo prathi test ni 20 saarlu run chey. `line` reporter prathi run ki oka chinna line print chesthundi.',
          },
          command: 'npx playwright test --repeat-each=20 --reporter=line',
        },
        {
          text: {
            en: 'Three tests times twenty is 60 runs. The middle lines are cut here. The last line is the evidence.',
            te: 'Moodu tests x iravai ante 60 runs. Madhya lines ikkada cut chesam. Last line evidence.',
          },
          code: { lang: 'text', code: repeatResult },
        },
        {
          text: {
            en: 'Now run it as CI would, with the `CI` variable set, and clear it afterwards.',
            te: 'Ippudu `CI` variable set chesi CI laaga run chey, taruvata clear chey.',
          },
          command: '$env:CI = "1"; npx playwright test --repeat-each=5 --reporter=line; Remove-Item Env:CI',
        },
        {
          text: {
            en: 'The same tests, 15 runs.',
            te: 'Ade tests, 15 runs.',
          },
          code: { lang: 'text', code: ciRepeatResult },
        },
        {
          text: {
            en: 'Open your notes file and add these lines. Fill the blanks with what you saw. If a run was ever red, add what the trace showed.',
            te: 'Nee notes file open chesi ee lines add chey. Blanks ni nuvvu chusina daanitho nimpu. Ye run aina red ayite, trace em chupinchindo kuda rayi.',
          },
          code: { lang: 'text', filename: 'playwright-interview.md', code: notesLesson3 },
        },
      ],
      expect: {
        en: 'Both runs print only passes for this project, so your lines say "60 runs, none red". That is real evidence, and it is the kind of sentence that settles a chat message.',
        te: 'Ee project ki rendu runs pass lu matrame print chesthayi, so nee lines "60 runs, emi red kaaledu" antayi. Adi nijamaina evidence, chat message ni teerche sentence.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'PowerShell says `$env:` is not recognised, or you are on macOS or Linux',
            te: 'PowerShell `$env:` recognise cheyyadam ledu antundi, leka nuvvu macOS, Linux lo unnav',
          },
          fix: {
            en: 'On macOS or Linux, use `CI=1 npx playwright test --repeat-each=5 --reporter=line`. There is nothing to clear afterwards.',
            te: 'macOS, Linux lo `CI=1 npx playwright test --repeat-each=5 --reporter=line` vaadu. Taruvata clear cheyyalsindi emi ledu.',
          },
        },
      ],
    },
  ],
});
