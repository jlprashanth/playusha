import { defineLesson } from '../../curriculum';
import { notesLesson2, weakWhy } from './specs';

/** What a "mechanism" sounds like: something Playwright does that you have seen. */
const MECHANISM =
  'auto-?wait|actionab|waits? (?:for|until)|trace|browser contexts?|isolat|parallel|fixtures?|locator|getByRole|strict mode|route|intercept';
/** A named cost: something Selenium has, or something Playwright does not. */
const COST =
  'Safari|WebKit|Java|Grid|Internet Explorer|\\bIE\\b|real devices?|mobile|Appium|languages?|ecosystem|mature|existing|legacy|lags?|trails?|bundled';
/** Words that make it a slogan. */
const SLOGAN = '\\b(?:modern|outdated|obsolete|dead|trending|everyone|everybody)\\b';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Some questions come up in almost every Playwright interview. You have met each one in this course, so this is practice at saying it. A good answer has three parts: a **claim**, the **mechanism** behind it, and the **cost**. "Playwright is faster" is a slogan. "It waits for the element itself, so I wrote no sleeps" is a reason. Naming a cost makes the reason believable.',
        te: 'Konni questions pratha Playwright interview lo vasthayi. Prathidi ee course lo nuvvu chusavu, so idi cheppadam practise. Manchi answer ki moodu bhaagalu: oka **claim**, daani venuka **mechanism**, **cost**. "Playwright is faster" oka slogan. "It waits for the element itself, so I wrote no sleeps" oka reason. Cost cheppadam reason ni nammadaginadi chesthundi.',
      },
      code: {
        lang: 'text',
        wrap: true,
        filename: 'five short answers, each in two or three sentences',
        code: `Flaky test      Passes and goes red on the same code, with no change. The cause is usually timing,
                shared data or test order. A retry hides it, and the trace shows the cause.

Stale element   Selenium holds a reference to one element. If the page redraws it, the reference is dead.
                A Playwright locator is a recipe, found again on every use, so there is nothing to go stale.

Strict mode     A locator used for an action must match exactly one element. Two matches is an error
                that lists them. It never clicks the first one quietly.

Auto-waiting    Before a click, Playwright waits until the element is visible, stable, receives events,
                enabled and not inert. It retries until all of that holds or the timeout runs out.

Locators        Role and name first, then label or text. A test id when the page gives no name.
                CSS and XPath last.`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'What would you ask this candidate next, and why?',
        te: 'Nuvvu ee candidate ni taruvata em adugutavu, enduku?',
      },
      code: {
        lang: 'text',
        wrap: true,
        code: `Interviewer:  "Why Playwright over Selenium?"
Candidate:    "It is modern and faster, and everyone is moving to it."`,
      },
      nudge: {
        en: 'Pick any word in the answer and ask what it means. Which word can the candidate not explain?',
        te: 'Answer lo edaina oka maata teesuko, daani ardham adugu. Ye maata candidate explain cheyyalemu?',
      },
      reveal: {
        en: 'You might ask, "Faster at what?" or "What does it do differently?"\n\nThe answer has a claim, but no mechanism, so the next question has nothing to hold on to.\n\nThis is why the three parts matter. A reason in your first sentence answers the follow-up before it is asked. And a follow-up is not a trap. It is the interviewer being curious about what you know.',
        te: '"Faster at what?" leka "What does it do differently?" ani adagochu.\n\nAnswer lo claim undi, kaani mechanism ledu, so taruvata question ki pattukodaniki emi undadu.\n\nIdi enduku moodu bhaagalu mukhyam ante: nee modati sentence lo reason unte, adagakamunde follow-up ki answer vachesindi. Follow-up trap kaadu. Nuvvu em telusukunnavo interviewer telusukovalanukuntunnaru anthe.',
      },
    },

    /* 3. Do: add a mechanism and a cost the answer does not have */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'The weak answer is all slogan. She has to decide which Playwright behaviour to name as the mechanism, from what she has used for eleven modules, and which honest cost to add. Show gave five other questions and not this one, so there is no sentence to copy. The choice also has to fit: the cost she names should be a real one, and a cost for Playwright is a reason somebody would stay with Selenium.',
      prompt: {
        en: 'This is a weak answer to "Why Playwright over Selenium?" Rewrite it with one real mechanism and one honest cost. Three or four sentences.',
        te: 'Idi "Why Playwright over Selenium?" ki weak answer. Oka nijamaina mechanism, oka nijayithi cost tho malli rayi. Moodu leka nalugu sentences.',
      },
      buggy: { lang: 'text', wrap: true, code: weakWhy },
      check: {
        accept: [new RegExp(`^(?![\\s\\S]*(?:${SLOGAN}))(?=[\\s\\S]*(?:${MECHANISM}))(?=[\\s\\S]*(?:${COST}))`, 'i')],
        almost: [
          {
            when: new RegExp(SLOGAN, 'i'),
            say: {
              en: 'Almost — one of the words is still a slogan: "modern", "outdated", "everyone". Swap it for what Playwright actually does.',
              te: 'Daggaraki vachav — oka maata inka slogan laage undi: "modern", "outdated", "everyone". Daani badulu Playwright asalu em chesthundo cheppu.',
            },
          },
          {
            when: new RegExp(`^(?![\\s\\S]*(?:${MECHANISM}))`, 'i'),
            say: {
              en: 'Almost — it still has no mechanism. What does Playwright do before a click, or when a test goes red, that you have seen yourself?',
              te: 'Daggaraki vachav — inka mechanism ledu. Click mundu, leka test red ayinappudu Playwright em chesthundo, nuvvu chusindi emi?',
            },
          },
          {
            when: new RegExp(`^(?![\\s\\S]*(?:${COST}))`, 'i'),
            say: {
              en: 'Almost — add the cost. What does Playwright not do, or what does Selenium do that makes a team stay with it?',
              te: 'Daggaraki vachav — cost add chey. Playwright em cheyyadu, leka Selenium em chesthundo, anduke team daanilone untundi?',
            },
          },
        ],
        otherwise: {
          en: 'Almost — read it once more. It needs a real mechanism, and a named cost, and no slogan words.',
          te: 'Daggaraki vachav — inkosari chadhuvu. Nijamaina mechanism, peru petti cheppina cost undali, slogan maatalu undakudadu.',
        },
      },
      hints: [
        {
          en: 'Pick one thing Playwright does that you saw with your own eyes in this course. What did you stop writing, or what did you see when a test went red?',
          te: 'Ee course lo nuvvu swayanga chusina oka vishayam teesuko. Edi rayadam aapesavu, leka test red ayinappudu em chusavu?',
        },
        {
          en: 'Add a mechanism: what it does before each action, or what it records when a test is red. Then one cost: what Selenium does that Playwright does not, or where Playwright is weaker.',
          te: 'Mechanism add chey: prathi action mundu adi em chesthundo, leka test red ayinappudu em record chesthundo. Taruvata oka cost: Selenium em chesthundo Playwright cheyyadu, leka Playwright ekkada weak.',
        },
        {
          code: `Playwright waits for each element to be ready before it acts, so my tests need no sleeps, and its trace shows what happened when one goes red. That cut our flaky tests. The cost is that it has no real Safari, and its Java binding trails the TypeScript one. So a team with a large, stable Java Selenium suite may reasonably stay with Selenium.`,
          why: {
            en: 'The mechanism is the waiting and the trace, and both are things you have used. The cost is two real limits. The last sentence shows judgement: the best tool depends on the team.',
            te: 'Mechanism waiting, trace, rendu nuvvu vaadinavi. Cost rendu nijamaina limits. Last sentence lo judgement undi: manchi tool team ni batti untundi.',
          },
        },
      ],
      success: {
        en: 'It has a claim, a mechanism and a cost, and no slogan. An interviewer can follow up on any part, and you have seen each part yourself.',
        te: 'Daanilo claim, mechanism, cost unnayi, slogan ledu. Interviewer ye bhaagam meedaina follow-up adagagalaru, prathi bhaagam nuvvu swayanga chusavu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'The interviewer asks: "What is auto-waiting, and what does not auto-wait?" Say it out loud first, then type it. Name at least two things that do not wait.',
        te: 'Interviewer: "What is auto-waiting, and what does not auto-wait?" Mundu gattiga cheppu, taruvata type chey. Wait cheyyani kanisam rendu vishayalu cheppu.',
      },
      starter: {
        en: 'Before an action, Playwright waits until… Things that read once do not wait, for example…',
        te: 'Action mundu, Playwright … varaku wait chesthundi. Okasari chadive vaatiki wait ledu, udaaharanaki…',
      },
      modelAnswer: {
        en: 'Before an action like a click, Playwright waits until the element is visible, stable, receives events (not covered by something else), enabled and not inert. It retries until all of that is true or the timeout runs out. Web-first assertions like `toHaveText` retry in the same way. Things that read the page once do not wait: `count()`, `all()`, `isVisible()`, and a plain `expect` on a value I already read. `textContent()` waits only for the element to exist, never for the text to change. For those I wait first with a web-first assertion, and then read.',
        te: 'Click laanti action mundu, Playwright element visible, stable, receives events (inkedi kappakunda), enabled, not inert ayyevaraku wait chesthundi. Anni nijam ayye varaku leka timeout aipoye varaku retry chesthundi. `toHaveText` laanti web-first assertions kuda ade laaga retry chesthayi. Page ni okasari chadive vaatiki wait undadu: `count()`, `all()`, `isVisible()`, nenu mundu chadivina value meeda plain `expect`. `textContent()` element exist avvadaniki matrame wait chesthundi, text maaradaniki kaadu. Vaatiki mundu web-first assertion tho wait chesi, taruvata chaduvutanu.',
      },
      keyIdeas: [
        {
          en: 'The checks before an action: visible, stable, receives events, enabled, not inert',
          te: 'Action mundu checks: visible, stable, receives events, enabled, not inert',
        },
        {
          en: 'Two things that read once: for example `count()` and `isVisible()`',
          te: 'Okasari chadive rendu vishayalu: udaaharanaki `count()`, `isVisible()`',
        },
        {
          en: 'The fix: wait with a web-first assertion, then read',
          te: 'Fix: web-first assertion tho wait chesi, taruvata chadivadam',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Write the answers in your own words. Do not copy the lesson: your own sentences are the ones you can say out loud and defend.',
        te: 'Answers ni nee maatallo rayi. Lesson ni copy cheyyaku: nee sentences ne nuvvu gattiga cheppagalavu, samarthinchagalavu.',
      },
      steps: [
        {
          text: {
            en: 'Open your notes file again, and paste these six headings under what you wrote last time.',
            te: 'Nee notes file malli open chesi, ee aaru headings ni mundu rasina daani krinda paste chey.',
          },
          command: 'code $HOME\\Documents\\playwright-interview.md',
        },
        {
          text: {
            en: 'Under each heading, write two or three sentences. Claim, then mechanism, then cost where there is one.',
            te: 'Prathi heading krinda moodu sentences rayi. Claim, tarvatha mechanism, cost unte adi.',
          },
          code: { lang: 'text', filename: 'playwright-interview.md', code: notesLesson2 },
        },
        {
          text: {
            en: 'Pick two and read them out loud with a timer on your phone. Aim for under 40 seconds each. Say them at the speed you would talk to a friend.',
            te: 'Rendu teesuko, phone lo timer petti gattiga chadhuvu. Okkokkati 40 seconds lopu. Snehithuditho maatladinatlu speed lo cheppu.',
          },
        },
      ],
      expect: {
        en: 'Six headings with your own sentences under them. Two of them you have said out loud in under 40 seconds.',
        te: 'Aaru headings, krinda nee sentences. Vaatilo rendu 40 seconds lopu gattiga cheppav.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'You cannot say an answer in your own words',
            te: 'Oka answer ni nee maatallo cheppalekapotunnav',
          },
          fix: {
            en: 'Open the lesson where you met it. Strict mode is in Module 2, stale elements and locators in Module 3, auto-waiting in Module 4, retries in Module 9. Read it, close it, and write what you remember.',
            te: 'Neeku adi modati saari kanipinchina lesson open chey. Strict mode Module 2 lo, stale elements, locators Module 3 lo, auto-waiting Module 4 lo, retries Module 9 lo. Chadivi, close chesi, gurtunnadi rayi.',
          },
        },
      ],
    },
  ],
});
