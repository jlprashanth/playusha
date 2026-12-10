import { defineLesson } from '../../curriculum';
import { cookieBannerCovered, newsletterCovered } from './real-output';

/** Her test file for the real task. Also what produced `cookieBannerCovered`. */
const coveredSpec = `import { test, expect } from '@playwright/test';

test('sign in', async ({ page }) => {
  await page.setContent(\`
    <h1>Welcome</h1>
    <button onclick="document.querySelector('h1').textContent = 'Signed in'">Sign in</button>
    <div class="cookie-banner" style="position: fixed; inset: 0; background: rgb(0 0 0 / 0.5)">
      <p>We use cookies.</p>
      <button onclick="this.parentElement.remove()">Accept</button>
    </div>
  \`);
  await page.getByRole('button', { name: 'Sign in' }).click({ timeout: 10000 });
  await expect(page.getByRole('heading')).toHaveText('Signed in');
});`;

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Sometimes Playwright finds your element but still cannot click it. Before a click it checks that the element is visible, stable, receives events, enabled and not inert. Receives events means the click would land on it, and not on something lying on top. When a check does not pass, the call log says which one: `element is not visible`, or a line like `<div class="cookie-banner">…</div> intercepts pointer events`, which names the exact element in the way. Playwright keeps retrying until its time runs out, so the useful question is why that element is still on top.',
        te: 'Konni sarlu Playwright nee element ni kanipedthundi, kaani ayina click cheyyalekapothundi. Click mundu adi element visible, stable, receives events, enabled, not inert ga undo check chesthundi. Receives events ante click daani meede padthundi, paina unna inkedaina daani meeda padthundi kaadu. Edaina check pass avvakapothe, edo call log cheptundi: `element is not visible`, leka `<div class="cookie-banner">…</div> intercepts pointer events` laanti line — adi daariki addham unna exact element peru cheptundi. Time aipoye varaku Playwright retry chesthune untundi, so adagalsina question: aa element inka paina enduku undi?',
      },
      code: {
        lang: 'text',
        filename: 'terminal: covered.spec.ts',
        code: cookieBannerCovered,
      },
    },

    /* 2. Predict: what does force: true really do? */
    {
      kind: 'predict',
      question: {
        en: 'A teammate "fixes" the cookie-banner test by changing the click to `click({ force: true })`, which tells Playwright to skip those checks and click anyway. Clicking **Sign in** changes the heading to `Signed in`. Predict: does the test pass now? If not, which line goes red, and what does it say?',
        te: 'Mana teammate cookie-banner test ni "fix" chesaru — click ni `click({ force: true })` ga maarcharu. Ante aa checks skip chesi, ela unna click cheyyamani Playwright ki cheppadam. **Sign in** click chesthe heading `Signed in` ga maaruthundi. Predict cheyyi: ippudu test pass avthunda? Avvakapothe, e line red avthundi, adi emi cheptundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/covered.spec.ts (last two lines)',
        code: `  await page.getByRole('button', { name: 'Sign in' }).click({ force: true });
  await expect(page.getByRole('heading')).toHaveText('Signed in');`,
      },
      nudge: {
        en: '`force` skips the checks. Does it move the banner?',
        te: '`force` checks ni skip chesthundi. Banner ni pakkaki jaruputhunda?',
      },
      reveal: {
        en: 'The click line now goes through without a word, and the test goes red **one line later**: `Expected: "Signed in"`, `Received: "Welcome"`, `14 × locator resolved to <h1>Welcome</h1>`.\n\nThe banner was still on top, so the forced click landed on the banner, exactly where a real user\'s click would land. The Sign in button was never clicked. `force: true` did not fix anything: it hid the real problem and moved the error somewhere less helpful. A user would be stuck behind that banner too, so the first error was reporting a real bug, not a test problem.',
        te: 'Click line ippudu emi anakunda pass avthundi, test **okka line tarvatha** red avthundi: `Expected: "Signed in"`, `Received: "Welcome"`, `14 × locator resolved to <h1>Welcome</h1>`.\n\nBanner inka paine undi, so force chesina click banner meeda padindi — real user click kuda sarigga akkade padthundi. Sign in button asalu click avvaledu. `force: true` emi fix cheyyaledu: asalu problem ni daachi, error ni inka thakkuva help chese chotiki jaripindi. Real user kuda aa banner venaka stuck avtharu — so first error cheppindi real bug, test problem kaadu.',
      },
    },

    /* 3. Do: which fix is right? */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Read the call log to find what is covering the target (a newsletter dialog, not the cookie banner from Show), then use what the log says to rule out force, more time and a new locator, and pick the fix a real user would do. Show gave no fix at all.',
      prompt: {
        en: 'Your **Add to cart** test stops with this error. Read the call log. Which change is right?',
        te: 'Nee **Add to cart** test ee error tho aagipoyindi. Call log chadhuvu. E change correct?',
      },
      context: {
        lang: 'text',
        filename: 'terminal: cart.spec.ts',
        code: newsletterCovered,
      },
      options: [
        {
          label: {
            en: 'Add `force: true` to the click, so it skips the checks and goes through',
            te: 'Click ki `force: true` add cheyyi, appudu adi checks ni vadilesi munduku velthundi',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at what is in the way: a dialog. `force` would skip the check, but the dialog would still be on top, so the click would land on the dialog and Add to cart would never be pressed, just as in the Predict step.',
            te: 'Daggaraki vachav — addham unnadi chudu: oka dialog. `force` check ni skip chesthundi, kaani dialog inka paine untundi — so click dialog meeda padthundi, Add to cart eppatiki press avvadu, Predict step lo laage.',
          },
        },
        {
          label: {
            en: 'Close the newsletter dialog as a user would, with **No thanks**, then click Add to cart',
            te: 'Newsletter dialog ni **No thanks** tho close chesi, Add to cart click cheyyi',
          },
          correct: true,
          feedback: {
            en: 'Yes. The call log named the dialog, so the test does what a user would do: dismiss it, then add to cart. And if that dialog should never have appeared, the error has found a real bug to report. Either way, `force: true` would have hidden it.',
            te: 'Avunu. Call log dialog peru cheppindi, so test user chese pane chesthundi: daanni close chesi, tarvatha add to cart. Aa dialog asalu raakudadu ante, error oka real bug ni kanipettindi — report cheyyali. Ela chusina, `force: true` daanni daachesedi.',
          },
        },
        {
          label: {
            en: 'Give the click more time: `{ timeout: 30000 }`, so the dialog has time to go away',
            te: 'Click ki inka time ivvu: `{ timeout: 30000 }`, dialog povadaniki time dorukuthundi',
          },
          correct: false,
          feedback: {
            en: 'Almost — the call log shows 23 tries over 10 seconds, every one blocked by the same dialog. It is not going away by itself, so more time only means a longer wait for the same error.',
            te: 'Daggaraki vachav — call log lo 10 seconds lo 23 tries, prathi okkatini same dialog aapindi. Adi tanantha tane pothundi ani ledu — inka time isthe same error kosam inka ekkuva wait anthe.',
          },
        },
        {
          label: {
            en: 'Change the locator, because it has found a different button from the one the test meant',
            te: 'Locator maarchu, endukante test anukunna button kakunda vere button dorikindi',
          },
          correct: false,
          feedback: {
            en: 'Almost — the call log says `locator resolved to <button>Add to cart</button>`: it found the right button. The trouble is what is lying on top of it.',
            te: 'Daggaraki vachav — call log lo `locator resolved to <button>Add to cart</button>` undi — sariaina button ne kanipettindi. Problem daani paina unnadi.',
          },
        },
      ],
      hints: [
        {
          en: 'Find the line that ends with `intercepts pointer events`. What element does it name?',
          te: '`intercepts pointer events` tho end ayye line kanipettu. Adi e element peru cheptondi?',
        },
        {
          en: 'It is a `role="dialog"` with the class `newsletter`: a popup over the page. What would a real person do before they could press Add to cart?',
          te: 'Adi `role="dialog"`, class `newsletter` — page meeda oka popup. Add to cart press cheyyakamundhe real person emi chestharu?',
        },
        {
          text: {
            en: 'Close the newsletter dialog first (click No thanks), then click Add to cart.',
            te: 'Mundu newsletter dialog close cheyyi (No thanks click), tarvatha Add to cart click cheyyi.',
          },
          why: {
            en: 'The call log names the element in the way. The test should deal with it the way a user does, not push through it. `force` hides the problem, and more time does not help when the cover never moves.',
            te: 'Addham unna element peru call log cheptundi. Test daanni user laage handle cheyyali, daanni dhaati push cheyyakudadu. `force` problem ni daachesthundi; cover asalu kadalanappudu inka time ichhina help avvadu.',
          },
        },
      ],
      success: {
        en: 'Exactly. Read what is in the way, then deal with it the way a user would.',
        te: 'Exactly. Addham unnadi chadhuvu, tarvatha user laage daanni handle cheyyi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why is `force: true` usually not the answer to `intercepts pointer events`?',
        te: 'Nee maatallo cheppu: `intercepts pointer events` ki `force: true` enduku usually sariaina answer kaadu?',
      },
      starter: {
        en: 'Because the error is telling me…',
        te: 'Endukante error naaku cheptondi…',
      },
      modelAnswer: {
        en: 'Because the error is reporting something real: an element is on top of the one I want, so a real user could not click it either. `force: true` only skips Playwright\'s checks. It does not move the cover, so the click lands on the cover, the test carries on as if it worked, and the problem shows up later somewhere less clear. The fix is to deal with the cover the way a user would, or report it as a bug if it should not be there.',
        te: 'Endukante error real vishayam cheptondi: naaku kaavalsina element paina inko element undi, so real user kuda daanni click cheyyaleru. `force: true` Playwright checks ni skip chesthundi anthe. Cover ni jarapadu — so click cover meeda padthundi, test pani ayinattu munduku velthundi, problem tarvatha inka clear ga leni chota bayatapadthundi. Fix: cover ni user laage handle cheyyadam, leka adi undakudadu ante bug ga report cheyyadam.',
      },
      keyIdeas: [
        { en: 'The cover would block a real user too', te: 'Cover real user ni kuda aaputhundi' },
        {
          en: '`force` skips the checks but does not move the cover',
          te: '`force` checks skip chesthundi kaani cover ni jarapadu',
        },
        {
          en: 'Deal with the cover like a user, or report it',
          te: 'Cover ni user laage handle cheyyi, leka report cheyyi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'The last break of the module: a cookie banner over a button. You will read the error, try the `force: true` "fix", then fix it properly.',
        te: 'Ee module lo last break: button meeda cookie banner. Error chadivi, `force: true` "fix" try chesi, tarvatha sariga fix chesthav.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make a new file called `covered.spec.ts`, paste this in and save. `page.setContent` loads a small page straight from the test, so no website is needed. `{ timeout: 10000 }` gives this one click its own 10-second clock.',
            te: '`tests` folder lo `covered.spec.ts` ane kotha file create chesi, idi paste chesi save cheyyi. `page.setContent` test nunde oka chinna page ni load chesthundi — website avasaram ledu. `{ timeout: 10000 }` ee okka click ki sontha 10-second clock isthundi.',
          },
          code: { lang: 'ts', filename: 'tests/covered.spec.ts', code: coveredSpec },
        },
        {
          text: { en: 'Run it:', te: 'Run cheyyi:' },
          command: 'npx playwright test covered.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Find the `intercepts pointer events` line. Which element does it name?',
            te: '`intercepts pointer events` line kanipettu. Adi e element peru cheptondi?',
          },
        },
        {
          text: {
            en: 'Now try the teammate\'s "fix": change `click({ timeout: 10000 })` to `click({ force: true })`, save, and run again. Which line goes red this time?',
            te: 'Ippudu teammate "fix" try cheyyi: `click({ timeout: 10000 })` ni `click({ force: true })` ga maarchi, save chesi, malli run cheyyi. Ee sari e line red avthundi?',
          },
          command: 'npx playwright test covered.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Fix it properly. Change the click back to `click({ timeout: 10000 })`, and add this line just above it, so the test accepts the cookies first, like a user:',
            te: 'Ippudu sariga fix cheyyi. Click ni malli `click({ timeout: 10000 })` ga maarchi, daaniki mundu ee line add cheyyi — user laage test mundu cookies accept chesthundi:',
          },
          code: { lang: 'ts', code: "  await page.getByRole('button', { name: 'Accept' }).click();" },
        },
        {
          text: { en: 'Save and run again:', te: 'Save chesi malli run cheyyi:' },
          command: 'npx playwright test covered.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'Run 1: after 10 seconds, `TimeoutError: locator.click: Timeout 10000ms exceeded.`, and the call log names `<div class="cookie-banner">…</div>`. Run 2: the click goes through, but line 13 goes red with `Received: "Welcome"`. Run 3: `1 passed`. That makes five different failures this module, each one made on purpose and read to the end.',
        te: 'Run 1: 10 seconds tarvatha `TimeoutError: locator.click: Timeout 10000ms exceeded.`, call log `<div class="cookie-banner">…</div>` peru cheptundi. Run 2: click pass avthundi, kaani line 13 `Received: "Welcome"` tho red avthundi. Run 3: `1 passed`. Ee module lo idi ayidho failure — prathi okkati kaavalane chesinave, chivari varaku chadivinave.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'Without `{ timeout: 10000 }`, I only see `Test timeout of 30000ms exceeded.` and no call log',
            te: '`{ timeout: 10000 }` lekunda run chesthe `Test timeout of 30000ms exceeded.` okkate vasthondi, call log raavatledu',
          },
          fix: {
            en: 'That is how Playwright behaves, not something you did: when the whole test runs out of time while a click is still retrying, whether the call log is printed is a race, and Playwright 1.65 can leave it out. A click with its own timeout reports its own error, call log included. Put `{ timeout: 10000 }` back.',
            te: 'Adi Playwright behaviour, nuvvu chesindi emi kaadu: click inka retry chesthundaga motham test time aipothe, call log print avthundo ledo oka race, Playwright 1.65 daanini vadileyochu. Sontha timeout unna click tana error ni tane report chesthundi, call log tho saha. `{ timeout: 10000 }` malli pettu.',
          },
        },
        {
          symptom: {
            en: 'Run 3 still stops at the Sign in click',
            te: 'Run 3 lo kuda Sign in click daggare aagipothondi',
          },
          fix: {
            en: 'Check that the Accept line is **above** the Sign in click, not after it. The banner has to go before the click.',
            te: 'Accept line Sign in click ki **mundu** undo chudu, tarvatha kaadu. Click kanna mundu banner povali.',
          },
        },
      ],
    },
  ],
});
