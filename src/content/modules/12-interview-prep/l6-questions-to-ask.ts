import { defineLesson } from '../../curriculum';
import { notesLesson6 } from './specs';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'At the end they ask, "Do you have any questions for us?" This is your turn to interview them. A good question has an answer that tells you something about the team. Ask about how tests run, what happens when one goes red, who owns them, and how you would start. Listen for specifics: a number, a name, a short story.',
        te: 'Last lo vallu "Do you have any questions for us?" antaru. Idi nuvvu vallanu interview chese turn. Manchi question answer team gurinchi neeku emi cheptundi. Tests ela run avthayo, okati red ayite em jaruguthundo, avi evari bhaadyatho, nuvvu ela start chestavo adugu. Specifics kosam vinu: oka number, oka peru, oka chinna katha.',
      },
      code: {
        lang: 'text',
        wrap: true,
        filename: 'five questions, and what to listen for',
        code: `How long does the suite take, and when does it run?   A number, and a time such as "on every pull request".
What happens when a test goes red?                      Who looks, and how soon.
Who writes and owns the tests?                          A name or a role, and whether developers write some.
How do testers and developers work together?            An example, such as agreeing test ids in review.
What would my first month look like?                    A plan with a first task, not "we will see".`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'You ask two teams: "How long does your suite take, and what happens when a test goes red?" Team 1 says: "About 14 minutes. The author is pinged and looks the same day." Team 2 says: "It is long. Usually it is fine on a rerun." What does each answer tell you about working there?',
        te: 'Rendu teams ni adugutavu: "How long does your suite take, and what happens when a test goes red?" Team 1: "About 14 minutes. The author is pinged and looks the same day." Team 2: "It is long. Usually it is fine on a rerun." Prathi answer akkada pani cheyyadam gurinchi neeku em cheptundi?',
      },
      nudge: {
        en: 'Count the specifics in each answer: numbers, people, and times.',
        te: 'Prathi answer lo specifics lekkapettu: numbers, manushulu, samayalu.',
      },
      reveal: {
        en: '**Team 1 gave a number, a person and a time.** Somebody owns a red test there, and the suite is short enough to use. That is a team that looks at its tests.\n\n**Team 2 gave no number and nobody.** "Fine on a rerun" can mean the flaky tests are known and ignored. It is a sign, not a verdict. The next question is a gentle one: who tracks which tests are flaky?\n\nYou are not judging them. You are collecting what helps you decide, and the answer is yours to weigh.',
        te: '**Team 1 oka number, oka manishi, oka samayam ichindi.** Akkada red test evaro oka vyakti ki chendutundi, suite vaadadaniki tagina chinnadi. Adi tama tests ni chuse team.\n\n**Team 2 number ivvaledu, evarini cheppaledu.** "Fine on a rerun" ante flaky tests teliyadam, vadilestunnaru ani artham kavachu. Idi sanketham, theerpu kaadu. Taruvata question mrudu ga: ye tests flaky o evaru track chesthunnaru?\n\nNuvvu vallanu judge cheyyatam ledu. Nirnayam teesukodaniki kavalsindi sekarinchatam, tooka vese answer nede.',
      },
    },

    /* 3. Do: choose the follow-up that learns the most */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'A third team answers with a worrying detail: they rerun until green, and then merge. She has to choose a follow-up that finds out more without blaming them. The options are all things a person might say: an easy pleasantry, a blunt "why not fix it", a polite stop, and a question about who looks and whether flaky tests are listed. Show gave the question and what to listen for. It did not say what to ask next when the answer is worrying.',
      prompt: {
        en: 'Which follow-up would tell you the most, and still be a friendly thing to ask?',
        te: 'Ye follow-up neeku ekkuva cheptundi, inka snehapurvakanga adagadaniki baaguntundi?',
      },
      context: {
        lang: 'text',
        wrap: true,
        filename: 'their answer',
        code: `You: "How long does the suite take, and what happens when a test goes red?"

Them: "We have about 600 UI tests and they take around two hours. Some are flaky, so if
the build is red we rerun it until it goes green. Then we merge."`,
      },
      options: [
        {
          label: {
            en: '"That is a lot of tests. Do you plan to add more of them in the next few months?"',
            te: '"That is a lot of tests. Do you plan to add more of them in the next few months?" ani cheppadam',
          },
          correct: false,
          feedback: {
            en: 'Friendly, but it follows the number and skips the worrying part. You would leave without knowing if anyone looks at a red test.',
            te: 'Snehapurvakam, kaani adi number ni anusaristundi, aatankam kaligenchedi vadilestundi. Red test ni evaraina chustaro ledo teliyakunda velthav.',
          },
        },
        {
          label: {
            en: '"When a test first goes red, who looks at it, and is there a list of the flaky ones?"',
            te: '"When a test first goes red, who looks at it, and is there a list of the flaky ones?" ani cheppadam',
          },
          correct: true,
          feedback: {
            en: 'It asks for a person and a list, which are specifics, and it does not blame anyone. If they have both, the rerun is a stopgap. If not, you have learned something real.',
            te: 'Idi oka manishini, oka list ni adugutundi, avi specifics, evarini blame cheyyadu. Rendu unte, rerun oka temporary daari. Lekapothe, nijamaina vishayam telusukunnav.',
          },
        },
        {
          label: {
            en: '"Why don\'t you just fix the flaky tests? It seems like the obvious thing to do."',
            te: '"Why don\'t you just fix the flaky tests? It seems like the obvious thing to do." ani cheppadam',
          },
          correct: false,
          feedback: {
            en: 'It can sound like blame, and they may have a good reason you do not know. Asking how they decide what to fix gets you the same fact more gently.',
            te: 'Idi blame laaga vinipinchachu, neeku teliyani manchi karanam undochu. Em fix cheyyalo ela decide chestaro adagadam ade vishayam ni mrudu ga istundi.',
          },
        },
        {
          label: {
            en: '"Thanks, that was clear. I have no more questions about the tests, so we can move on."',
            te: '"Thanks, that was clear. I have no more questions about the tests, so we can move on." ani cheppadam',
          },
          correct: false,
          feedback: {
            en: 'It is polite, and you lose your best chance to learn how they treat a red test. The question is yours to use.',
            te: 'Idi maryadaga undi, kaani red test ni ela chustaro telusukune nee manchi avakasam podutundi. Question nee vaadukovataniki.',
          },
        },
      ],
      hints: [
        {
          en: 'You want a follow-up that gets a specific answer, and does not ask them to defend themselves. Which options end in a question about people and facts?',
          te: 'Specific answer vachche follow-up kavali, vallanu samarthinchukomani adagakunda. Ye options manushulu, facts gurinchi question tho mugusthayi?',
        },
        {
          en: 'Look at the part that worried you: they rerun until green. A good follow-up asks who looks at a test the first time it is red.',
          te: 'Neeku aatankam kaliginchina bhaagam chudu: green varaku rerun. Manchi follow-up test modati saari red ayinappudu evaru chustaro adugutundi.',
        },
        {
          text: {
            en: 'Ask who looks at a test the first time it goes red, and whether there is a list of flaky tests.',
            te: 'Test modati saari red ayinappudu evaru chustaro, flaky tests list undaa ani adugu.',
          },
          why: {
            en: 'It asks for specifics about the worrying part, and it blames nobody. That makes it easy for them to answer honestly.',
            te: 'Aatankam kaliginche bhaagam gurinchi specifics adugutundi, evarini blame cheyyadu. Daanitho vallu nijayithi ga cheppadam sulabham.',
          },
        },
      ],
      success: {
        en: 'Good follow-up. Their answer to it is the real information. A person and a list mean the rerun is a stopgap, and "nobody" tells you what the work would be.',
        te: 'Manchi follow-up. Daaniki vari answer asalaina information. Oka manishi, oka list unte rerun taatkaalika daari, "evaru ledu" ante pani ela untundo telusthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'They ask: "Do you have any questions for us?" Say two questions you would ask, and what you hope to hear. Say it out loud first, then type.',
        te: 'Vallu: "Do you have any questions for us?" Nuvvu adige rendu questions, ela vinalanukuntavo cheppu. Mundu gattiga, taruvata type chey.',
      },
      starter: {
        en: 'I would ask… because… I hope to hear…',
        te: 'Nenu … adugutanu, endukante … Nenu … vinalani anukuntanu.',
      },
      modelAnswer: {
        en: 'I would ask how long the suite takes and when it runs, because I would like to know that people get feedback before they merge. I hope to hear a number and "on every pull request". And I would ask what happens when a test goes red, because it tells me who owns quality here. I hope to hear a person, and that the flaky tests are tracked and go down over time. If the answers are vague, I would ask a gentler follow-up, and then I would know more about what the work is.',
        te: 'Suite entha sepu paduthundo, eppudu run avthundo adugutanu, endukante merge mundu feedback vastundani telusukovali. Oka number, "on every pull request" vinalani anukuntanu. Taruvata test red ayite em jaruguthundo adugutanu, endukante quality evari bhaadyato adi cheptundi. Oka manishi, flaky tests track ayyi taggadam vinalani anukuntanu. Answers spashtanga lekapothe, mrudu follow-up adugutanu, appudu pani ela untundo ekkuva telusthundi.',
      },
      keyIdeas: [
        {
          en: 'A question about how the suite runs, or what happens when a test is red',
          te: 'Suite ela run avthundo, leka test red ayite em jaruguthundo question',
        },
        {
          en: 'What you hope to hear: specifics, a number or a person',
          te: 'Em vinalanukuntavo: specifics, number leka manishi',
        },
        {
          en: 'A gentle follow-up when the answer is vague',
          te: 'Answer spashtanga lekapothe mrudu follow-up',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'This is the last real task of the course. It is writing, and then a read-through.',
        te: 'Idi course lo chivari real task. Idi rayadam, taruvata oka chadivi cheyyadam.',
      },
      steps: [
        {
          text: {
            en: 'Open your notes file and add this. Write the questions you actually want answered. Mark the three you would ask first.',
            te: 'Nee notes file open chesi idi add chey. Nuvvu nijanga telusukovalanukune questions rayi. Mundu adige moodu mark chey.',
          },
          command: 'code $HOME\\Documents\\playwright-interview.md',
        },
        {
          text: {
            en: 'Paste this.',
            te: 'Idi paste chey.',
          },
          code: { lang: 'text', filename: 'playwright-interview.md', code: notesLesson6 },
        },
        {
          text: {
            en: 'Now read the whole file once, from the top: your project, six answers, a scenario, your limits, and these questions. Do not memorise it. Just see how much is already in your own words.',
            te: 'Ippudu motham file ni okasari, paina nunchi chadhuvu: nee project, aaru answers, oka scenario, nee limits, ee questions. Gurtu pettukoku. Entha ippatike nee maatallo undo chudu.',
          },
        },
        {
          text: {
            en: 'Say your project answer out loud once more, and stop there. Reading it twice this week is enough.',
            te: 'Nee project answer ni inkosari gattiga cheppi, akkade aagu. Ee vaaram rendu saarlu chadivite chalu.',
          },
        },
      ],
      expect: {
        en: 'One notes file, in your words, with your numbers, your limits and your questions. It is yours, and it is ready to read before any interview.',
        te: 'Nee maatallo, nee numbers, nee limits, nee questions tho oka notes file. Adi nee sontham, e interview mundu aina chadavadaniki siddham.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'You cannot think of questions you really want answered',
            te: 'Nuvvu nijanga telusukovalanukune questions gurtuku ravadam ledu',
          },
          fix: {
            en: 'Think of a day at work when a test was red and nobody knew why. What would you have wanted to be different? Turn that into a question.',
            te: 'Pani lo test red ayyi evariki enduko teliyani roju gurtu techuko. Neeku emi veru ga undalani anipinchindi? Daanini question ga maarchu.',
          },
        },
      ],
    },
  ],
});
