import { defineLesson } from '../../curriculum';
import { notesLesson1, projectNotes, weakProject } from './specs';
import { listResult, runResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'The first question is almost always about your project. It is not a trap: they want to hear one thing you did, told clearly. Use four parts: **context**, **your part**, **a decision** and **an outcome**. Context is what the suite tests and how big it is. Your part is what you personally changed, and a decision is what you chose and why. The outcome is a number before and a number after. You already know all this, so here you practise saying it.',
        te: 'Modati question daadapu eppudu nee project gurinche. Adi trap kaadu: nuvvu chesina oka vishayam clear ga cheppadam vinalani anukuntaru. Nalugu bhaagalu vaadu: **context**, **nee part**, **oka decision**, **oka outcome**. Context ante suite em test chesthundo, entha pedda daano. Nee part ante nuvvu personal ga em maarchavo, decision ante em ennukunnavo, enduku ennukunnavo. Outcome ante mundu oka number, taruvata oka number. Idi neeku ippatike telusu, so ikkada cheppadam practise chesthav.',
      },
      code: {
        lang: 'text',
        wrap: true,
        filename: 'the four parts, with an example',
        code: `Context   A bank's payments page: 60 tests, and a full run of 25 minutes.
My part   I created each test's account through the API, not through the sign-up screen.
Decision  I did it because sign-up took most of every test's time.
Outcome   The full run went from 25 minutes to 9, and the 5 flaky tests went to 0.`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'Two answers to "Tell me about your project." Which one would the interviewer still remember an hour later? What does it have that the other does not?',
        te: '"Tell me about your project" ki rendu answers. Oka gantalo taruvata interviewer ki ye answer gurtu untundi? Daaniki unnadi inkodaaniki lenidi enti?',
      },
      code: {
        lang: 'text',
        wrap: true,
        code: `A  "I do test automation on a banking app. I work on regression tests and fix issues
   when they come up. The team is good and we release often."

B  "I test an insurance claims form: 85 tests that took 30 minutes. I found that 14 of them
   waited with fixed sleeps, so I changed them to wait for the page. The run is now
   12 minutes, and the sleeps are gone."`,
      },
      nudge: {
        en: 'Try asking each answer a follow-up question. Which one gives you something to ask?',
        te: 'Prathi answer ni oka follow-up question adagadaniki try chey. Edi neeku adagadaniki emi istundi?',
      },
      reveal: {
        en: '**B.** It is not longer or cleverer. It has things you can picture: a number, one thing the person did, and a reason.\n\nA has nothing in it that is untrue. It is just general, so the interviewer has no question to ask next.\n\nB gives them three: why sleeps, how do you wait instead, how did you find the 14. That is good for you, because you choose where the conversation goes, and you know the answers.',
        te: '**B.** Adi podavaina, telivaina kaadu. Daaniki oohinchukogalige vishayalu unnayi: oka number, aa manishi chesina oka pani, oka karanam.\n\nA lo abaddham emi ledu. Adi general ga undi anthe, so interviewer ki taruvata adagadaniki question undadu.\n\nB lo moodu untayi: sleeps enduku, daaniki badulu ela wait chesav, aa 14 ela kanipettav. Idi neeku manchidi, endukante conversation ekkadiki veltundo nuvve ennukuntav, answers neeku telusu.',
      },
    },

    /* 3. Do: pick the facts that tell the story, from a pile that also holds noise */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'The notes hold eight facts and only some of them tell the story. She has to choose: the size, the run time before and after, the flaky count, one thing she did and why. Then she has to put them in an order a listener can follow. Nothing in the Show step names these numbers, so she cannot copy them across. The laptop and the ticket count are noise she has to leave out, and the answer needs "I" and a reason.',
      prompt: {
        en: 'Rewrite this answer using the notes. Say what you did, and why, and give the numbers that show what changed. Four or five sentences.',
        te: 'Ee answer ni notes vaadi marchi rayi. Nuvvu em chesavo, enduku chesavo, em maarindo chupinche numbers cheppu. Nalugu leka aidu sentences.',
      },
      context: {
        lang: 'text',
        wrap: true,
        filename: 'your notes',
        code: projectNotes,
      },
      buggy: { lang: 'text', wrap: true, code: weakProject },
      check: {
        accept: [
          // Case-insensitive: on a phone she may well type "i", and that is still her saying what she did.
          /^(?=[\s\S]*\b140\b)(?=[\s\S]*\b38\b)(?=[\s\S]*\b11\b)(?=[\s\S]*\b9\b)(?=[\s\S]*\bI\b)(?=[\s\S]*(?:because|since|so that|instead of|rather than|decided|chose))/i,
        ],
        almost: [
          {
            when: /^[^\d]*$/,
            say: {
              en: 'Almost — there is no number in it yet. Look at the notes: which numbers would make a stranger believe you?',
              te: 'Daggaraki vachav — inka daanilo oka number kuda ledu. Notes chudu: ye numbers oka kotha manishiki nee maata nammistayi?',
            },
          },
          {
            when: /^(?![\s\S]*\b38\b)|^(?![\s\S]*\b11\b)/,
            say: {
              en: 'Almost — look at the outcome. The run time before and after is the number people remember. Both are in the notes.',
              te: 'Daggaraki vachav — outcome chudu. Mundu, taruvata run time janalaku gurtu undi number. Rendu notes lo unnayi.',
            },
          },
          {
            when: /^(?![\s\S]*\b9\b)/,
            say: {
              en: 'Almost — one more number belongs in the outcome: how many tests were flaky before. Find it in the notes.',
              te: 'Daggaraki vachav — outcome lo inko number undali: mundu enni tests flaky. Notes lo chudu.',
            },
          },
          {
            when: /^(?![\s\S]*\b140\b)/,
            say: {
              en: 'Almost — a listener needs the size first, to know how big this was. Look for how many tests there were.',
              te: 'Daggaraki vachav — vinevaaru ante entha pedda daano telusukovali, so size mundu cheppali. Enni tests unnayo chudu.',
            },
          },
          {
            when: /^(?![\s\S]*\bI\b)/i,
            say: {
              en: 'Almost — who did the work? Say what **you** did, with "I". It is your project to talk about.',
              te: 'Daggaraki vachav — pani evaru chesaru? Nuvvu em chesavo "I" tho cheppu. Idi nee project, nuvve cheppali.',
            },
          },
          {
            when: /^(?![\s\S]*(?:because|since|so that|instead of|rather than|decided|chose))/i,
            say: {
              en: 'Almost — add the decision. What did you choose, and why? A word like "because" shows the reason.',
              te: 'Daggaraki vachav — decision add chey. Em ennukunnav, enduku? "because" laanti maata karanam chupisthundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at the four parts again: the size, what you did, why you chose it, and the numbers before and after.',
          te: 'Daggaraki vachav — nalugu bhaagalu malli chudu: size, nuvvu em chesavo, enduku ennukunnavo, mundu taruvata numbers.',
        },
      },
      hints: [
        {
          en: 'Read the notes like a stranger would. Which lines tell them how big it was, what you did, and what changed? The laptop and the ticket count do not.',
          te: 'Notes ni oka kotha manishi laaga chadhuvu. Ye lines entha pedda daano, nuvvu em chesavo, em maarindo cheptayi? Laptop, ticket count cheppavu.',
        },
        {
          en: 'Go in this order: the suite and its size, then what I did, then why I chose it, then the numbers before and after. Leave out the team size and the laptop.',
          te: 'Ee order lo vellu: suite, daani size, taruvata nenu em chesanu, enduku ennukunnanu, taruvata mundu, taruvata numbers. Team size, laptop vadileyyi.',
        },
        {
          code: `I worked on an online shop's checkout and account tests: 140 tests in 31 files. A full run took 38 minutes, and 9 tests were flaky. I made each test reuse one stored login, because the same login was repeated 140 times. I also replaced fixed sleeps with web-first assertions, since all 9 flaky tests used a sleep. The full run now takes 11 minutes, and one flaky test is left.`,
          why: {
            en: 'It opens with the size, so the listener knows the scale. Then two things you did, each with a reason. It ends with a number before and a number after, so they can see the change for themselves.',
            te: 'Modata size tho start avthundi, so vinevaariki scale telusthundi. Taruvata nuvvu chesina rendu vishayalu, prathidaaniki oka karanam. Last lo mundu oka number, taruvata oka number, so maarpu vaaru chuduvachu.',
          },
        },
      ],
      success: {
        en: 'Now it has a size, two things you did with reasons, and numbers before and after. An interviewer can ask about any of them, and you know every answer, because it is your work.',
        te: 'Ippudu daanilo size, nuvvu chesina rendu vishayalu karanalatho, mundu taruvata numbers unnayi. Interviewer vaatilo edi adigina nuvvu cheppagalavu, endukante adi nee pani.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'The interviewer says: "Tell me about the project you work on." Say your answer out loud first, in about 45 seconds. Then type what you said. Use your real project, or `ci-practice`.',
        te: 'Interviewer: "Tell me about the project you work on." Mundu nee answer ni gattiga cheppu, sumaaru 45 seconds lo. Taruvata cheppindi type chey. Nee nijamaina project vaadu, leka `ci-practice`.',
      },
      starter: {
        en: 'I work on… My part was… I decided to… because… Now…',
        te: 'Nenu … meeda pani chesthanu. Naa part … Nenu … ani decide ayyanu, endukante … Ippudu…',
      },
      modelAnswer: {
        en: 'I work on the checkout tests for an online shop: 140 tests, and a full run used to take 38 minutes. My part was the speed and the flaky tests. I made every test reuse one stored login, instead of logging in 140 times, because that repeated work was most of the wait. I also replaced fixed sleeps with web-first assertions, because all nine flaky tests used a sleep. The full run is now 11 minutes, and one flaky test is left, which I am still looking at.',
        te: 'Nenu oka online shop checkout tests meeda pani chesthanu: 140 tests, full run ki 38 minutes paduthundedi. Naa part speed, flaky tests. Prathi test oka stored login ni malli vaadelaa chesanu, 140 saarlu login avvadaniki badulu, endukante aa repeat pani ye ekkuva wait. Fixed sleeps ni web-first assertions tho marchanu, endukante anni tommidi flaky tests sleep vaadayi. Ippudu full run 11 minutes, oka flaky test migilindi, daanini inka chustunnanu.',
      },
      keyIdeas: [
        {
          en: 'Context: what the suite tests and how big it is',
          te: 'Context: suite em test chesthundi, entha pedda daano',
        },
        {
          en: 'Your part, said with "I"',
          te: 'Nee part, "I" tho cheppadam',
        },
        {
          en: 'A decision, with its reason',
          te: 'Oka decision, daani karanam tho',
        },
        {
          en: 'An outcome as a number before and a number after',
          te: 'Outcome, mundu oka number, taruvata oka number laaga',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Collect the facts first. An answer built on real numbers is easy to say, because you are only reading out what is true. Use your work project if you can, and `ci-practice` if you want.',
        te: 'Mundu facts collect chey. Nijamaina numbers tho cheppe answer cheppadam sulabham, endukante nuvvu nijam ni chaduvuthunnavu anthe. Veeluithe nee work project vaadu, leka `ci-practice`.',
      },
      steps: [
        {
          text: {
            en: 'In your `ci-practice` folder, ask Playwright how big the suite is.',
            te: 'Nee `ci-practice` folder lo, suite entha pedda daano Playwright ni adugu.',
          },
          command: 'npx playwright test --list',
        },
        {
          text: {
            en: 'The last line is the suite size.',
            te: 'Last line suite size.',
          },
          code: { lang: 'text', code: listResult },
        },
        {
          text: {
            en: 'Now run it, and look at the last line for the run time.',
            te: 'Ippudu run chesi, run time kosam last line chudu.',
          },
          command: 'npx playwright test',
        },
        {
          text: {
            en: 'Yours will show a different time, and a different number of workers. The shape is the same.',
            te: 'Neeku veru time, veru workers sankhya vastundi. Shape ade.',
          },
          code: { lang: 'text', code: runResult },
        },
        {
          text: {
            en: 'Open a notes file outside your repository, so nothing private goes to GitHub.',
            te: 'Repository bayata oka notes file open chey, so private emi GitHub ki vellavu.',
          },
          command: 'code $HOME\\Documents\\playwright-interview.md',
        },
        {
          text: {
            en: 'Paste this in, and fill each line from your own project. Start with the numbers, then say what you did.',
            te: 'Idi paste chesi, prathi line nee project nunchi nimpu. Numbers tho start chesi, tarvatha nuvvu em chesavo cheppu.',
          },
          code: { lang: 'text', filename: 'playwright-interview.md', code: notesLesson1 },
        },
        {
          text: {
            en: 'If your work project has no numbers written down yet, your CI log shows the run time, and your team knows the flaky count. If you have none yet, fill it for `ci-practice`. A learning project told honestly, with exact numbers, is a fine answer.',
            te: 'Nee work project lo numbers inka rayaledu ante, CI log lo run time untundi, flaky count nee team ki telusu. Inka emi ledante, `ci-practice` kosam nimpu. Learning project ni nijayithi ga, exact numbers tho cheppadam manchi answer.',
          },
        },
      ],
      expect: {
        en: 'A notes file with four filled lines and at least two numbers. You can say it out loud in under a minute.',
        te: 'Nalugu lines nimpina notes file, kanisam rendu numbers tho. Nimisham lopala gattiga cheppagalavu.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'PowerShell says `code` is not recognised',
            te: 'PowerShell `code` recognise cheyyadam ledu antundi',
          },
          fix: {
            en: 'Open VS Code, choose File, then New Text File, and save it as `playwright-interview.md` in your Documents folder. The notes work the same.',
            te: 'VS Code open chesi, File, tarvatha New Text File ennuko, Documents folder lo `playwright-interview.md` ga save chey. Notes ade laaga pani chesthayi.',
          },
        },
        {
          symptom: {
            en: 'You cannot think of a decision you made',
            te: 'Nuvvu teesukunna decision emi gurtuku ravadam ledu',
          },
          fix: {
            en: 'Think of a moment you chose between two ways of doing something. A locator, a wait, a way to share a login. Why did you pick that one? That is a decision.',
            te: 'Rendu paddhatula madhya ennukunna oka sandarbham alochinchu. Oka locator, oka wait, login ni share chese paddhati. Adi enduku ennukunnavu? Adi decision.',
          },
        },
      ],
    },
  ],
});
