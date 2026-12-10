import { defineLesson } from '../../curriculum';
import { getStartdNotFound, titleSelenium, todoCountMismatch } from './real-output';

/** The top lines of two real errors, side by side in one block. */
const twoClocks = [
  '── an expect gave up (the /Selenium/ break) ──',
  ...titleSelenium.split('\n').slice(0, 5),
  '',
  "── a click waited out the test (Lesson 2's break) ──",
  ...getStartdNotFound.split('\n').slice(0, 3),
].join('\n');

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Two different clocks are running. Each `expect` has its own: it keeps checking for up to 5 seconds, then stops with `Timeout: 5000ms` in the error. An action like `click()` has no clock of its own, so it waits until the whole test\'s budget runs out, and the error opens with **Test timeout of 30000ms exceeded**. So the number near the top tells you which clock ran out, and what kind of step was waiting. An `expect` that runs out always prints its call log, but a click stopped by the test clock may print none.',
        te: 'Rendu different clocks run avthuntayi. Prathi `expect` ki sontha clock undi: 5 seconds varaku check chesthune untundi, tarvatha error lo `Timeout: 5000ms` tho aagipothundi. `click()` laanti action ki sontha clock ledu, so motham test budget aipoye varaku wait chesthundi — error **Test timeout of 30000ms exceeded** tho start avthundi. So paina unna number chusthe e clock aipoyindo, e type step wait chesthondo telusthundi. Time aipoyina `expect` eppudu call log print chesthundi, kaani test clock aapina click call log print cheyyakapovachu.',
      },
      code: {
        lang: 'text',
        filename: 'terminal: the top of two errors',
        code: twoClocks,
      },
    },

    /* 2. Predict: how long, and how many reads? */
    {
      kind: 'predict',
      question: {
        en: 'The heading on the Installation page reads `Installation`, and this check expects `Instalation`, one letter short. Which clock runs out, and after roughly how long? How many times do you think Playwright reads the heading before it gives up?',
        te: 'Installation page heading `Installation` ani untundi, ee check `Instalation` expect chesthondi — okka letter thakkuva. E clock aipothundi, daadhapu entha sepatiki? Vadileyakamundhe Playwright heading ni enni sarlu chaduvuthundi anukuntunnav?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/example.spec.ts (second test)',
        code: `test('get started link', async ({ page }) => {
  await page.goto('https://playwright.dev/');

  // Click the get started link.
  await page.getByRole('link', { name: 'Get started' }).click();

  // Expects page to have a heading with the name of Installation.
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Instalation');
});`,
      },
      nudge: {
        en: 'Which line is waiting when the test stops: an action, or an `expect`?',
        te: 'Test aagipoyinappudu e line wait chesthondi: action aa, `expect` aa?',
      },
      reveal: {
        en: 'The `expect` clock, after about 5 seconds: the error says `Timeout:  5000ms`. And the call log shows Playwright reading the heading over and over. First `- locator resolved to <h1 class="hero__title heroTitle_ohkl">…</h1>` with `- unexpected value "Playwright enables reliable web automation for testing, scripting, and AI agents."`, then `13 × locator resolved to <h1>Installation</h1>` with `- unexpected value "Installation"`.\n\nThe first read caught the **home page\'s** heading: the click had started the navigation, but the new page was not there yet. If `expect` checked only once, the test would have stopped on that. It retried, saw the new page arrive, then read `Installation` 13 more times before its 5 seconds ran out. That `13 ×` is the proof that assertions retry. Your number may be a little different.',
        te: '`expect` clock, daadhapu 5 seconds tarvatha: error lo `Timeout:  5000ms` untundi. Call log lo Playwright heading ni malli malli chadavadam kanipisthundi. Mundu `- locator resolved to <h1 class="hero__title heroTitle_ohkl">…</h1>`, `- unexpected value "Playwright enables reliable web automation for testing, scripting, and AI agents."` tho; tarvatha `13 × locator resolved to <h1>Installation</h1>`, `- unexpected value "Installation"` tho.\n\nFirst read **home page** heading ni pattukundi: click navigation start chesindi, kaani kotha page inka raaledu. `expect` okkasaari matrame check chesi unte, test akkade aagipoyedi. Adi retry chesindi, kotha page raavadam chusindi, tarvatha 5 seconds aipoye lopu `Installation` ni inka 13 sarlu chadivindi. Aa `13 ×` eh assertions retry chesthayi ane proof. Nee number konchem different ga undochu.',
      },
    },

    /* 3. Do: tell "slow" apart from "will never match" */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Use the N × line (14 reads, one unchanging value) to tell a slow page apart from an expectation that will never match, and reject "give it more time" in either form. Show only described the two clocks; it never said how to tell slow from stable.',
      prompt: {
        en: 'A teammate sees this and says: "The app is slow to update the count. I\'ll give the check more time with `{ timeout: 15000 }`." Read the call log. What is really going on?',
        te: 'Mana teammate idi chusi antunnaru: "App count ni update cheyyadaniki slow ga undi. `{ timeout: 15000 }` tho check ki inka time istha." Call log chadhuvu. Asalu emi jaruguthondi?',
      },
      context: {
        lang: 'text',
        filename: 'terminal: todos.spec.ts',
        code: todoCountMismatch,
      },
      options: [
        {
          label: {
            en: 'The teammate is right: 5 seconds was not enough for the count to update',
            te: 'Teammate cheppindi nijame: count update avvadaniki 5 seconds saripoledu',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the `14 ×` line again. Playwright read the count 14 times, and every time it said `2 items left`. A slow page would show the value changing between reads; this one never changed.',
            te: 'Daggaraki vachav — `14 ×` line inkosari chudu. Playwright count ni 14 sarlu chadivindi, prathi sari `2 items left` eh. Page slow aithe reads madhyalo value maaruthundi; idi okkasari kuda maaraledu.',
          },
        },
        {
          label: {
            en: 'The count was steady at `2 items left` the whole time; the expected text is one letter off, so no amount of time will help',
            te: 'Count motham time `2 items left` daggare steady ga undi; expected text lo okka letter teda undi, so entha time ichhina help avvadu',
          },
          correct: true,
          feedback: {
            en: 'Yes. 14 reads, the same value each time: the page had settled. The fix is the expected text, `\'2 items left\'`. More time would only make the test take longer to say the same thing.',
            te: 'Avunu. 14 reads, prathi sari same value — page settle ayyipoyindi. Fix expected text lo: `\'2 items left\'`. Inka time isthe, test same vishayam cheppadaniki inka ekkuva sepu teeskuntundi anthe.',
          },
        },
        {
          label: {
            en: 'The test ran out of time, so raise the test timeout instead',
            te: 'Test ki time aipoyindi, so test timeout penchali',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the top: `Timeout:  5000ms` is the `expect` clock, not the test\'s 30 seconds. And whichever clock you raise, a value that never changes will not start matching.',
            te: 'Daggaraki vachav — paina chudu: `Timeout:  5000ms` `expect` clock, test di 30 seconds kaadu. Ye clock penchina, maarani value match avvadam start cheyyadu.',
          },
        },
        {
          label: {
            en: 'The locator found nothing, so the test id is misspelled',
            te: 'Locator emi kanipettaledu, so test id spelling teda undi',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the call log: `locator resolved to <span class="todo-count" …>`. It found the element. What did not match was the text inside it.',
            te: 'Daggaraki vachav — call log chudu: `locator resolved to <span class="todo-count" …>`. Element dorikindi. Match avvanidi daani lopala text.',
          },
        },
      ],
      hints: [
        {
          en: 'The call log has a line that starts with a number and `×`. What does it tell you about how many times Playwright looked?',
          te: 'Call log lo oka number, `×` tho start ayye line undi. Playwright enni sarlu chusindo adi emi cheptundi?',
        },
        {
          en: 'Compare the `unexpected value` with what the test expected, letter by letter. Did the value change between reads, or was it the same every time?',
          te: '`unexpected value` ni test expect chesina daanitho letter by letter compare cheyyi. Reads madhyalo value maarinda, leka prathi sari same aa?',
        },
        {
          text: {
            en: 'The count was steady; the expected text is one letter off.',
            te: 'Count steady ga undi; expected text lo okka letter teda.',
          },
          why: {
            en: '`14 ×` with a single `unexpected value` means Playwright saw the same thing 14 times. The page was done. Waiting longer cannot fix an expectation that does not match what the page settles on.',
            te: '`14 ×` tho okkate `unexpected value` ante Playwright same vishayanni 14 sarlu chusindi. Page ayipoyindi. Page settle ayina daanitho match avvani expectation ni inka wait chesthe fix avvadu.',
          },
        },
      ],
      success: {
        en: 'Telling "slow" apart from "will never match" is most of what timeouts are about, and the `N ×` line is how you tell.',
        te: '"Slow" ki "eppatiki match avvadu" ki teda kanipettadame timeouts lo mukhyamaina vishayam — `N ×` line tho adi telusthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: the same typo in a locator takes 30 seconds to stop a `click()`, but only 5 seconds to stop an `expect`. Why?',
        te: 'Nee maatallo cheppu: locator lo same typo `click()` ni aapadaniki 30 seconds teeskuntundi, kaani `expect` ni aapadaniki 5 seconds e. Enduku?',
      },
      starter: {
        en: 'Because an expect… but a click…',
        te: 'Endukante expect… kaani click…',
      },
      modelAnswer: {
        en: 'Because they run on different clocks. Every `expect` has its own 5-second timeout: it retries for that long, then gives up. An action like `click()` has no timeout of its own by default, so it keeps waiting until the whole test\'s 30-second budget is used up. The error says which one happened: `Timeout: 5000ms` for an assertion, `Test timeout of 30000ms exceeded` for the test.',
        te: 'Endukante avi different clocks meeda run avthayi. Prathi `expect` ki sontha 5-second timeout undi: antha sepu retry chesi, tarvatha vadilesthundi. `click()` laanti action ki default ga sontha timeout ledu, so motham test 30-second budget aipoye varaku wait chesthune untundi. Edi jarigindo error cheptundi: assertion ki `Timeout: 5000ms`, test ki `Test timeout of 30000ms exceeded`.',
      },
      keyIdeas: [
        { en: '`expect` has its own 5-second clock', te: '`expect` ki sontha 5-second clock undi' },
        {
          en: 'An action waits on the test\'s 30-second clock',
          te: 'Action test 30-second clock meeda wait chesthundi',
        },
        {
          en: 'The number in the error says which clock ran out',
          te: 'E clock aipoyindo error lo number cheptundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Break number four. It is the same kind of typo as Lesson 2\'s, but this time inside an `expect`. Time it.',
        te: 'Break number four. Lesson 2 laanti typo ne, kaani ee sari `expect` lopala. Time chudu.',
      },
      steps: [
        {
          text: {
            en: 'In `tests/example.spec.ts`, on the last line of **get started link**, change `name: \'Installation\'` to `name: \'Instalation\'` (one l) and save.',
            te: '`tests/example.spec.ts` lo, **get started link** last line lo `name: \'Installation\'` ni `name: \'Instalation\'` ga maarchu (okka l), save cheyyi.',
          },
        },
        {
          text: { en: 'Run it, and notice how long it takes:', te: 'Run chesi, entha time padthundo gamaninchu:' },
          command: 'npx playwright test example.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Read the error. Find the timeout in it, and compare how long this run took with Lesson 2\'s 30 seconds.',
            te: 'Error chadhuvu. Andulo timeout kanipettu, ee run ki entha time pattindo Lesson 2 lo 30 seconds tho compare cheyyi.',
          },
        },
        {
          text: { en: 'Fix the spelling, save, and run again:', te: 'Spelling fix chesi, save chesi, malli run cheyyi:' },
          command: 'npx playwright test example.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'It stops after about 5 seconds, not 30. The error is `expect(locator).toBeVisible() failed`, with `Timeout: 5000ms` and `Error: element(s) not found`, and the call log only says `waiting for getByRole(\'heading\', { name: \'Instalation\' })`. Same kind of typo as Lesson 2, different clock. After the fix: `2 passed`.',
        te: '30 kaadu, daadhapu 5 seconds lo aagipothundi. Error `expect(locator).toBeVisible() failed`, `Timeout: 5000ms`, `Error: element(s) not found` tho; call log lo `waiting for getByRole(\'heading\', { name: \'Instalation\' })` okkate. Lesson 2 laanti typo ne, clock matram vere. Fix tarvatha: `2 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'It still took about 30 seconds',
            te: 'Inka daadhapu 30 seconds pattindi',
          },
          fix: {
            en: 'The typo probably went into the click line instead. The click is line 14 and the heading check is line 17: check which one you changed.',
            te: 'Typo bahusa click line lo padindi. Click line 14, heading check line 17 — nuvvu edi maarchavo chudu.',
          },
        },
      ],
    },
  ],
});
