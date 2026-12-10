import { defineLesson } from '../../curriculum';
import {
  checkoutActions,
  checkoutClick,
  checkoutRequests,
  ordersActions,
  ordersConsole,
  ordersError,
  ordersOpen,
  ordersRequests,
} from './real-output';

const ordersTrace = 'test-results/orders-place-an-order-chromium-retry1/trace.zip';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A trace is a recording you open after the run. `npx playwright show-trace` opens it in a window. The Actions list has every step with its time, and the one that stopped is shown in red. Click a step to see the page before and after it. The Call tab holds the call log from Module 2, and the Network and Console tabs hold what the page did. Two patterns solve most traces: a long flat gap before the stop, and a request that came back with an error.',
        te: 'Trace anedi run aipoyaka open chese recording. `npx playwright show-trace` daanini oka window lo open chesthundi. Actions list lo prathi step daani time tho untundi, aagipoyina step red lo untundi. Step meeda click chesthe daani mundu mariyu tarvatha page kanipisthundi. Call tab lo Module 2 lo chusina call log untundi, Network, Console tabs lo page emi chesindo untundi. Chaala traces lo rendu patterns pani chesthayi: aagipovadaniki mundu oka podavaina flat gap, leka error tho vachhina request.',
      },
      code: {
        lang: 'bash',
        code: `# the window: Actions, Before and After snapshots, Call, Network, Console, Source
npx playwright show-trace test-results/<folder>/trace.zip

# the same trace as text, in the terminal
npx playwright trace open test-results/<folder>/trace.zip
npx playwright trace actions --grep "Navigate|Click|Expect"
npx playwright trace requests`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'This is everything the terminal told you about the test. The trace is open in front of you. **Name two things** it could show that this message does not.',
        te: 'Terminal ee test gurinchi cheppindi ide. Trace nee mundu open ga undi. Ee message lo lenivi trace chupinchagala **rendu vishayalu** cheppu.',
      },
      code: { lang: 'text', filename: 'terminal: orders.spec.ts', code: ordersError },
      nudge: {
        en: 'The message names the symptom, a status line that never changed. Where could the cause be: in the page, or in what the page asked for?',
        te: 'Message symptom ni cheppindi, status line maaralede. Cause ekkada undochu: page lo, leka page adigina daanilo?',
      },
      reveal: {
        en: '**The action list shows where the time went.** `Navigate` took 20ms and `Click` took 48ms. Then `Expect "toHaveText"` took 5.0s, and the step is shown in red. That is the long flat gap: the click was quick, and then the test waited for text that never came.\n\n**The Network tab shows what the page asked for.** There are two requests, and the second is `POST orders` with status `500`.\n\n**The Console tab shows what the page said.** It printed `POST /api/orders failed with 500`.\n\nSo the test is fine. The page sent the order, the server answered with an error, and the status line stayed on `Placing order`. The message only showed the end of that.',
        te: '**Action list time ekkada poyindo chupistundi.** `Navigate` 20ms, `Click` 48ms. Tarvatha `Expect "toHaveText"` 5.0s tisukundi, aa step red lo kanipisthundi. Adi podavaina flat gap: click vegam ayyindi, tarvatha test raani text kosam wait chesindi.\n\n**Network tab page emi adigindo chupistundi.** Rendu requests unnayi, rendodi `POST orders`, status `500`.\n\n**Console tab page emi cheppindo chupistundi.** Adi `POST /api/orders failed with 500` ani print chesindi.\n\nSo test baagane undi. Page order pampindi, server error tho answer ichindi, status line `Placing order` daggare aagipoyindi. Message ee ending ni matrame chupinchindi.',
      },
    },

    /* 3. Do: a gap with a clear cause in the network list */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'The click waits the full 5 seconds, which looks like a timing problem, and a bigger timeout or a force click are the quick reactions. The call log says the button was found but never enabled, and the request list has one 500. She has to join the two: the gap is the symptom, the request is the cause. The right next step is to take the failed request to whoever owns it, not to change the test.',
      prompt: {
        en: 'The test stops at the **Pay now** click. These are three views of its trace: the action list, the call log of the step that stopped, and the requests. What do you do next?',
        te: 'Test **Pay now** click daggara aagipothundi. Idi daani trace lo moodu views: action list, aagipoyina step yokka call log, requests. Next emi chesthav?',
      },
      context: {
        lang: 'text',
        filename: 'terminal: checkout trace',
        code: `> npx playwright trace actions --grep "Navigate|Fill|Click|Expect"
${checkoutActions}

> npx playwright trace action 12
${checkoutClick}

> npx playwright trace requests
${checkoutRequests}`,
      },
      options: [
        {
          label: {
            en: 'Give the click more time with `click({ timeout: 30_000 })`, so the button has time to turn on',
            te: '`click({ timeout: 30_000 })` tho click ki ekkuva time ivvu, button on avvadaniki time dorukuthundi',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the call log again. Every retry says `element is not enabled`. The button was found at once and never turned on, so 30 seconds would be more of the same.',
            te: 'Daggaraki vachav — call log inkosari chudu. Prathi retry lo `element is not enabled` ani undi. Button vedaga ne dorikindi, kani on avvaledu, so 30 seconds ante ade inkaa ekkuva.',
          },
        },
        {
          label: {
            en: 'The address check returned 500, so the button never turned on: report that request',
            te: 'Address check 500 ichindi, so button on avvaledu: aa request ni report chey',
          },
          correct: true,
          feedback: {
            en: 'The gap is the click waiting on a disabled button, and the request list says why: `address-check` came back with `500`, and the page only enables **Pay now** after that check passes. The test is doing what a person would do. The fix is where the 500 comes from.',
            te: 'Gap ante click disabled button kosam wait chesindi, request list enduko cheputhundi: `address-check` `500` tho vachindi, aa check pass ayyaka matrame page **Pay now** ni enable chesthundi. Test manishi chese pane chesthundi. Fix aa 500 ekkadi nunchi vasthundo akkada.',
          },
        },
        {
          label: {
            en: 'Click with `{ force: true }`, so it does not wait for the button to turn on',
            te: 'Button on avvadaniki wait cheyyakunda `{ force: true }` tho click chey',
          },
          correct: false,
          feedback: {
            en: 'Almost — `force` skips the checks, so the click would go through. But a disabled button does nothing when it is clicked, and the test would stop later, at the `expect`, with the cause hidden.',
            te: 'Daggaraki vachav — `force` checks ni skip chesthundi, so click velthundi. Kani disabled button click chesina emi cheyyadu, test tarvatha `expect` daggara aagipothundi, cause daagipothundi.',
          },
        },
        {
          label: {
            en: 'The button locator does not match the page, so change it to a better one',
            te: 'Button locator page tho match avvadam ledu, so daanini inkoka manchi daaniki marchu',
          },
          correct: false,
          feedback: {
            en: 'Almost — the call log starts with `locator resolved to <button id="pay" disabled>Pay now</button>`. The locator found the right button. It was the button that was switched off.',
            te: 'Daggaraki vachav — call log `locator resolved to <button id="pay" disabled>Pay now</button>` tho start avthundi. Locator correct button ni kanukkundi. Aa button ye off lo undi.',
          },
        },
      ],
      hints: [
        {
          en: 'Read the first lines of the call log. Was the button found? What did every retry say about it?',
          te: 'Call log modati lines chudu. Button dorikinda? Prathi retry daani gurinchi emi chepindi?',
        },
        {
          en: 'The button was found and it was disabled. The page enables it after something finishes. Which row in the requests list could be that something?',
          te: 'Button dorikindi, kani disabled ga undi. Edo aipoyaka page daanini enable chesthundi. Requests list lo ye row ade avvachu?',
        },
        {
          text: {
            en: 'The address check returned 500. Report that request.',
            te: 'Address check 500 ichindi. Aa request ni report chey.',
          },
          why: {
            en: 'The page enables **Pay now** only after `address-check` succeeds, and it returned `500`. The long gap is the click waiting for a button that could not turn on.',
            te: '`address-check` success ayyaka matrame page **Pay now** ni enable chesthundi, adi `500` ichindi. Podavaina gap ante, on avvani button kosam click wait chesindi.',
          },
        },
      ],
      success: {
        en: 'The flat gap showed where the test waited, and the request list showed why. A 500 on the call that enables the button is a fault in the app or in the setup, so the evidence goes to whoever owns it, and the test stays as it is.',
        te: 'Flat gap test ekkada wait chesindo chupinchindi, request list enduku ani chupinchindi. Button ni enable chese call meeda 500 ante app lo leka setup lo fault, so evidence ni daani owner ki ivvali, test alaage undali.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what are the first two things you look for in a trace, and what does each one tell you? Where is the Module 2 call log in it?',
        te: 'Nee maatallo cheppu: trace lo modata chuse rendu vishayalu emiti, avi ninnu emi chebuthayi? Module 2 call log daanilo ekkada undi?',
      },
      starter: {
        en: 'First I look at the action list for… Then the network for…',
        te: 'Modata action list lo… Tarvatha network lo…',
      },
      modelAnswer: {
        en: 'First the action list, for a long flat gap. Most steps take milliseconds, so one that takes 5 seconds, shown in red, is where the test waited. The gap tells me where, and not why. For why I click that step and read the Call tab, which is the same call log as in Module 2: `element is not enabled`, or `intercepts pointer events`. Second, the Network tab, for a request that came back with an error such as 500. If one did, the test may be fine and the app or its setup is the problem, and the Console tab often shows the page\'s own message about it. The before and after snapshots then show what the page looked like at that step.',
        te: 'Modata action list, podavaina flat gap kosam. Chaala steps milliseconds lo avthayi, so 5 seconds teesukuni red lo unna step ye test wait chesina chota. Gap ekkada ani cheputhundi, enduku ani kaadu. Enduku kosam aa step meeda click chesi Call tab chaduvuthanu, adi Module 2 lo chusina call log ye: `element is not enabled`, leka `intercepts pointer events`. Rendodi Network tab, 500 laanti error tho vachhina request kosam. Unte test baagane undochu, app leka daani setup lo problem, Console tab lo page ee gurinchi cheppina message kuda kanipinchochu. Before, after snapshots aa step lo page ela undo chupistayi.',
      },
      keyIdeas: [
        {
          en: 'A long flat gap on one step shows where the test waited, and the Call tab shows why',
          te: 'Oka step meeda podavaina flat gap test ekkada wait chesindo chupistundi, Call tab enduku ani chupistundi',
        },
        {
          en: 'The Call tab is the Module 2 call log, so reading it is the same skill',
          te: 'Call tab Module 2 call log ye, so daanini chadavadam ade skill',
        },
        {
          en: 'A request with an error status in Network can mean the app or its setup is at fault, not the test',
          te: 'Network lo error status unna request ante test kaadu, app leka daani setup lo fault ani artham',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Open the trace from the last lesson, and find three things in it: the gap, the request, and the message. First in the Trace Viewer window, then as text in the terminal.',
        te: 'Last lesson lo trace ni open chesi, daanilo moodu vishayalu kanuko: gap, request, message. Modata Trace Viewer window lo, tarvatha terminal lo text ga.',
      },
      steps: [
        {
          text: {
            en: 'Open the trace in the viewer. If you no longer have the file, run the test again with `--retries=1`. The path may differ on your machine, so use the one the last search printed.',
            te: 'Trace ni viewer lo open chey. File ledu anukunte test ni `--retries=1` tho malli run cheyyi. Nee machine lo path vere undochu, last search print chesindi vaadu.',
          },
          command: `npx playwright show-trace ${ordersTrace}`,
        },
        {
          text: {
            en: 'The Actions list is on the left. At the bottom, find `Expect "toHaveText"`. It is shown in red and takes about 5.0s. Everything above it takes milliseconds. That is the gap.',
            te: 'Actions list left side lo untundi. Chivarna `Expect "toHaveText"` kanuko. Adi red lo untundi, daadapu 5.0s teesukuntundi. Daani paina anni milliseconds lo avthayi. Adi gap.',
          },
        },
        {
          text: {
            en: 'Click the `Click` action. Above the page you will see **Before**, **Action** and **After**. Choose **After**: the status line says `Placing order`. Then open the **Call** tab below and read the call log.',
            te: '`Click` action meeda click chey. Page paina **Before**, **Action**, **After** kanipisthayi. **After** select chey: status line `Placing order` antundi. Tarvatha kinda **Call** tab open chesi call log chudu.',
          },
        },
        {
          text: {
            en: 'Open the **Network** tab. Find the row for `orders`: the method is POST and the status is 500. Then open **Console**, which holds the page\'s own message, and **Source**, which highlights the line of your test that stopped.',
            te: '**Network** tab open chey. `orders` row kanuko: method POST, status 500. Tarvatha page message unna **Console**, mariyu aagipoyina nee test line ni highlight chese **Source** open chey.',
          },
        },
        {
          text: {
            en: 'Now the same trace as text, which you can search and paste into a ticket. First open it. It prints a summary.',
            te: 'Ippudu ade trace text ga, daanini search cheyyochu, ticket lo paste cheyyochu. Modata open chey. Summary print chesthundi.',
          },
          command: `npx playwright trace open ${ordersTrace}`,
          code: { lang: 'text', code: ordersOpen },
        },
        {
          text: {
            en: 'List the actions. `--grep` keeps only the rows you name, so the fixture and hook rows stay out of the way. Your row numbers may differ.',
            te: 'Actions list chey. `--grep` nuvvu cheppina rows ni matrame ustundi, so fixture, hook rows daggara undavu. Nee row numbers vere undochu.',
          },
          command: 'npx playwright trace actions --grep "Navigate|Click|Expect"',
          code: { lang: 'text', code: ordersActions },
        },
        {
          text: {
            en: 'Then the requests.',
            te: 'Tarvatha requests.',
          },
          command: 'npx playwright trace requests',
          code: { lang: 'text', code: ordersRequests },
        },
        {
          text: {
            en: 'And the console. Then close the trace.',
            te: 'Mariyu console. Tarvatha trace close chey.',
          },
          command: 'npx playwright trace console',
          code: { lang: 'text', code: ordersConsole },
        },
        {
          text: {
            en: 'The command that closes it.',
            te: 'Daanini close chese command.',
          },
          command: 'npx playwright trace close',
        },
      ],
      expect: {
        en: 'In the window: one red `Expect "toHaveText"` at about 5.0s, a `POST` row with status 500 in Network, and `POST /api/orders failed with 500` in Console. In the terminal: the same three, as the blocks above.',
        te: 'Window lo: oka red `Expect "toHaveText"` daadapu 5.0s tho, Network lo status 500 unna `POST` row, Console lo `POST /api/orders failed with 500`. Terminal lo: ade moodu, paina unna blocks laage.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The Trace Viewer window does not open',
            te: 'Trace Viewer window open avvadam ledu',
          },
          fix: {
            en: 'Go to trace.playwright.dev in a browser and drop the `trace.zip` onto the page. It opens the file on your own machine and does not upload it.',
            te: 'Browser lo trace.playwright.dev ki velli `trace.zip` ni aa page meeda drop chey. Adi file ni nee machine lone open chesthundi, upload cheyyadu.',
          },
        },
        {
          symptom: {
            en: '`npx playwright trace` says it is not a known command',
            te: '`npx playwright trace` known command kaadu antundi',
          },
          fix: {
            en: 'Your Playwright is older than the text commands. Run `npm install -D @playwright/test@latest`, and the window will still work in the meantime.',
            te: 'Nee Playwright text commands kante pata version. `npm install -D @playwright/test@latest` run cheyyi, ee madhya window pani chesthune untundi.',
          },
        },
      ],
    },
  ],
});
