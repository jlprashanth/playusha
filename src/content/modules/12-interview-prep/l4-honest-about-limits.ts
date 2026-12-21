import { defineLesson } from '../../curriculum';
import { bankTeam, notesLesson4, weakLimits } from './specs';
import { browsersResult } from './real-output';

/** Things that make it a boast, not a judgement. */
const BOAST_WORDS = 'outdated|best tool|supports everything|move (?:the )?whole|everything to Playwright|replace everything';
/**
 * A boast only counts when it is said, not when it is ruled out: "I would not move the whole team"
 * is the honest answer. So a boast phrase with a negation a few words before it is let through.
 */
const BOAST = `(?<!(?:\\bnot|\\bnever|n't|\\bcannot|\\bno|rather than|instead of)\\b[^.!?]{0,30})(?:${BOAST_WORDS})`;
/** The old pages that only open in IE mode. */
const IE = 'Internet Explorer|\\bIE\\b|legacy|old (?:admin )?pages';
/** The native apps. */
const NATIVE = 'native|Appium|iOS app|Android app|mobile apps?';
/** Something stays where it is. */
const KEEP =
  '(?:Selenium|Appium)[\\s\\S]*(?:keep|stay|stick|still|continue)|(?:keep|stay|stick|still|continue)[\\s\\S]*(?:Selenium|Appium)';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Every tool has limits, and naming them shows judgement. A candidate who claims no downsides sounds like someone who has not used the tool for long. Playwright\'s honest limits are short. It has no real Safari, only a WebKit build. It has no Internet Explorer. It cannot drive native mobile apps. Browser versions come bundled with each release, and the Java binding usually trails the TypeScript one.',
        te: 'Prathi tool ki limits untayi, vaatini cheppadam judgement chupisthundi. Downsides emi levu ani cheppe candidate, tool ni chala kaalam vaadani vaarilaa vinipisthadu. Playwright limits nijayithi ga takkuva. Real Safari ledu, WebKit build matrame. Internet Explorer ledu. Native mobile apps ni drive cheyyaledu. Browser versions prathi release tho bundle ayi vasthayi, Java binding sadharanam TypeScript daani venuka untundi.',
      },
      code: {
        lang: 'text',
        wrap: true,
        filename: 'the five limits, and what to say',
        code: `Safari       Playwright runs WebKit, the engine, in its own build. It is not Safari on a Mac or an iPhone.
Explorer     Internet Explorer is not supported. Selenium can drive Edge in IE mode.
Native apps  It tests web pages, and it can emulate a phone's screen in a desktop browser.
             Native iOS and Android apps need Appium.
Versions     Each release bundles its own browser builds. You test those, or point it at an installed
             Chrome or Edge with a channel.
Java         Playwright for Java works. New features reach TypeScript first, and the Playwright Test
             runner (fixtures, UI mode) is TypeScript and JavaScript only. Java uses JUnit or TestNG.`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'The interviewer asks: "What are the downsides of Playwright?" A candidate says: "Honestly, I cannot think of any. It is great." How might that sound to the interviewer?',
        te: 'Interviewer: "What are the downsides of Playwright?" Candidate: "Honestly, I cannot think of any. It is great." Interviewer ki idi ela vinipisthundi?',
      },
      nudge: {
        en: 'Think about what you would conclude about a person who said this about any tool, after using it for a year.',
        te: 'Edaina tool gurinchi, oka ella vaadaka, oka manishi ila antey, nuvvu em anukuntavo alochinchu.',
      },
      reveal: {
        en: 'It sounds like one of two things: the person has not hit the limits yet, or they are not saying. Neither helps them, and neither is true of you.\n\nThe interviewer is not hoping for a list of complaints. They want to hear that you pick a tool for a reason, and you know where it stops. One limit, named calmly, with what you would do about it, is a stronger answer than a long list.',
        te: 'Rendo okati laaga vinipisthundi: aa manishi inka limits ni tagalaledu, leka cheppadam ledu. Rendu aa manishiki sahayam cheyyavu, rendu nee vishayam lo nijam kaadu.\n\nInterviewer complaints list kosam chustaledu. Nuvvu oka tool ni oka karanam tho ennukuntav, adi ekkada aagipothundo telusu ani vinalani. Oka limit ni prasanthanga peru petti, daani gurinchi em chestavo cheppadam, podavaina list kante balamaina answer.',
      },
    },

    /* 3. Do: apply the limits to a team, not recite them */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Show listed five limits in general. Here the team has three situations: pages that only open in IE mode, native apps and a Java Selenium suite. She has to decide which limits matter to THIS team, which tool stays where, and that "move everything" is the weak part. The three situations map onto limits but are not named in them, so she cannot copy a sentence across.',
      prompt: {
        en: 'Rewrite the answer for this team. Say what you would move to Playwright, and what you would keep, with the reason. Four or five sentences.',
        te: 'Ee team kosam answer malli rayi. Playwright ki em teesukuvelthavo, em unchutavo, karanam tho cheppu. Nalugu leka aidu sentences.',
      },
      context: {
        lang: 'text',
        wrap: true,
        filename: 'the team',
        code: bankTeam,
      },
      buggy: { lang: 'text', wrap: true, code: weakLimits },
      check: {
        accept: [
          new RegExp(
            `^(?![\\s\\S]*(?:${BOAST}))(?=[\\s\\S]*(?:${IE}))(?=[\\s\\S]*(?:${NATIVE}))(?=[\\s\\S]*(?:${KEEP}))`,
            'i',
          ),
        ],
        almost: [
          {
            when: new RegExp(BOAST, 'i'),
            say: {
              en: 'Almost — "best tool", "supports everything" and "move the whole team" are still in it. Say where Playwright stops, for this team.',
              te: 'Daggaraki vachav — "best tool", "supports everything", "move the whole team" inka undi. Ee team kosam Playwright ekkada aagipothundo cheppu.',
            },
          },
          {
            when: new RegExp(`^(?![\\s\\S]*(?:${IE}))`, 'i'),
            say: {
              en: 'Almost — look at the team again. Twelve pages only open in a mode that Playwright does not support. What happens to them?',
              te: 'Daggaraki vachav — team ni malli chudu. Pannendu pages Playwright support cheyyani mode lo matrame open avthayi. Vaatiki em avthundi?',
            },
          },
          {
            when: new RegExp(`^(?![\\s\\S]*(?:${NATIVE}))`, 'i'),
            say: {
              en: 'Almost — the team also tests two apps. Can Playwright drive a native app? Say which tool stays for them.',
              te: 'Daggaraki vachav — team rendu apps kuda test chesthundi. Playwright native app ni drive cheyyagaladaa? Vaati kosam ye tool untundo cheppu.',
            },
          },
          {
            when: new RegExp(`^(?![\\s\\S]*(?:${KEEP}))`, 'i'),
            say: {
              en: 'Almost — say what you would keep, in words: "I would keep Selenium for…" or "Appium stays for…".',
              te: 'Daggaraki vachav — em unchutavo maatalatho cheppu: "I would keep Selenium for…" leka "Appium stays for…".',
            },
          },
        ],
        otherwise: {
          en: 'Almost — read the team once more. The answer needs the old pages, the native apps, and what you keep.',
          te: 'Daggaraki vachav — team ni inkosari chadhuvu. Answer lo paata pages, native apps, em unchutavo undali.',
        },
      },
      hints: [
        {
          en: 'Go through the team line by line. For each line, ask: can Playwright do this? Where the answer is no, a different tool stays.',
          te: 'Team ni line by line chudu. Prathi line ki adugu: Playwright idi cheyyagaladaa? Ledu ante, veru tool untundi.',
        },
        {
          en: 'Say what moves: the normal web app. Then the pages in IE mode, which stay with Selenium, and the two apps, which stay with Appium. Add the Java question as a check, not a blocker.',
          te: 'Em velthundo cheppu: normal web app. Taruvata IE mode pages, avi Selenium tho untayi, rendu apps, avi Appium tho untayi. Java prashna ni check laaga cheppu, aadankam laaga kaadu.',
        },
        {
          code: `Partly. I would move the normal web app, which runs in current Chrome and Edge, because Playwright's waiting and traces would help there. But Playwright has no Internet Explorer mode, so I would keep Selenium for those 12 admin pages. It also cannot drive a native iOS or Android app, so Appium stays for the two apps. And the Java binding trails the TypeScript one, so I would check that it has what we need first.`,
          why: {
            en: 'It does not say yes or no. It says what moves, what stays, and why, so it uses the limits as reasons, not as complaints. Checking Java first is the kind of step an experienced person takes.',
            te: 'Idi yes leka no cheppadu. Em velthundo, em undo, enduku cheptundi, so limits ni complaints laaga kaadu, reasons laaga vaaduthundi. Mundu Java check cheyyadam anubhavam unna vaaru teesukune step.',
          },
        },
      ],
      success: {
        en: 'That is an answer with judgement. It moves what Playwright suits, keeps what it cannot reach, and it names the Java check. Nobody can say you did not know the limits.',
        te: 'Idi judgement unna answer. Playwright ki saripoyedi teesukuvelthundi, andukolenidi unchutundi, Java check peru petti cheptundi. Limits teliyavani evaru analeru.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'The interviewer asks: "What are the downsides of Playwright, and when would you choose Selenium instead?" Say it out loud, then type it.',
        te: 'Interviewer: "What are the downsides of Playwright, and when would you choose Selenium instead?" Gattiga cheppi, taruvata type chey.',
      },
      starter: {
        en: 'The main limits I know are… I would choose Selenium when…',
        te: 'Naaku telisina mukhyamaina limits … Nenu Selenium ni … appudu ennukuntanu.',
      },
      modelAnswer: {
        en: 'Playwright has no real Safari, only a WebKit build. A team that has to test on real Safari or real iPhones needs a cloud of real devices. It has no Internet Explorer, and it cannot drive native mobile apps, which need Appium. Its browsers are bundled with each release, so I test those versions unless I point it at an installed Chrome. And the Java binding trails TypeScript, with no Playwright Test runner. I would choose Selenium for a large stable Java suite that works, or for legacy IE-mode pages. I would also choose it when the team uses real Safari on a Grid. I would choose Playwright for a new web suite.',
        te: 'Playwright ki real Safari ledu, WebKit build matrame. Real Safari leka real iPhones lo test cheyyalsina team ki real devices cloud kavali. Internet Explorer ledu, native mobile apps ni drive cheyyadu, vatiki Appium kavali. Daani browsers prathi release tho bundle ayi vasthayi, so nenu installed Chrome ki point cheyyakapothe aa versions lo test chestanu. Java binding TypeScript venuka untundi, Playwright Test runner ledu. Pani chesthunna pedda stable Java suite ki, leka legacy IE-mode pages ki Selenium ennukuntanu. Team real Safari ni Grid lo vaadithe kuda adi ennukuntanu. Kotha web suite ki Playwright ennukuntanu.',
      },
      keyIdeas: [
        {
          en: 'At least two real limits, such as WebKit-not-Safari, no IE, no native apps, bundled versions or Java',
          te: 'Kanisam rendu nijamaina limits: WebKit, Safari kaadu, IE ledu, native apps ledu, bundled versions, Java',
        },
        {
          en: 'When Selenium or Appium is the better pick, for a reason',
          te: 'Selenium leka Appium ela manchi pick, karanam tho',
        },
        {
          en: 'A calm tone: limits as facts, not complaints',
          te: 'Prasanthamaina tone: limits facts laaga, complaints laaga kaadu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'See two of the limits on your own machine. Then write your honest list. It is short, and it is yours.',
        te: 'Nee machine lo rendu limits chudu. Taruvata nee nijayithi list rayi. Adi chinnadi, nee sontham.',
      },
      steps: [
        {
          text: {
            en: 'List the browsers Playwright downloaded for this version.',
            te: 'Ee version kosam Playwright download chesina browsers list chey.',
          },
          command: 'npx playwright install --list',
        },
        {
          text: {
            en: 'The folder names end in build numbers, such as `webkit-2388`. Those are pinned to the Playwright version. The `webkit` folder is a build of the engine, not Safari. Your numbers can differ, and the output also lists the project folders it came from.',
            te: 'Folder peru last lo build numbers untayi, `webkit-2388` laanti. Avi Playwright version ki pin ayi untayi. `webkit` folder engine build, Safari kaadu. Nee numbers veru undochu, output lo project folders kuda untayi.',
          },
          code: { lang: 'text', code: browsersResult },
        },
        {
          text: {
            en: 'Open your notes file and add this. Write three limits in your own words, and one situation where you would pick Selenium or Appium.',
            te: 'Nee notes file open chesi idi add chey. Moodu limits nee maatallo rayi, Selenium leka Appium ennukune oka sandarbham kuda.',
          },
          code: { lang: 'text', filename: 'playwright-interview.md', code: notesLesson4 },
        },
      ],
      expect: {
        en: 'A list of browser folders with build numbers, and three limits in your notes, each in one sentence.',
        te: 'Build numbers unna browser folders list, nee notes lo moodu limits, prathidi oka sentence lo.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The list shows no browsers, or is empty',
            te: 'List lo browsers levu, leka khaali',
          },
          fix: {
            en: 'Run `npx playwright install` once to download them, then run the list again.',
            te: '`npx playwright install` okasari run chesi download chey, taruvata list malli run chey.',
          },
        },
      ],
    },
  ],
});
