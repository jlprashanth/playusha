import { defineLesson } from '../../curriculum';
import { tabsSpec } from './specs';
import { policyWrongPage, tabsAwaitFirst, tabsWrongPage } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Clicking a link that opens a new tab fires a `popup` event on the original page. The event is not kept, so start listening first: **listen, act, await**. Keep the promise from `waitForEvent()`, do the action, then `await` the promise to get the new tab. The new tab is its own `Page`, and `page` is still the first one.',
        te: 'Kotha tab teruche link click chesthe, original page meeda `popup` event fire avthundi. Event daachukodu, so mundu vinadam start chey: **listen, act, await**. `waitForEvent()` promise ni pattuko, action cheyyi, tarvatha promise ni `await` chesi kotha tab ni teesuko. Kotha tab daani own `Page`, `page` inkaa first tab eh.',
      },
      code: {
        lang: 'ts',
        code: `const popupPromise = page.waitForEvent('popup');                       // 1. listen
await page.getByRole('link', { name: 'Terms' }).click();               // 2. act
const popup = await popupPromise;                                      // 3. await

await expect(popup.getByRole('heading', { name: 'Terms' })).toBeVisible();
await popup.close();
await expect(page.getByRole('link', { name: 'Terms' })).toBeVisible(); // page is still the first tab`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `String first = driver.getWindowHandle();
driver.findElement(By.linkText("Terms")).click();
for (String handle : driver.getWindowHandles()) {
    if (!handle.equals(first)) driver.switchTo().window(handle);
}
// ... check the heading in the new window, then:
driver.close();
driver.switchTo().window(first);`,
        },
        playwright: {
          lang: 'ts',
          code: `const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Terms' }).click();
const popup = await popupPromise;
await popup.close();`,
        },
        note: {
          en: 'Selenium has one current window, and you move it between handles after the click. Playwright hands you the new tab as an object, and the original `page` keeps working while it is open.',
          te: 'Selenium lo oka current window untundi, click tarvatha handles madhya daanini marustav. Playwright kotha tab ni oka object ga istundi, adi open ga unnappudu original `page` pani chesthune untundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A **Refund policy** link opens a new tab, and the tab opens during the click. Four tests wait for that tab in different orders. Which **pass** and which **stop**? For the ones that stop, how long do they wait, and what does the message say?',
        te: '**Refund policy** link kotha tab ni teruchundi, aa tab click lone teruchukuntundi. Nalugu tests veru veru order lo aa tab kosam wait chesthayi. Edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaatiki entha sepu wait chesthayi, message emi antundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/refunds.spec.ts',
        code: `// helpPage: a Refund policy link that opens a new tab with the heading "Refund policy".

test('A: listen, click, await', async ({ page }) => {
  await page.setContent(helpPage);
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Refund policy' }).click();
  const popup = await popupPromise;
  await expect(popup.getByRole('heading', { name: 'Refund policy' })).toBeVisible();
});

test('B: await, then click', async ({ page }) => {
  await page.setContent(helpPage);
  const popup = await page.waitForEvent('popup', { timeout: 3000 });
  await page.getByRole('link', { name: 'Refund policy' }).click();
});

test('C: click, then listen', async ({ page }) => {
  await page.setContent(helpPage);
  await page.getByRole('link', { name: 'Refund policy' }).click();
  const popup = await page.waitForEvent('popup', { timeout: 3000 });
});

test('D: both at once, click first', async ({ page }) => {
  await page.setContent(helpPage);
  const [, popup] = await Promise.all([
    page.getByRole('link', { name: 'Refund policy' }).click(),
    page.waitForEvent('popup'),
  ]);
  await expect(popup.getByRole('heading', { name: 'Refund policy' })).toBeVisible();
});`,
      },
      nudge: {
        en: 'When does the `popup` event fire, compared with the click? And when does each test start listening, and when does it stop to wait?',
        te: '`popup` event click tho polisthe eppudu fire avthundi? Prathi test eppudu listening start chesthundi, eppudu wait chesthundi?',
      },
      reveal: {
        en: '**A and D pass. B and C stop.**\n\n**B** waits its 3 seconds and stops with `TimeoutError: page.waitForEvent: Timeout 3000ms exceeded while waiting for event "popup"`. The `await` on the first line holds the test there, and the click that would open the tab is on the next line.\n\n**C** stops with the same message. The click had already opened the tab, so the event had come and gone before anything was listening. Whether a late listener hears it depends on how quickly a tab opens, and that is not yours to control.\n\n**D** passes even though the click is written first, because `Promise.all` starts both calls together and the listener is in place before the click has finished. A is the same idea, with the three moves on separate lines.',
        te: '**A, D pass avthayi. B, C aagipothayi.**\n\n**B** 3 seconds wait chesi `TimeoutError: page.waitForEvent: Timeout 3000ms exceeded while waiting for event "popup"` tho aagipothundi. Modati line lo `await` test ni akkade aapesthundi, tab ni teruche click taruvaati line lo undi.\n\n**C** ade message tho aagipothundi. Click appatike tab ni teruchindi, so edaina vinadam start kakamunde event vachi poyindi. Aalasyam ga start chesina listener daanini vintundo ledo, tab entha tvaraga teruchukuntundo meeda aadharapadi undi, adi nee chethilo ledu.\n\n**D** click mundu raasina kuda pass avthundi, endukante `Promise.all` rendu calls ni okesari start chesthundi, click aipoyevariki listener ready ga untundi. A kuda ade idea, moodu moves veru veru lines lo.',
      },
    },

    /* 3. Do: the tab is its own page */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Notice that the output has no word about tabs or events: it is an ordinary "element(s) not found". The listening is already right and the tab does open, so she has to decide which of four plausible changes touches the actual cause: the `expect` asks `page`, the first tab, for a heading that lives in `popup`. Show says the new tab has its own locators but never shows this bug.',
      prompt: {
        en: 'This test opens the **Terms of service** in a new tab. The tab does open, the three moves are in order, and the test still stops after 5 seconds. **Which change makes it pass?**',
        te: 'Ee test **Terms of service** ni kotha tab lo teruchundi. Tab teruchukuntundi, moodu moves order lo unnayi, inkaa test 5 seconds tarvatha aagipothundi. **Ye change daanini pass chesthundi?**',
      },
      context: { lang: 'text', filename: 'terminal: policy.spec.ts', code: policyWrongPage },
      options: [
        {
          label: {
            en: 'Ask the new tab, not `page`: `popup.getByRole(\'heading\', { name: \'Terms of service\' })`',
            te: 'Kotha tab ni adugu: `popup.getByRole(\'heading\', { name: \'Terms of service\' })`',
          },
          correct: true,
          feedback: {
            en: 'The heading is in the new tab, and `page` is still the first tab, which has no such heading. The listening was already right: the test was looking in the other tab.',
            te: 'Heading kotha tab lo undi, `page` inkaa first tab, daanilo aa heading ledu. Listening appatike sarigga undi: test vere tab lo vethukuthundi.',
          },
        },
        {
          label: {
            en: 'Add `await popup.waitForLoadState();` before the `expect`, so the new tab has loaded first',
            te: '`expect` mundu `await popup.waitForLoadState();` add chey, so kotha tab mundu load avthundi',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at which object the `expect` asks. A tab that loads slowly would change how long the heading takes to show up, not which tab the check looks in.',
            te: 'Daggaraki vachav — `expect` ye object ni adugutundo chudu. Tab slow ga load ayite heading raavadaniki pattey time maruthundi, check ye tab lo chustundo kaadu.',
          },
        },
        {
          label: {
            en: 'Call `await popup.bringToFront();` before the `expect`, so the new tab is the one showing',
            te: '`expect` mundu `await popup.bringToFront();` call chey, so kotha tab ne screen meeda untundi',
          },
          correct: false,
          feedback: {
            en: 'Almost — bringing a tab to the front changes which tab is on screen. The `expect` still asks `page`, because a locator belongs to the page it was made from, whichever tab is showing.',
            te: 'Daggaraki vachav — tab ni munduki teste screen meeda ye tab undo maruthundi. `expect` inkaa `page` ne adugutundi, endukante locator ye page nunchi create ayyindo adi daanike chendutundi, ye tab chupisthunnaa.',
          },
        },
        {
          label: {
            en: 'Give the `expect` more time, `{ timeout: 15000 }`, in case the new tab is slow to show it',
            te: '`expect` ki ekkuva time ivvu, `{ timeout: 15000 }`, kotha tab slow ga chupisthe',
          },
          correct: false,
          feedback: {
            en: 'Almost — the log shows one line repeating, `waiting for getByRole(…)`, and the element is never found in 5 seconds because it is not in that tab at all. More time would find it no sooner.',
            te: 'Daggaraki vachav — log lo oke line repeat avthundi, `waiting for getByRole(…)`, aa tab lo element asalu ledu kabatti 5 seconds lo dorakaledu. Ekkuva time ichina daanini ventane dorakadu.',
          },
        },
      ],
      hints: [
        {
          en: 'The tab opens and the listener is first, so the listening is fine. The output says the heading was not found. Found by whom?',
          te: 'Tab teruchukuntundi, listener mundu undi, so listening sarigga undi. Heading dorakaledu ani output cheptundi. Evariki dorakaledu?',
        },
        {
          en: 'The `expect` is written on `page`, the first tab. The heading is in the tab the click opened, and that tab is the variable you got from the third move.',
          te: '`expect` `page` meeda raasaru, adi first tab. Heading click teruchina tab lo undi, aa tab moodo move nunchi vachina variable.',
        },
        {
          text: {
            en: 'Ask `popup`: `await expect(popup.getByRole(\'heading\', { name: \'Terms of service\' })).toBeVisible();`',
            te: '`popup` ni adugu: `await expect(popup.getByRole(\'heading\', { name: \'Terms of service\' })).toBeVisible();`',
          },
          why: {
            en: 'A `Page` object from a popup has all the same methods as `page`, and every locator belongs to the page it was made from. `page` was never the tab that showed the terms.',
            te: 'Popup nunchi vachina `Page` object ki `page` ki unna methods anni untayi, prathi locator ye page nunchi create ayyindo daanike chendutundi. Terms chupinchina tab `page` eppudu kaadu.',
          },
        },
      ],
      success: {
        en: 'A new tab is a separate `Page`, so a locator made from `page` looks in the first tab and one made from `popup` looks in the new one. No switching is needed, and both stay usable while both tabs are open.',
        te: 'Kotha tab veru `Page`, so `page` nunchi chesina locator first tab lo, `popup` nunchi chesindi kotha tab lo vethukuthundi. Switching avasaram ledu, rendu tabs open ga unnantha varaku rendu vaadochu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why does the order have to be listen, act, await, and what happens with a late listener and with an early `await`? Where do you look for the heading afterwards?',
        te: 'Nee maatallo cheppu: order listen, act, await enduku undali, aalasyam ga listener tho, mundu `await` tho emi jarugutundi? Tarvatha heading ni ekkada vethukutav?',
      },
      starter: {
        en: 'The event is not kept, so… an early await… afterwards I look in…',
        te: 'Event daachukodu, so… mundu await…tarvatha nenu … lo vethukuthanu…',
      },
      modelAnswer: {
        en: 'The `popup` event fires at the click and is not kept, so something has to be listening already. I start `page.waitForEvent(\'popup\')` first and keep the promise without awaiting it, I click, and then I `await` the promise to get the new tab. A listener started after the click may hear nothing, because the event has already come and gone, so the test times out. An `await` before the click waits for an event that the next line would cause, so it times out as well. `Promise.all([…])` starts both together and reaches the same result. The new tab comes back as its own `Page`, called `popup`, so I make my locators and assertions from `popup`, and `page` is still the first tab. Nothing needs switching, and I can go on using `page` after the tab is closed.',
        te: '`popup` event click daggare fire avthundi, daachukodu, so mundu nunche edo vintu undali. Nenu `page.waitForEvent(\'popup\')` mundu start chesi promise ni await cheyyakunda pattukuntanu, click chesthanu, tarvatha promise ni `await` chesi kotha tab ni teesukuntanu. Click tarvatha start chesina listener emi vinakapovachu, endukante event appatike vachi poyindi, so test timeout avthundi. Click mundu chesina `await` next line jarigincheyyedi kosam wait chesthundi, adi kuda timeout avthundi. `Promise.all([…])` rendinti okesari start chesi ade result istundi. Kotha tab daani own `Page` ga, `popup` ga vasthundi, so locators, assertions `popup` nunchi chesthanu, `page` inkaa first tab. Emi switch cheyyalsina avasaram ledu, tab close chesaka kuda `page` vaadochu.',
      },
      keyIdeas: [
        {
          en: 'The event is not kept: listen first, keep the promise, act, then `await` it',
          te: 'Event daachukodu: mundu listen chey, promise pattuko, act chey, tarvatha `await` chey',
        },
        {
          en: 'A late listener and an early `await` both end in a timeout, for opposite reasons',
          te: 'Aalasyam ga listener, mundu `await` rendu timeout tho mugustayi, kani veru veru kaaranalatho',
        },
        {
          en: 'The new tab is its own `Page`: locators made from `popup` look in it, and `page` is still the first tab',
          te: 'Kotha tab daani own `Page`: `popup` nunchi chesina locators daanilo vethukuthayi, `page` inkaa first tab',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Read a page in a new tab, close it and carry on in the first one. Then wait for the tab before the click, and ask the first tab for a heading that is in the second.',
        te: 'Kotha tab lo page chadivi, close chesi, first tab lo konasagintchu. Tarvatha click mundu tab kosam wait chesi, first tab ni second lo unna heading adugu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `tabs.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `tabs.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/tabs.spec.ts', code: tabsSpec },
          command: 'npx playwright test tabs.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The first test passes: it reads the heading in the new tab, closes it, and clicks **Continue** on the first tab. The second stops after 3 seconds, because it waits before it clicks. It looks like this.',
            te: 'Modati test pass avthundi: kotha tab lo heading chadivi, close chesi, first tab lo **Continue** click chesthundi. Rendodi 3 seconds tarvatha aagipothundi, endukante click cheyyakamunde wait chesthundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: tabsAwaitFirst },
        },
        {
          text: {
            en: 'In the second test, replace the first two lines after `setContent` with these three, and run again.',
            te: 'Rendo test lo, `setContent` tarvatha first rendu lines ni ee moodu lines tho replace chesi, malli run cheyyi.',
          },
          code: {
            lang: 'ts',
            code: `const popupPromise = page.waitForEvent('popup');
await page.getByRole('link', { name: 'Delivery times' }).click();
const popup = await popupPromise;`,
          },
          command: 'npx playwright test tabs.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Now break the first test on purpose. In its heading line, change `popup.getByRole` to `page.getByRole`, and run it. The tab opens, and the test still stops after 5 seconds. It looks like this.',
            te: 'Ippudu modati test ni kavalane break cheyyi. Daani heading line lo `popup.getByRole` ni `page.getByRole` ga marchi run cheyyi. Tab teruchukuntundi, inkaa test 5 seconds tarvatha aagipothundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: tabsWrongPage },
        },
      ],
      expect: {
        en: 'First run: `1 failed`, `1 passed`. The failure says `Timeout 3000ms exceeded while waiting for event "popup"`. After the three lines: `2 passed`. With `page` in the heading line, the first test stops with `Error: element(s) not found`, and its log says `waiting for getByRole(\'heading\', { name: \'Delivery times\' })`.',
        te: 'First run: `1 failed`, `1 passed`. Aagipoyindi `Timeout 3000ms exceeded while waiting for event "popup"` antundi. Aa moodu lines tarvatha: `2 passed`. Heading line lo `page` unte, modati test `Error: element(s) not found` tho aagipothundi, daani log `waiting for getByRole(\'heading\', { name: \'Delivery times\' })` antundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The second test still says `waiting for event "popup"` after the change',
            te: 'Marpu tarvatha kuda rendo test `waiting for event "popup"` antundi',
          },
          fix: {
            en: 'Check that the old `const popup = await page.waitForEvent(…)` line is gone. If it is still there, the test waits on that line before it ever reaches the click.',
            te: 'Pata `const popup = await page.waitForEvent(…)` line poyindo chudu. Inkaa unte, click daggaraki raakamunde test aa line daggara wait chesthundi.',
          },
        },
      ],
    },
  ],
});
