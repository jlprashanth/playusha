import { defineLesson } from '../../curriculum';
import { promoSpec } from './specs';
import { promoHang, promoPassed, promoQuick } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'When a test hangs, work through the same order every time. Read the error, then read the call log, which usually names the cause. Check for strict mode, a locator that matches more than one element. Check for an overlay, something covering the element. Check the frame, because an element inside an iframe is invisible to the page. Then run it headed and slow, and open the trace. Only after all that, consider the timeout, and raise it only for a reason you can point at.',
        te: 'Test hang ayithe, prathi sari ade order lo velli. Error chadivi, tarvatha call log chadhuvu, adi chaala sarlu cause peru chepthundi. Strict mode check chey, ante okati kante ekkuva elements match ayye locator. Overlay check chey, ante element ni edaina kappesindemo. Frame check chey, endukante iframe lopala unna element page ki kanipinchadu. Tarvatha headed ga, slow ga run chesi, trace open chey. Ivanni ayyaka matrame timeout gurinchi alochinchu, daanini kuda nuvvu chupinchagala karanam unte matrame penchu.',
      },
      code: {
        lang: 'text',
        code: `1. Read the error        what stopped, and on which line
2. Read the call log     "resolved to 2 elements", "intercepts pointer events", "element is not enabled"
3. Strict mode?          more than one match
4. An overlay?           something is on top of it
5. A frame?              the element is inside an iframe (Module 8)
6. Headed and slow       --headed, slowMo, and the trace
7. The timeout           last`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A click hangs, and the run takes the full 30 seconds. This is what the terminal printed. What does the first line tell you? Where in the output is the cause, and what is it?',
        te: 'Oka click hang ayyindi, run motham 30 seconds teesukundi. Terminal print chesindi idi. Modati line ninnu emi chebuthundi? Output lo cause ekkada undi, adi enti?',
      },
      code: { lang: 'text', filename: 'terminal: promo.spec.ts', code: promoHang },
      nudge: {
        en: 'Skip the browser logs and keep going. Which lines repeat?',
        te: 'Browser logs ni dhatesi mundu ki vellu. Ye lines repeat avthunnayi?',
      },
      reveal: {
        en: '**The first line only says the test ran out of time.** It does not say which step, or why. Many 30-second hangs print nothing else. This run was luckier, and printed more.\n\nThen come the browser logs: a launch line, a process id, and a message that has nothing to do with your test. The call log starts below them.\n\n**The cause is in the call log.** The same group repeats, and the last line of each group says `<div class="newsletter-overlay">…</div> intercepts pointer events`. The button was found and was visible, and something was on top of it. The `57 ×` shows how many times it tried in 30 seconds.\n\nThe code frame at the bottom names the click that was waiting.',
        te: '**Modati line test ki time aipoyindani matrame cheputhundi.** Ye step, enduku ani cheppadu. Chaala 30-second hangs inkaa emi print cheyyavu. Ee run konchem adrushtam, ekkuva print chesindi.\n\nTarvatha browser logs vasthayi: launch line, process id, nee test tho sambandham lenidi oka message. Call log vaati kinda start avthundi.\n\n**Cause call log lo undi.** Ade group repeat avthundi, prathi group chivari line `<div class="newsletter-overlay">…</div> intercepts pointer events` antundi. Button dorikindi, kanipinchindi, kani daani meeda edo undi. `57 ×` 30 seconds lo enni sarlu try chesindo chupistundi.\n\nKinda unna code frame wait chesina click ni cheputhundi.',
      },
    },

    /* 3. Do: make the call log show up sooner */
    {
      kind: 'do',
      task: 'write',
      decision:
        'There are three clocks in a run: the test, each expect, and each action. The output says "Test timeout", which pulls toward changing timeout, but that would only make the whole test shorter or longer. She has to work out that the click is an action, so its own clock is the one to shorten, and that the value must sit well under 30 seconds or the test clock still wins and the call log stays buried.',
      prompt: {
        en: 'The run above took 30 seconds, and the call log was buried under browser output. On most runs it is missing altogether. Write **one line** to add inside `use` in the config, so that a click, fill or any other action gives up well before the test does, and the call log comes first.',
        te: 'Paina run 30 seconds teesukundi, call log browser output kinda daagipoyindi. Chaala runs lo asalu undadu. Config lo `use` lopala add cheyyadaniki **okka line** rayi, click, fill, leka e action ayina test kante chaala mundu ne aagipoyi call log modata ravali.',
      },
      context: {
        lang: 'ts',
        filename: 'playwright.config.ts',
        code: `export default defineConfig({
  timeout: 30_000,
  use: {
    trace: 'on-first-retry',
    // your line goes here
  },
});`,
      },
      answerLang: 'ts',
      placeholder: '…: 5000,',
      check: {
        accept: [/\bactionTimeout: ?(?:(?:[1-9]|1\d|2\d)_?\d{3}|[1-9]\d{2}|(?:[1-9]|1\d|2\d) ?\* ?1000)\b/],
        almost: [
          {
            when: /actionTimeout: ?(?:0\b|[3-9]\d_?\d{3}|\d{6,})/,
            say: {
              en: 'Almost — that is as long as the test\'s own 30 seconds, or longer, so the test clock would still run out first. Pick a number well under 30000.',
              te: 'Daggaraki vachav — adi test 30 seconds antha, leka inka ekkuva, so test clock ye mundu aipothundi. 30000 kante chaala takkuva number pettu.',
            },
          },
          {
            when: /navigationTimeout/,
            say: {
              en: 'Almost — `navigationTimeout` is for `page.goto` and page loads. A click is an action, and it has its own clock.',
              te: 'Daggaraki vachav — `navigationTimeout` `page.goto`, page loads kosam. Click oka action, daaniki thana clock undi.',
            },
          },
          {
            when: /(?<![A-Za-z])timeout: ?\d/,
            say: {
              en: 'Almost — that `timeout` is the clock for the whole test, or for one `expect`. It does not stop a click sooner. The option you want has the word for what a click is in its name.',
              te: 'Daggaraki vachav — aa `timeout` motham test clock, leka oka `expect` di. Adi click ni mundu aapadu. Nuvvu kavalsina option peru lo click ante emito aa maata untundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: the option that limits a single action, such as one click, set to a number well under 30000.',
          te: 'Daggaraki vachav — ee part inkosari chudu: oka action ni, anagaa oka click ni, limit chese option, 30000 kante chaala takkuva number tho.',
        },
      },
      hints: [
        {
          en: 'A run has three clocks: the whole test, each `expect`, and each action such as a click. The 30 seconds came from the first. Which clock belongs to the click?',
          te: 'Run ki moodu clocks: motham test, prathi `expect`, click laanti prathi action. 30 seconds modati daani nundi vachindi. Click ki ye clock?',
        },
        {
          en: 'The option for one action has `action` in its name. Give it a value well under 30000, so the click stops first and prints its own call log.',
          te: 'Oka action option peru lo `action` untundi. Daaniki 30000 kante chaala takkuva value ivvu, so click mundu aagi thana call log print chesthundi.',
        },
        {
          code: 'actionTimeout: 5000,',
          why: {
            en: '`actionTimeout` is the limit for one action. At 5 seconds the click gives up long before the 30-second test clock, and the error is a `TimeoutError` with the call log right under it.',
            te: '`actionTimeout` oka action limit. 5 seconds daggara click, 30-second test clock kante chaala mundu aagipothundi, error `TimeoutError` gaa, call log daani kindane vasthundi.',
          },
        },
      ],
      success: {
        en: 'The timeout you changed is the one that belongs to the click. Because it is well under the test\'s 30 seconds, the click stops first, and its error carries the call log. This lowers the wait to see the cause sooner. It does not hide it.',
        te: 'Nuvvu marchina timeout click ki chendinade. Test 30 seconds kante chaala takkuva kabatti click mundu aagi, daani error call log tho vasthundi. Idi cause ni mundu chudadaniki wait ni tagginchindi. Daanini daachadam ledu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what order do you follow when a test hangs, and why does the timeout come last?',
        te: 'Nee maatallo cheppu: test hang ayinappudu ye order follow avthav, timeout enduku chivarana?',
      },
      starter: {
        en: 'First I… then… and the timeout last because…',
        te: 'Modata nenu… tarvatha… timeout chivarana endukante…',
      },
      modelAnswer: {
        en: 'I read the error first, and then the call log, because it usually names the cause: more than one match, something covering the element, a disabled button. If it says strict mode, I narrow the locator. If it says something intercepts pointer events, I deal with the overlay. If the element should be there and is not, I check whether it is inside an iframe. If it is still unclear, I run it headed and slow, or open the trace, and watch. The timeout comes last because raising it only makes the test wait longer for something that is not going to happen. A hang of 30 seconds hides the call log, so I lower `actionTimeout` to see the cause sooner.',
        te: 'Modata error chaduvuthanu, tarvatha call log, endukante adi chaala sarlu cause cheputhundi: okati kante ekkuva matches, element ni edo kappesindi, disabled button. Strict mode antey locator ni narrow chesthanu. Edo pointer events ni intercept chesthundi antey overlay ni chuskuntanu. Element undali kani ledu antey iframe lopala undemo chusthanu. Inkaa clear ga ledu antey headed ga, slow ga run chesi, leka trace open chesi chusthanu. Timeout chivarana endukante daanini penchadam ante jaragani daani kosam test ni ekkuva sepu wait cheyyinchadame. 30 seconds hang call log ni daachesthundi, so cause ni mundu chudadaniki `actionTimeout` taggisthanu.',
      },
      keyIdeas: [
        {
          en: 'The call log usually names the cause, so read it before touching the test',
          te: 'Call log chaala sarlu cause cheputhundi, so test ni muttakamundu adi chadavu',
        },
        {
          en: 'Strict mode, an overlay and a frame are the three usual causes to check before anything else',
          te: 'Strict mode, overlay, frame ee moodu mundu check chesey usual causes',
        },
        {
          en: 'Raising a timeout only makes the test wait longer; lowering `actionTimeout` shows the call log sooner',
          te: 'Timeout penchadam test ni ekkuva sepu wait cheyisthundi; `actionTimeout` taggisthe call log mundu kanipisthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Run a hang, watch how the output hides the cause, lower the action timeout so it shows, and then follow the order to a fix.',
        te: 'Oka hang run chesi, output cause ni ela daachesthundo chudu, action timeout taggisthe cause ela kanipisthundo chudu, tarvatha order follow chesi fix ki cheru.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `promo.spec.ts` and paste this in. A sign-up banner covers the page, and the test clicks the button underneath it.',
            te: '`tests` folder lo `promo.spec.ts` create chesi idi paste chey. Sign-up banner page ni kappesindi, test daani kinda unna button ni click chesthundi.',
          },
          code: { lang: 'ts', filename: 'tests/promo.spec.ts', code: promoSpec },
        },
        {
          text: {
            en: 'Run it, and wait. It takes about 30 seconds. Read the first line, then scroll past the browser logs to the call log, if there is one. Many runs print only the first line, and that is the problem this lesson fixes. The `57 ×` on your machine will be a different number.',
            te: 'Run chesi wait chey. Daadapu 30 seconds paduthundi. Modati line chadivi, tarvatha browser logs dhaati call log undo chudu. Chaala runs lo modati line matrame vasthundi, ee lesson sarichese samasya adi. Nee machine lo `57 ×` vere number untundi.',
          },
          command: 'npx playwright test promo.spec.ts --project=chromium --reporter=list',
          code: { lang: 'text', code: promoHang },
        },
        {
          text: {
            en: 'Now lower the action clock. Add this line under the import at the top of `promo.spec.ts`, and run again. It takes about 5 seconds, and the call log comes first.',
            te: 'Ippudu action clock taggincu. `promo.spec.ts` paina import kinda ee line add chesi malli run cheyyi. Daadapu 5 seconds paduthundi, call log mundu vasthundi.',
          },
          code: { lang: 'ts', code: `test.use({ actionTimeout: 5000 });` },
          command: 'npx playwright test promo.spec.ts --project=chromium --reporter=list',
        },
        {
          text: {
            en: 'It looks like this. Go down the order: is it strict mode? No, the log says the locator resolved to one button. Is it an overlay? Yes, the log names the `<div class="newsletter-overlay">`.',
            te: 'Idi laage untundi. Order lo kindaki vellu: strict mode aa? Kaadu, locator oka button ki resolve ayindani log cheputhundi. Overlay aa? Avunu, log `<div class="newsletter-overlay">` ni peru chepthundi.',
          },
          code: { lang: 'text', code: promoQuick },
        },
        {
          text: {
            en: 'The banner has a **Close** button. Add this line just above the click on **Buy ticket**, and run again.',
            te: 'Banner ki **Close** button undi. **Buy ticket** click paina ee line add chesi malli run cheyyi.',
          },
          code: { lang: 'ts', code: `await page.getByRole('button', { name: 'Close' }).click();` },
          command: 'npx playwright test promo.spec.ts --project=chromium --reporter=list',
        },
        {
          text: {
            en: 'It passes.',
            te: 'Pass avthundi.',
          },
          code: { lang: 'text', code: promoPassed },
        },
      ],
      expect: {
        en: 'First run: about 30 seconds and `Test timeout of 30000ms exceeded.`, with a call log far down or none at all. Second run: about 5 seconds, `TimeoutError: locator.click: Timeout 5000ms exceeded.` and the call log straight under it, naming the overlay. Third run: `1 passed`.',
        te: 'First run: daadapu 30 seconds, `Test timeout of 30000ms exceeded.`, call log chaala kinda leka asalu undadu. Second run: daadapu 5 seconds, `TimeoutError: locator.click: Timeout 5000ms exceeded.`, daani kindane overlay peru cheppe call log. Third run: `1 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The second run still takes 30 seconds',
            te: 'Second run inkaa 30 seconds paduthundi',
          },
          fix: {
            en: 'The `test.use({ actionTimeout: 5000 });` line must sit at the top level of the file, under the import, and not inside the test.',
            te: '`test.use({ actionTimeout: 5000 });` line file top level lo, import kinda undali, test lopala kaadu.',
          },
        },
        {
          symptom: {
            en: 'The third run says `strict mode violation`',
            te: 'Third run `strict mode violation` antundi',
          },
          fix: {
            en: 'The `Close` click matched more than one button. Check that you pasted the spec as it is, with one **Close** button, and added the line only once.',
            te: '`Close` click okati kante ekkuva buttons ki match ayyindi. Spec ni alaage paste chesavo, okka **Close** button undo, line ni okkasare add chesavo chusuko.',
          },
        },
      ],
    },
  ],
});
