import { defineLesson } from '../../curriculum';
import type { Bi } from '../../types';
import { weakFramework } from './specs';
import { searchFlagged } from './real-output';

/**
 * The six habits. For each: `bad` is what makes the answer sound like the
 * habit, and `need` is what has to replace it. Both are regex SOURCES, read
 * from the start of the answer inside a lookahead. `need` for Codegen is the
 * only one that can be satisfied by saying nothing about it: leaving Codegen
 * out of the answer is fine, so the rule only bites when it is mentioned.
 */
const FLAGS: { bad: string; need: string; ifBad: Bi; ifMissing: Bi }[] = [
  {
    bad: 'waitForTimeout\\(|\\bsleep\\(',
    need: '[\\s\\S]*(?:wait(?:s|ing)? for|expect|assert|web-first|toBeVisible|toHaveText|condition)',
    ifBad: {
      en: 'Almost — the fixed pause is still there: `waitForTimeout(5000)`. Say what the test waits for instead.',
      te: 'Daggaraki vachav — fixed pause inka undi: `waitForTimeout(5000)`. Daani badulu test em kosam wait chesthundo cheppu.',
    },
    ifMissing: {
      en: 'Almost — you took the pause out. What does the test wait for now? Name the condition, or the assertion.',
      te: 'Daggaraki vachav — pause teesesav. Ippudu test em kosam wait chesthundi? Condition leka assertion peru cheppu.',
    },
  },
  {
    bad: '(?:^|[\\s"\'(])\\/\\/[\\w*\\[@.]|(?:^|[.!?:]\\s*)(?:i |we )?(?:use|write) xpath (?:for|on) (?:all|every)',
    need: '[\\s\\S]*(?:getByRole|getByTestId|getByLabel|getByText|getByPlaceholder|user-facing|role)',
    ifBad: {
      en: 'Almost — there is still an XPath in it, like `//div[3]/button`. Which kind of locator do you try first?',
      te: 'Daggaraki vachav — daanilo inka XPath undi, `//div[3]/button` laanti. Nuvvu mundu ye locator try chestavu?',
    },
    ifMissing: {
      en: 'Almost — you took the XPath out. Which locators do you use now? Name the first one you reach for.',
      te: 'Daggaraki vachav — XPath teesesav. Ippudu ye locators vaadutunnav? Nuvvu mundu andukune daani peru cheppu.',
    },
  },
  {
    bad: 'record(?:ed|ing)? (?:all|every|the whole|the entire|everything)|generated (?:all|every|the whole|everything)',
    need: '(?![\\s\\S]*codegen)|[\\s\\S]*(?:rewr|review|clean|refactor|explor|starting point|then (?:I )?write|find (?:a )?locator)',
    ifBad: {
      en: 'Almost — "recorded all the tests" is still there. What do you use Codegen for, and what do you do with what it gives you?',
      te: 'Daggaraki vachav — "recorded all the tests" inka undi. Codegen ni dene kosam vaadatav, daani output tho em chestavu?',
    },
    ifMissing: {
      en: 'Almost — you mention Codegen. Say what you do with what it records: read it, rewrite it, or use it only to find a locator.',
      te: 'Daggaraki vachav — Codegen cheppav. Adi record chesindi tho em chestavo cheppu: chadivi, malli rasi, leka locator kanukkodaniki matrame.',
    },
  },
  {
    bad: '\\b(?:retries|retry)\\b[^.]*\\b[3-9]\\b',
    need: '[\\s\\S]*(?:root cause|cause|trace|investigat|evidence)',
    ifBad: {
      en: 'Almost — look at the retries. A high number can hide a problem. How many does CI need to stay calm while you look?',
      te: 'Daggaraki vachav — retries chudu. Ekkuva number samasya ni daachestundi. Nuvvu chustunnappudu CI prasanthanga undadaniki enni kavali?',
    },
    ifMissing: {
      en: 'Almost — how do you find out why a test is flaky? Name the evidence you open: the trace, or the cause.',
      te: 'Daggaraki vachav — test enduku flaky o ela telusukuntav? Nuvvu open chese evidence peru cheppu: trace, leka cause.',
    },
  },
  {
    bad: '\\b\\d+ ?(?:percent|%)|coverage[^.]*(?:proves|means|so quality)',
    need: '[\\s\\S]*(?:bugs?|regressions?|catch|escape|feedback|risk)',
    ifBad: {
      en: 'Almost — the coverage number is still there as proof of quality. What do the tests actually catch for you?',
      te: 'Daggaraki vachav — coverage number inka quality ki proof laaga undi. Tests asalu neeku em pattukuntayi?',
    },
    ifMissing: {
      en: 'Almost — you took the number out. What do you measure instead? Think of bugs found, or how fast people hear about a problem.',
      te: 'Daggaraki vachav — number teesesav. Daani badulu em kolustav? Dorikina bugs, leka samasya gurinchi janalaku entha tvaraga telusthundo alochinchu.',
    },
  },
  {
    bad: 'blam|\\b(?:developers?|devs?)\\b[^.]*(?:keep (?:breaking|changing)|always (?:break|chang)|never (?:tell|told|talk|warn|ask|listen)|careless|fault)',
    need: '[\\s\\S]*(?:agree|together|talk|conversation|contract|\\bask\\b|share|with (?:the )?developers)',
    ifBad: {
      en: 'Almost — the last sentence still blames the developers. What could you and the developers set up together, so a UI change does not surprise you?',
      te: 'Daggaraki vachav — last sentence inka developers ni blame chesthundi. UI maarpu ninnu aaschryaparachakunda, nuvvu, developers kalisi emi set cheyyagalaru?',
    },
    ifMissing: {
      en: 'Almost — you took the blame out. What do you do with the developers instead? A shared agreement, such as test ids, is a good one.',
      te: 'Daggaraki vachav — blame teesesav. Daani badulu developers tho em chestavu? Test ids laanti shared agreement manchidi.',
    },
  },
];

/** One regex: every bad pattern is gone, every replacement is present. */
const ACCEPT = new RegExp(
  '^' + FLAGS.map((f) => `(?![\\s\\S]*(?:${f.bad}))(?=${f.need})`).join(''),
  'i',
);

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Six phrases make an interviewer\'s pen move. None of them says you cannot do the work. Each is a habit of speaking, and each has a plain replacement. In the list, read the second half of each line as how the phrase is heard, not as what you did. Everyone says some of these before they hear them aloud.',
        te: 'Aaru maatalu interviewer pen ni kadilistayi. Avi emi nuvvu pani cheyyalenu ani cheppavu. Prathidi maatladae oka alavatu, prathidaaniki oka saralamaina badulu undi. List lo prathi line rendo bhaagam ni nuvvu chesina daani laaga kaadu, aa maata ela vinipisthundo laaga chadhuvu. Andaru konni maatalu gattiga vinakamunde antaru.',
      },
      code: {
        lang: 'text',
        wrap: true,
        filename: 'what it sounds like, and how it is heard',
        code: `"I add waitForTimeout until it passes"    Guessing at timing, and slow tests that stay slow.
"I use XPath for everything"               Locators that break when the page is redrawn.
"I record everything with Codegen"         Nobody has read the code that runs.
"Retries fixed our flaky tests"            The problem is hidden, and nobody knows its cause.
"We have 92 percent coverage"              A number standing in for what the tests catch.
"The developers keep breaking our tests"   Blame, and a team that does not talk.`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'What would you want to ask this candidate next? List every question.',
        te: 'Nuvvu ee candidate ni taruvata em adagalanukuntav? Anni questions list chey.',
      },
      code: {
        lang: 'text',
        wrap: true,
        code: `Interviewer:  "How do you deal with flaky tests?"
Candidate:    "I add a waitForTimeout where a test is flaky, and set retries to 3.
               Then the build is green."`,
      },
      nudge: {
        en: 'Go word by word. What would you ask about the pause, about the 3, and about "green"?',
        te: 'Maata maata ga vellu. Pause gurinchi, 3 gurinchi, "green" gurinchi em adugutavu?',
      },
      reveal: {
        en: 'Your list might include: how long is the pause, and what if CI is slower? Why 3 retries? Do you know which tests needed them? Did you find the cause? And what does "green" mean here?\n\nAll of those are one question: the answer describes making red go away, not finding out why. You already do the other thing. You read the trace, name the cause, and wait for the page itself.',
        te: 'Nee list lo ivi undochu: pause entha, CI slow ayite? 3 retries enduku? Edi retry kavalo telusa? Cause kanukunnava? "Green" ikkada ante enti?\n\nAvanni oke question: answer red ni povadam gurinchi cheptundi, enduku ani telusukovadam gurinchi kaadu. Neeku ippatike inkodi telusu. Trace chaduvutavu, cause peru cheptavu, page kosam wait chestav.',
      },
    },

    /* 3. Do: all six habits in one answer */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'The weak answer holds all six habits, in one paragraph, for a question the Show step did not use ("tell me about your framework"). She has to find each habit, remove it, and decide what to say instead, drawing on Modules 3, 4, 7, 9 and 11. Show named the habits and how they are heard. It did not give the replacements, so each one is her own choice, and an answer that only deletes the habits is still short of the answer.',
      prompt: {
        en: 'Rewrite this answer to "Tell me about your framework." Each of the six habits needs a replacement sentence, in your words. Keep it under eight sentences.',
        te: 'Ee "Tell me about your framework" answer ni malli rayi. Aaru alavatlaku prathidaaniki nee maatallo oka badulu sentence kavali. Enimidi sentences lopu.',
      },
      buggy: { lang: 'text', wrap: true, code: weakFramework },
      check: {
        accept: [ACCEPT],
        almost: [
          ...FLAGS.map((f) => ({ when: new RegExp(f.bad, 'i'), say: f.ifBad })),
          ...FLAGS.map((f) => ({ when: new RegExp(`^(?!${f.need})`, 'i'), say: f.ifMissing })),
        ],
        otherwise: {
          en: 'Almost — go through the six habits one at a time: the pause, the XPath, the recording, the retries, the coverage, the blame.',
          te: 'Daggaraki vachav — aaru alavatlu okkokkati chudu: pause, XPath, recording, retries, coverage, blame.',
        },
      },
      hints: [
        {
          en: 'There are six habits in the paragraph, one per sentence or so. Find them one at a time. For each, say what you do instead, from Modules 3, 4, 7, 9 and 11.',
          te: 'Paragraph lo aaru alavatlu unnayi, oka sentence ki okati. Okkokkati kanuko. Prathidaaniki, Module 3, 4, 7, 9, 11 nunchi, daani badulu em chestavo cheppu.',
        },
        {
          en: 'The replacements, in order. Wait for a condition. Use role locators first. Use Codegen to find a locator, then rewrite it. Keep retries only to keep CI calm. Measure what the tests catch. Agree test ids together.',
          te: 'Badulu, order lo. Condition kosam wait chey. Mundu role locators vaadu. Codegen tho locator kanuko, taruvata malli rayi. Retries CI prasanthanga undadaniki matrame. Tests em pattukuntayo kolu. Test ids kalisi oppuko.',
        },
        {
          code: `Our framework: I write the tests by hand, and I use Codegen only to find a locator, which I then rewrite. Locators are getByRole first, then test ids. When a test is flaky, I read the trace to find the cause, and I wait for the condition with an assertion. CI has two retries, only to keep the build calm while I fix it. We judge quality by the bugs the tests catch before release, not by the coverage number. When the UI changes, the developers and I agree on test ids together, so nothing surprises us.`,
          why: {
            en: 'Every habit has a plain replacement, and every replacement is something you have done in this course. It also reads as one answer, not a list of corrections.',
            te: 'Prathi alavatuki saralamaina badulu undi, prathi badulu ee course lo nuvvu chesindi. Idi corrections list laaga kaadu, oka answer laaga chaduvuthundi.',
          },
        },
      ],
      success: {
        en: 'All six are replaced, and the answer still sounds like you. You know where each sentence comes from, so a follow-up on any of them is a question you can answer.',
        te: 'Aaru maaripoyayi, answer inka nee laage vinipisthundi. Prathi sentence ekkadi nunchi vachchindo neeku telusu, so dalo edaina follow-up neeku answer undi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'The interviewer asks: "How do you keep your tests reliable?" Say it out loud first, then type it. Try it without any of the six phrases.',
        te: 'Interviewer: "How do you keep your tests reliable?" Mundu gattiga cheppu, taruvata type chey. Aaru maatalu emi vaadakunda try chey.',
      },
      starter: {
        en: 'When a test goes red, I first… To keep them stable, I…',
        te: 'Test red ayinappudu, nenu mundu… Stable ga unchadaniki, nenu…',
      },
      modelAnswer: {
        en: 'When a test goes red, I first read the error and open the trace, to see what the page was doing. If it is flaky, I look for the cause, which is usually timing, shared data or test order, and I fix that. I wait for conditions with web-first assertions, never for a fixed time. CI has two retries so one slow run does not block a merge. A test that passes on retry is reported as flaky, so it stays visible. I track how many flaky tests we have, and the number should go down. I pick locators by role and name first, so a UI redesign does not break them.',
        te: 'Test red ayinappudu, nenu mundu error chadivi trace open chestanu, page em chesthundo chudadaniki. Flaky ayite cause vethukutanu, adi sadharanam timing, shared data leka test order, daanini fix chestanu. Fixed time kosam kaadu, web-first assertions tho conditions kosam wait chestanu. CI lo rendu retries, oka slow run merge ni aapakunda. Retry lo pass ayye test flaky ga report avthundi, so kanipisthune untundi. Maaku enni flaky tests unnayo track chestanu, aa number taggali. Locators ni mundu role, name tho ennukuntanu, so UI redesign vaatini break cheyyadu.',
      },
      keyIdeas: [
        {
          en: 'Evidence and cause before any fix',
          te: 'Fix mundu evidence, cause',
        },
        {
          en: 'Waiting on a condition, never on a fixed time',
          te: 'Condition kosam wait, fixed time kosam kaadu',
        },
        {
          en: 'Retries as a safety net that stays visible, not as the cure',
          te: 'Retries kanipinche safety net laaga, cure laaga kaadu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Search your own tests for two of the habits. A learning project is allowed to have them, and finding one is the point: you now know the replacement.',
        te: 'Nee tests lo rendu alavatlu vethuku. Learning project lo avi undochu, okati dorakadame ee pani: ippudu neeku badulu telusu.',
      },
      steps: [
        {
          text: {
            en: 'In `ci-practice`, search the tests folder for fixed pauses, XPath and a leftover `.only`. If it prints nothing, nothing was found.',
            te: '`ci-practice` tests folder lo fixed pauses, XPath, marchipoyina `.only` kosam vethuku. Emi print cheyyakapothe emi dorakaledu.',
          },
          command: 'Select-String -Path tests\\*.ts -Pattern "waitForTimeout|xpath|\\.only"',
        },
        {
          text: {
            en: 'Search again for locators that start with two slashes, which is XPath written as a plain locator.',
            te: 'Malli vethuku, rendu slashes tho start ayye locators kosam, adi plain locator laaga rasina XPath.',
          },
          command: 'Select-String -Path tests\\*.ts -Pattern "locator\\(\'//"',
        },
        {
          text: {
            en: 'In a project with the habits, each hit prints as a file, a line number and the line itself. This is what it looks like. The first two lines come from the first search, and the last from the second.',
            te: 'Alavatlu unna project lo, prathi hit file, line number, aa line ni print chesthundi. Idi ela untundo. Modati rendu lines modati search nunchi, last daani rendo search nunchi.',
          },
          code: { lang: 'text', code: searchFlagged },
        },
        {
          text: {
            en: 'For each hit in your own tests, rewrite the line. Replace a pause with an assertion on what changes. Replace XPath with a role locator, or a test id. If there are no hits, pick one test and check that it waits on a condition.',
            te: 'Nee tests lo prathi hit ki aa line ni malli rayi. Pause ni em maaruthundo daani meeda assertion tho maarchu. XPath ni role locator, leka test id tho maarchu. Hits lekapothe, oka test teesuko, adi condition kosam wait chesthundo chudu.',
          },
        },
      ],
      expect: {
        en: 'In a clean project, both searches print nothing. If you found a hit, you replaced it, and the search is now quiet.',
        te: 'Clean project lo rendu searches emi print cheyyavu. Hit dorikite daanini maarchav, search ippudu nishabdam.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'PowerShell says `Select-String` is not recognised, or you are on macOS or Linux',
            te: 'PowerShell `Select-String` recognise cheyyadam ledu antundi, leka nuvvu macOS, Linux lo unnav',
          },
          fix: {
            en: 'On macOS or Linux, use `grep -rnE "waitForTimeout|xpath|\\.only" tests`. In VS Code, the search panel with Ctrl+Shift+F also works.',
            te: 'macOS, Linux lo `grep -rnE "waitForTimeout|xpath|\\.only" tests` vaadu. VS Code lo Ctrl+Shift+F search panel kuda pani chesthundi.',
          },
        },
      ],
    },
  ],
});
