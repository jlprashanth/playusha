import { defineLesson } from '../../curriculum';
import { placeholderSpec } from './specs';
import { titlePromise } from './real-output';

export default defineLesson({
  id: 'm04-l01-why-async-exists',
  title: {
    en: 'Why async exists: a Promise is a placeholder',
    te: 'Async enduku undi: Promise oka placeholder',
  },
  minutes: 12,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'JavaScript runs your code on one thread, so anything slow, like talking to a browser, cannot be allowed to block it, or the whole program would freeze while it waited. So a slow call returns straight away with a **Promise**: a placeholder that says "the result will be here later". In Java, `page.click()` blocks the thread until the click is done and hands you the answer, so there is nothing to wait for. In TypeScript the same call hands you the placeholder first, and you decide when to wait for the real thing, with `await`.',
        te: 'JavaScript nee code ni okate thread meeda run chesthundi, so browser tho maatladadam laanti slow pani daanini block cheyyakudadu, lekapothe aa pani ayye varaku motham program freeze avthundi. Anduke slow call ventane **Promise** ni istundi: "result tarvatha ikkada untundi" ani cheppe placeholder. Java lo `page.click()` click ayye varaku thread ni block chesi, answer ni nee chethilo pedutundi, so wait cheyyadaniki emi undadu. TypeScript lo ade call mundu placeholder ni istundi, daani kosam eppudu wait cheyyalo `await` tho nuvve decide chesthav.',
      },
      selenium: {
        java: {
          lang: 'java',
          code: `page.click("#save");                    // returns when the click is done
String text = page.textContent("h1");   // a real String, ready to use`,
        },
        playwright: {
          lang: 'ts',
          code: `page.click('#save');                    // returns a Promise straight away
const text = page.textContent('h1');    // a Promise<string | null>, not a string`,
        },
        note: {
          en: 'In Java the call and the waiting are one step. In TypeScript the call starts the work and gives you a Promise; the waiting is a separate step that you write yourself.',
          te: 'Java lo call, waiting rendu okate step. TypeScript lo call pani start chesi Promise istundi; waiting vere step, daanni nuvve raayali.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'Write down what the terminal prints for this test, line by line and in order, including what `B` shows. In Java, B would only print after the page had been set up. Is that true here?',
        te: 'Ee test ki terminal emi print chesthundo line by line, order lo raayi, `B` emi chupisthundo kuda. Java lo B, page set up ayyaka matrame print avthundi. Ikkada adi nijama?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/order.spec.ts',
        code: `test('order', async ({ page }) => {
  console.log('A');
  const p = page.setContent('<h1>Hello</h1>');
  console.log('B', p);
  await p;
  console.log('C');
});`,
      },
      nudge: {
        en: 'Line 3 calls `setContent`. What does that call give you back, and does it give it back before or after the page is ready?',
        te: 'Line 3 `setContent` ni call chesthundi. Aa call nee ki emi istundi, page ready ayye mundaa tarvata aa?',
      },
      reveal: {
        en: 'It prints `A`, then `B Promise { <pending> }`, then `C`. The call to `setContent` started the work and came back immediately with a placeholder, so at line B the page may not be set up yet, and what `p` holds is the Promise itself, still pending.\n\nOnly the `await p` line waits for the work to finish. A Promise is always in one of three states: pending (not done yet), fulfilled (done, with a value), or rejected (done, with an error). `await` is how you ask for the outcome: the value, or the error thrown at that line.',
        te: 'Idi `A`, tarvatha `B Promise { <pending> }`, tarvatha `C` print chesthundi. `setContent` call pani start chesi, ventane placeholder tho thirigi vachindi, so B line daggara page inka set up avvaledu, `p` lo unnadi Promise eh, inka pending lo.\n\n`await p` line matrame pani aipoye varaku wait chesthundi. Promise ellappudu moodu states lo okati lo untundi: pending (inka kaaledu), fulfilled (ayyindi, oka value tho), leka rejected (ayyindi, oka error tho). `await` ante outcome adagadam: value, leka aa line lo throw ayye error.',
      },
    },

    /* 3. Do: spot the placeholder in output, put the await where it belongs */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Recognise `Promise { <pending> }` in the output as a placeholder that reached `console.log` where a string was wanted, and decide which call returns it and where `await` goes. Show used `click` and `textContent`; this is `title()`, which she has not seen as a Promise.',
      prompt: {
        en: 'A teammate ported this from Java, where `page.title()` returns the title itself. The test even passes, but the output is the line below instead of a title. **Fix the two lines** so the real title is printed.',
        te: 'Oka teammate ee code ni Java nundi port chesadu, akkada `page.title()` title ne istundi. Test pass kuda avthundi, kaani title badulu kinda unna line print avthundi. Real title print ayyela **ee rendu lines fix cheyyi**.',
      },
      context: { lang: 'text', filename: 'terminal: title.spec.ts', code: titlePromise },
      buggy: {
        lang: 'ts',
        filename: 'tests/title.spec.ts',
        code: `const title = page.title();
console.log('Title is', title);`,
      },
      check: {
        accept: [
          /^const title = await page\.title\(\)\nconsole\.log\('Title is', title\)$/,
          /^const title = page\.title\(\)\nconsole\.log\('Title is', await title\)$/,
          /^console\.log\('Title is', await page\.title\(\)\)$/,
        ],
        almost: [
          {
            when: /await console\.log/,
            say: {
              en: 'Almost — `await` goes on the thing that returns the placeholder, not on the line that prints it. Which call gives you the Promise?',
              te: 'Daggaraki vachav — `await` placeholder ichche daani meeda undali, print chese line meeda kaadu. Promise ichche call edi?',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: the output says `Promise { <pending> }`, so a Promise reached `console.log` where a string should be. Which call produced it, and where does `await` turn it into the real title?',
          te: 'Daggaraki vachav — ee part inkosari chudu: output `Promise { <pending> }` antondi, ante string undali anukunna chota Promise `console.log` ki vachindi. Daanini ichchindi e call, `await` daanni real title ga ekkada marchali?',
        },
      },
      hints: [
        {
          en: 'The output has `Promise { <pending> }` where the title should be. Which of the two lines produced the Promise, and which line printed it?',
          te: 'Title undali anukunna chota output lo `Promise { <pending> }` undi. Rendu lines lo e line Promise ni create chesindi, e line print chesindi?',
        },
        {
          en: '`title()` talks to the browser, so it returns a placeholder. `await` swaps the placeholder for the real string, and it has to happen before the value is printed. You can put it on the call, or on the variable that holds the Promise.',
          te: '`title()` browser tho maatladuthundi, anduke placeholder istundi. `await` aa placeholder ni real string tho maarustundi, adi value print ayye mundu jaragali. Daanini call meeda pettochu, leka Promise ni pattukunna variable meeda pettochu.',
        },
        {
          code: `const title = await page.title();
console.log('Title is', title);`,
          why: {
            en: 'With `await`, the line waits for the browser and `title` holds the real string, so `console.log` prints it. Without it, `title` held the placeholder, and printing a placeholder is not an error, which is why the test still passed.',
            te: '`await` unte line browser kosam wait chesthundi, `title` lo real string untundi, `console.log` daanni print chesthundi. Lekapothe `title` lo placeholder undi, placeholder ni print cheyyadam error kaadu, anduke test inka pass ayyindi.',
          },
        },
      ],
      success: {
        en: 'The Promise was always there; `await` is what turned it into a title. Notice that nothing complained: a placeholder printed where a value was wanted is silent.',
        te: 'Promise appudu undi; daanni title ga maarchindi `await`. Gamaninchu, emi complain cheyyaledu: value undali anukunna chota placeholder print ayite silent ga untundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: `page.click()` needs no `await` in Java but does in TypeScript. What is different about how the two run your code?',
        te: 'Nee maatallo cheppu: Java lo `page.click()` ki `await` avasaram ledu, TypeScript lo undi. Rendu languages nee code ni run chese vidhanam lo teda emiti?',
      },
      starter: {
        en: 'In Java the call… but in JavaScript there is one thread, so…',
        te: 'Java lo call… kaani JavaScript lo okate thread undi, so…',
      },
      modelAnswer: {
        en: 'In Java, `click()` blocks the thread: the line does not finish until the click is done, so when you get the result it is real. JavaScript has one thread for everything, so a slow call like talking to a browser cannot block it; it starts the work and returns a Promise, a placeholder for a result that is not there yet. `await` is the point where you say "I need the real value now", and the test waits there for it, or receives its error.',
        te: 'Java lo `click()` thread ni block chesthundi: click ayye varaku line finish avvadu, so result vachinappudu adi real. JavaScript lo anni pananiki okate thread, so browser tho maatladadam laanti slow call daanini block cheyyakudadu; adi pani start chesi Promise istundi, inka lekunda unna result ki placeholder. `await` ante "naaku ippudu real value kavali" ani cheppe chota, test akkade daani kosam wait chesthundi, leka daani error ni andukuntundi.',
      },
      keyIdeas: [
        {
          en: 'JavaScript has one thread, so slow calls cannot block it',
          te: 'JavaScript lo okate thread, so slow calls daanini block cheyyavu',
        },
        {
          en: 'A slow call returns a Promise: a placeholder for a result that is not there yet',
          te: 'Slow call Promise istundi: inka raani result ki placeholder',
        },
        {
          en: '`await` is where you ask for the real value, or the error',
          te: '`await` real value kosam, leka error kosam adige chota',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Look at a placeholder yourself, then ask for the real thing. This one uses the TodoMVC demo from Modules 1 to 3.',
        te: 'Placeholder ni nuvve chudu, tarvatha real thing adugu. Idi Modules 1 nundi 3 lo vaadina TodoMVC demo vaadutundi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make a new file called `placeholder.spec.ts`, paste this in and save.',
            te: '`tests` folder lo `placeholder.spec.ts` ane kotha file create chesi, idi paste chesi save cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/placeholder.spec.ts', code: placeholderSpec },
        },
        {
          text: {
            en: 'Before you run it, decide what line 2 will say. Then run it (`--reporter=list` makes sure the `console.log` lines show up):',
            te: 'Run cheyyakamundu, line 2 emi antundo decide chesuko. Tarvatha run cheyyi (`--reporter=list` tho `console.log` lines kanipisthayi):',
          },
          command: 'npx playwright test placeholder.spec.ts --project=chromium --reporter=list',
        },
        {
          text: {
            en: 'On the `const nav = page.goto(...)` line, add `await` in front of `page.goto`, save, and run again. What does line 2 say now, and what does that tell you about what `await` handed back?',
            te: '`const nav = page.goto(...)` line lo `page.goto` mundu `await` pettu, save chesi, malli run cheyyi. Ippudu line 2 emi antondi, `await` emi thirigi ichchindo adi emi cheptundi?',
          },
          command: 'npx playwright test placeholder.spec.ts --project=chromium --reporter=list',
        },
      ],
      expect: {
        en: 'The first run prints `1 before the call`, then `2 after the call, is nav a Promise? true`, then `3 after the await, the title is React • TodoMVC`, and `1 passed`. After you add `await`, line 2 says `false`: `nav` now holds what the navigation returned, not the placeholder for it.',
        te: 'First run `1 before the call`, tarvatha `2 after the call, is nav a Promise? true`, tarvatha `3 after the await, the title is React • TodoMVC`, mariyu `1 passed` print chesthundi. `await` pettina tarvatha line 2 `false` antundi: `nav` lo ippudu navigation thirigi ichchindi undi, daani placeholder kaadu.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'No `console.log` lines appear, only dots or `1 passed`',
            te: '`console.log` lines emi kanipinchavu, dots leka `1 passed` matrame',
          },
          fix: {
            en: 'Run it with `--reporter=list` as shown. The default report can hide what a test prints.',
            te: 'Chupinchinatlu `--reporter=list` tho run cheyyi. Default report test print chesindi daachipettochu.',
          },
        },
        {
          symptom: {
            en: 'A navigation error, or a timeout on `goto`',
            te: '`goto` meeda navigation error leka timeout',
          },
          fix: {
            en: 'The demo site needs the internet. Open https://demo.playwright.dev/todomvc in a browser to check that you can reach it.',
            te: 'Demo site ki internet kavali. Reach avtunnava ani check cheyyadaniki browser lo https://demo.playwright.dev/todomvc open cheyyi.',
          },
        },
      ],
    },
  ],
});
