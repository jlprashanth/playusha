import { defineLesson } from '../../curriculum';
import { actionabilitySpec } from './specs';
import { movingNotStable } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Before it clicks, Playwright finds the element, then checks that it is **visible**, **stable**, **receives events**, **enabled** and **not inert**. It keeps checking until all of them hold or the timeout runs out. **Stable** means the element has not moved for two animation frames in a row, so a button that is still sliding in is not clicked while it moves. **Not inert** means no `inert` attribute, on the element or a parent, is switching it off. **Receives events** means the topmost thing at the click point must be the element or something inside it, so nothing is covering it. Otherwise something is covering it, and the log says `intercepts pointer events`. This waiting is part of the action itself, so the sleeps and `ExpectedConditions` you wrote in Selenium have no job here.',
        te: 'Click cheyyadaniki mundu Playwright element ni kanukkuni, adi **visible**, **stable**, **receives events**, **enabled**, **not inert** ga undo check chesthundi. Anni kudiraye varaku leka timeout aipoye varaku check chesthune untundi. **Stable** ante element rendu animation frames varaku move avvaledu ani, so inka slide avthunna button move avthunnappudu click avvadu. **Not inert** ante element meeda leka daani parent meeda `inert` attribute daanini off cheyyaledu ani. **Receives events** ante click point daggara topmost ga edi undo adi aa element leka daani lopala edaina avvali, ante daanini evvaru kappaledu. Lekapothe edo daanini kappesindi, log lo `intercepts pointer events` antundi. Ee waiting action lone bhaagam, so Selenium lo nuvvu raasina sleeps, `ExpectedConditions` ki ikkada pani ledu.',
      },
      selenium: {
        java: {
          lang: 'java',
          code: `WebDriverWait wait = new WebDriverWait(driver, Duration.ofSeconds(10));
wait.until(ExpectedConditions.elementToBeClickable(By.id("go"))).click();`,
        },
        playwright: {
          lang: 'ts',
          code: `await page.locator('#go').click();`,
        },
        note: {
          en: '`elementToBeClickable` checks visible and enabled, once you remember to ask for it. Playwright runs its checks before every action without being asked, and it also waits for the element to stop moving and for nothing to cover it.',
          te: '`elementToBeClickable` visible, enabled check chesthundi, nuvvu adagadam gurtu unte. Playwright prathi action mundu adagakundane checks run chesthundi, element move avvadam aapedi varaku, daanini emi kappakunda undedi varaku kuda wait chesthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'Three tests, each clicking a button that is not ready in some way. For each one, say whether it **passes or fails**, and roughly how long it takes. Be careful with B.',
        te: 'Moodu tests, prathi daanilo button edo oka vidhanga ready ga ledu. Prathi daaniki **pass avthundo fail avthundo**, daadhapu entha sepu paduthundo cheppu. B vishayam lo jagratta.',
      },
      code: {
        lang: 'ts',
        filename: 'tests/ready.spec.ts',
        code: `test('A: a button sliding in over 1 second', async ({ page }) => {
  await page.setContent(\`
    <style>
      button { position: absolute; left: 0; animation: slide 1s forwards; }
      @keyframes slide { to { left: 300px; } }
    </style>
    <button onclick="document.title = 'clicked'">Go</button>\`);
  await page.getByRole('button', { name: 'Go' }).click();
  await expect(page).toHaveTitle('clicked');
});

test('B: a button with opacity 0', async ({ page }) => {
  await page.setContent(\`<button style="opacity: 0" onclick="document.title = 'clicked'">Go</button>\`);
  await page.getByRole('button', { name: 'Go' }).click();
  await expect(page).toHaveTitle('clicked');
});

test('C: a button with display none', async ({ page }) => {
  await page.setContent(\`<button style="display: none" onclick="document.title = 'clicked'">Go</button>\`);
  await page.locator('button').click({ timeout: 2000 });
});`,
      },
      nudge: {
        en: 'For each button, which of the five checks (visible, stable, receives events, enabled, not inert) is not true at first, and does it become true by itself?',
        te: 'Prathi button ki, aidu checks (visible, stable, receives events, enabled, not inert) lo edi modata true kaadu, adi tane true avthunda?',
      },
      reveal: {
        en: '**A passes** after about 1.4 seconds. The click did not fire while the button was moving: it waited until the button had stayed in one place for two frames, then clicked it where it ended up. In Selenium this is where you get a click that lands on a spot the button has already left, or `ElementClickInterceptedException`.\n\n**B passes** straight away. Playwright counts an element as visible when it has a non-empty box and no `visibility: hidden`, and `opacity: 0` does neither, so the button is visible, and a click on it works. That is how many hidden-looking file inputs and custom checkboxes are made.\n\n**C stops after 2 seconds.** `display: none` gives the button no box at all, so the log repeats `element is not visible` until the timeout. Nothing is going to change, so waiting does not help.',
        te: '**A pass avthundi**, daadhapu 1.4 seconds tarvatha. Button move avthunnappudu click veyyaledu: button rendu frames varaku okate chota unna varaku wait chesi, aa final chota click chesindi. Selenium lo ikkade button appude vadilesina chota click padatam, leka `ElementClickInterceptedException` vasthundi.\n\n**B ventane pass avthundi.** Playwright element ki empty kaani box undi, `visibility: hidden` ledu ante daanini visible ga paripoyistundi, `opacity: 0` rendu cheyyadu, so button visible, daani meeda click pani chesthundi. Chaala hidden-ga kanipinche file inputs, custom checkboxes ila e create chesthaaru.\n\n**C 2 seconds tarvatha aagipothundi.** `display: none` button ki asalu box ivvadu, so log timeout varaku `element is not visible` ani repeat chesthundi. Emi maaradu, so wait cheyyadam help cheyyadu.',
      },
    },

    /* 3. Do: read the check name in a real log */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Read which actionability check is blocking from the repeated line in the call log (`element is not stable`, not `not enabled` or `intercepts pointer events`) and see that a fixed pause cannot help a page that never settles. Show named the checks; it did not say how to tell them apart in a log.',
      prompt: {
        en: 'A teammate sees this and says: "Playwright is clicking too early. I will put `await page.waitForTimeout(3000)` before the click." Read the call log. What is really going on?',
        te: 'Mana teammate idi chusi antunnaru: "Playwright chaala early ga click chesthondi. Click mundu `await page.waitForTimeout(3000)` pedatha." Call log chadhuvu. Asalu emi jaruguthondi?',
      },
      context: { lang: 'text', filename: 'terminal: moving.spec.ts', code: movingNotStable },
      options: [
        {
          label: {
            en: 'The teammate is right: the button just needs a few seconds to be ready, and 3 seconds will do',
            te: 'Teammate cheppindi nijame: button ready avvadaniki konni seconds kavali, 3 seconds saripothayi',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the repeated line in the log: `element is not stable`, retried again and again. Playwright was already waiting. A pause before the click would only start the same retries 3 seconds later.',
            te: 'Daggaraki vachav — log lo repeat ayye line chudu: `element is not stable`, malli malli retry. Playwright already wait chesthundi. Click mundu pause pedithe, same retries 3 seconds tarvatha start avthayi anthe.',
          },
        },
        {
          label: {
            en: 'The button is disabled, so the click waits for the app to enable it, which can take a while',
            te: 'Button disabled, so app daanini enable chese varaku click wait chesthundi, adi konchem time pattochu',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the check name in the log. A disabled button would say `element is not enabled`. This log says `element is not stable`.',
            te: 'Daggaraki vachav — log lo check peru chudu. Disabled button aite `element is not enabled` antundi. Ee log `element is not stable` antondi.',
          },
        },
        {
          label: {
            en: 'Something is covering the button, so the click cannot reach it until that goes away',
            te: 'Edo button ni kappesindi, so adi povadam varaku click daanini cheraledu',
          },
          correct: false,
          feedback: {
            en: 'Almost — a covered button is reported as `<div …> intercepts pointer events`, as in Module 2. This log never gets that far: it stops at `element is not stable`.',
            te: 'Daggaraki vachav — kappabadina button `<div …> intercepts pointer events` ani vasthundi, Module 2 laage. Ee log antha daaka raadu: `element is not stable` daggare aagipothundi.',
          },
        },
        {
          label: {
            en: 'The button keeps moving, so the `stable` check never passes, and a pause changes nothing',
            te: 'Button move avthune undi, so `stable` check eppatiki pass avvadu, pause pedithe emi maaradu',
          },
          correct: true,
          feedback: {
            en: 'Yes. Every retry says `element is not stable`: the check is doing its job, because a click on a moving target lands wherever the button happens to be at that instant. What has to change is the page, here an animation that never stops, or how the test treats it. More waiting cannot help.',
            te: 'Avunu. Prathi retry `element is not stable` antundi: check tana pani chesthundi, endukante move avthunna target meeda click aa instant lo button ekkada unte akkada padutundi. Maaralsindi page, ikkada eppudu aagani animation, leka test daanini ela treat chesthundo. Inka wait cheyyadam help cheyyadu.',
          },
        },
      ],
      hints: [
        {
          en: 'Find the line that repeats under `waiting for element to be visible, enabled and stable`. What does it say, and does it ever change?',
          te: '`waiting for element to be visible, enabled and stable` kinda repeat ayye line kanipettu. Adi emi antondi, eppudaina maarutunda?',
        },
        {
          en: 'It says `element is not stable` every time. Stable means the element stayed in the same place for two frames. What would have to be true of this button for that to never happen, and would 3 more seconds of waiting change it?',
          te: 'Prathi sari `element is not stable` antondi. Stable ante element rendu frames okate chota undali. Ee button ki adi eppatiki jaragakapovadaniki emi nijam avvali, inka 3 seconds wait chesthe adi maaruthunda?',
        },
        {
          text: {
            en: 'The button never stops moving, so `stable` can never pass.',
            te: 'Button eppudu move avvadam aapadu, so `stable` eppatiki pass avvadu.',
          },
          why: {
            en: 'The log shows the same check, `element is not stable`, retried until the 2 seconds ran out. A pause only delays the first attempt; it does not make a page that keeps moving settle.',
            te: 'Log lo same check, `element is not stable`, 2 seconds aipoye varaku retry avvadam kanipisthundi. Pause first attempt ni delay chesthundi anthe; move avthune unna page ni settle cheyyadu.',
          },
        },
      ],
      success: {
        en: 'The name in the log is the whole diagnosis. `not stable`, `not enabled`, `not visible` and `intercepts pointer events` are four different situations, and four different fixes.',
        te: 'Log lo peru eh motham diagnosis. `not stable`, `not enabled`, `not visible`, `intercepts pointer events` nalugu different situations, nalugu different fixes.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what does "stable" mean, and why does Playwright refuse to click an element that is still moving?',
        te: 'Nee maatallo cheppu: "stable" ante emiti, move avthune unna element ni Playwright enduku click cheyyadu?',
      },
      starter: {
        en: 'Stable means… and if it clicked a moving button…',
        te: 'Stable ante… mariyu move avthunna button ni click chesthe…',
      },
      modelAnswer: {
        en: 'Stable means the element has stayed in the same place for two animation frames in a row. Playwright waits for that because a click happens at one point on the screen: if the button is still sliding, the click lands where the button was a moment ago, or on whatever it was passing over. So before every click it checks that the element is visible, stable, receives events (nothing covers it), enabled and not inert, and it retries until they all hold or the timeout runs out. The log tells you which check kept failing.',
        te: 'Stable ante element rendu animation frames varaku okate chota undadam. Playwright daani kosam wait chesthundi, endukante click screen lo oka point daggara jarugutundi: button inka slide avthunte, click button konchem mundu unna chota padutundi, leka daani meeda daatutunna daani meeda padutundi. So prathi click mundu element visible, stable, receives events (daanini evvaru kappaledu), enabled, not inert ani check chesi, anni kudiraye varaku leka timeout varaku retry chesthundi. Edi aagipothundo log cheptundi.',
      },
      keyIdeas: [
        {
          en: 'Playwright checks visible, stable, receives events, enabled and not inert before an action, and retries',
          te: 'Action mundu Playwright visible, stable, receives events, enabled, not inert check chesi retry chesthundi',
        },
        {
          en: 'Stable means unmoved for two animation frames, so the click lands where the element really is',
          te: 'Stable ante rendu animation frames move avvaledu, so click element nijamga unna chota padutundi',
        },
        {
          en: 'The check named in the log says what to look at',
          te: 'Log lo check peru edi chudalo cheptundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Watch Playwright wait for a button, then make a button that never settles and read what it says. No website is needed.',
        te: 'Playwright button kosam wait chesthunnappudu chudu, tarvatha eppatiki settle avvani button create chesi, adi emi antundo chadhuvu. Website avasaram ledu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `ready.spec.ts`, paste this in and save. Then run it. Before you do, which of the three tests will take the longest?',
            te: '`tests` folder lo `ready.spec.ts` create chesi, idi paste chesi save cheyyi. Tarvatha run cheyyi. Run cheyyakamundu, moodu lo e test ekkuva sepu paduthundo cheppuko.',
          },
          code: { lang: 'ts', filename: 'tests/ready.spec.ts', code: actionabilitySpec },
          command: 'npx playwright test ready.spec.ts --project=chromium --reporter=list',
        },
        {
          text: {
            en: 'In the first test, change `1s forwards` to `1s infinite alternate`, so the button never settles, and run it again. It takes about 5 seconds. Read the call log: which check is repeating?',
            te: 'Modati test lo `1s forwards` ni `1s infinite alternate` ga maarchu, appudu button eppatiki settle avvadu, malli run cheyyi. Daadhapu 5 seconds paduthundi. Call log chadhuvu: e check repeat avthondi?',
          },
          command: 'npx playwright test ready.spec.ts --project=chromium --reporter=list',
        },
        {
          text: {
            en: 'Change it back to `1s forwards` and run once more.',
            te: 'Malli `1s forwards` ki maarchi, inkosari run cheyyi.',
          },
          command: 'npx playwright test ready.spec.ts --project=chromium --reporter=list',
        },
      ],
      expect: {
        en: 'The first run passes all three, and prints `the click took` followed by a number a little over 1000 ms (it varies). The infinite version stops with `TimeoutError: locator.click: Timeout 5000ms exceeded`, and the log repeats `element is not stable` under `waiting for element to be visible, enabled and stable`. After you change it back: `3 passed`.',
        te: 'First run moodu pass avthayi, `the click took` tho paatu 1000 ms kanna konchem ekkuva number print avthundi (maaruthundi). Infinite version `TimeoutError: locator.click: Timeout 5000ms exceeded` tho aagipothundi, log lo `waiting for element to be visible, enabled and stable` kinda `element is not stable` repeat avthundi. Malli maarchaka: `3 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The infinite version passes instead of stopping',
            te: 'Infinite version aagakunda pass avthundi',
          },
          fix: {
            en: 'Check that you changed the animation in the first test, not the second or third, and that the line says `1s infinite alternate` with nothing left of `forwards`.',
            te: 'Nuvvu animation ni modati test lo maarchavo, rendo moodo test lo kaadu ani, line `1s infinite alternate` ani `forwards` migalakunda undo check cheyyi.',
          },
        },
      ],
    },
  ],
});
