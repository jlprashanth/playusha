import { defineLesson } from '../../curriculum';
import { shortcutSpec } from './specs';
import { quantityUnchanged, unknownKeyCtrl } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`locator.press()` focuses the element, then presses one key or a combination such as `Enter`, `Shift+Tab` or `Control+A`. Key names are case sensitive: `Enter` and `ArrowDown` work, while `enter` throws `Unknown key`. `ControlOrMeta` means Control on Windows and Linux and Meta on macOS, so one shortcut runs on every machine. `pressSequentially()` types text, and `press()` sends a single key or combination.',
        te: '`locator.press()` element ni focus chesi, oka key leka `Enter`, `Shift+Tab`, `Control+A` laanti combination press chesthundi. Key names case sensitive: `Enter`, `ArrowDown` pani chesthayi, `enter` `Unknown key` tho error istundi. `ControlOrMeta` ante Windows, Linux lo Control, macOS lo Meta, so oke shortcut anni machines lo run avthundi. `pressSequentially()` text type chesthundi, `press()` oka key leka combination pampistundi.',
      },
      code: {
        lang: 'ts',
        code: `await page.getByLabel('Search').press('Enter');
await page.getByLabel('Note').press('ControlOrMeta+A');
await page.getByLabel('Name').press('Shift+Tab');`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `element.sendKeys(Keys.ENTER);`,
        },
        playwright: {
          lang: 'ts',
          code: `await element.press('Enter');`,
        },
        note: {
          en: 'Selenium names keys in its `Keys` enum, in capitals, such as `Keys.ENTER`. Playwright names them as strings, and the spelling is checked: `Enter` works and `enter` does not.',
          te: 'Selenium keys ki `Keys` enum lo capitals tho peru pedathundi, ex: `Keys.ENTER`. Playwright strings ga peru pedathundi, spelling check chesthundi: `Enter` pani chesthundi, `enter` cheyyadu.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A fruit field lets you press **ArrowDown** to move down a list of Apple, Banana and Cherry, and **Enter** to pick the highlighted one. Four tests press ArrowDown twice and Enter, and expect `Picked: Banana`. Which **pass** and which **stop**? For the ones that stop, how long do they wait, and what does the message say?',
        te: 'Fruit field lo **ArrowDown** press chesthe Apple, Banana, Cherry list lo kindaku velthundi, **Enter** highlight ayinadi enchukuntundi. Nalugu tests ArrowDown rendu sarlu, Enter press chesi `Picked: Banana` ani expect chesthayi. Edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaatiki entha sepu wait chesthayi, message emi antundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/keys.spec.ts',
        code: `// fruitPage: <label>Fruit <input>, a list of three options, and a "Picked: none" status.
// The input has a keydown handler for ArrowDown and Enter.

test('A: press on the field', async ({ page }) => {
  await page.setContent(fruitPage);
  const field = page.getByLabel('Fruit', { exact: true });
  await field.press('ArrowDown');
  await field.press('ArrowDown');
  await field.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Picked: Banana');
});

test('B: page.keyboard, with nothing focused', async ({ page }) => {
  await page.setContent(fruitPage);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Picked: Banana');
});

test('C: page.keyboard, after focus()', async ({ page }) => {
  await page.setContent(fruitPage);
  await page.getByLabel('Fruit', { exact: true }).focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Picked: Banana');
});

test('D: a key name in lower case', async ({ page }) => {
  await page.setContent(fruitPage);
  const field = page.getByLabel('Fruit', { exact: true });
  await field.press('ArrowDown');
  await field.press('enter');
  await expect(page.getByRole('status')).toHaveText('Picked: Apple');
});`,
      },
      nudge: {
        en: 'In B, who receives the keys? Where do they go when no element has been focused?',
        te: 'B lo keys evaru teesukuntaru? Ye element focus lo lekapothe avi ekkadiki velthayi?',
      },
      reveal: {
        en: '**A and C pass. B and D stop.**\n\n**B** stops after 5 seconds with `Expected: "Picked: Banana"` and `Received: "Picked: none"`. No error was raised for the key presses: `page.keyboard` sends them to whatever has focus, and on a page just loaded that is not the field, so the handler never heard them. **C** gives the field focus first, and then the same three lines work.\n\n**D** stops at once, without a 5 second wait, with `Error: locator.press: Unknown key: "enter"`. The key name is checked before anything is pressed. A **locator** `press()` focuses its element itself, which is why A needs no `focus()`.',
        te: '**A, C pass avthayi. B, D aagipothayi.**\n\n**B** 5 seconds tarvatha `Expected: "Picked: Banana"`, `Received: "Picked: none"` tho aagipothundi. Key presses ki error raaledu: `page.keyboard` avi focus lo unna daaniki pampistundi, kotha ga load ayina page lo adi field kaadu, so handler avi vinaledu. **C** mundu field ki focus istundi, tarvatha ade moodu lines pani chesthayi.\n\n**D** 5 second wait lekunda ventane `Error: locator.press: Unknown key: "enter"` tho aagipothundi. Emi press cheyyakamunde key peru check avthundi. **Locator** `press()` tana element ni tane focus chesthundi, anduke A ki `focus()` avasaram ledu.',
      },
    },

    /* 3. Do: choose where the keys go */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Notice that the value is still 1 after two ArrowUp presses and that no error was raised, so the keys went somewhere that is not the field. Then choose between adding a wait, adding presses, changing a key name that the output shows is fine, and sending the keys to the field itself. The Predict step showed the same cause on a different page, but never named a fix for this test.',
      prompt: {
        en: 'The Quantity field goes up by one on each **ArrowUp**. The test presses it twice and expects `3`, and gets `1`. There is no error about the keys. **Which change makes the keys reach the field?**',
        te: 'Quantity field prathi **ArrowUp** ki okati peruguthundi. Test rendu sarlu press chesi `3` expect chesthundi, `1` vasthundi. Keys gurinchi error ledu. **Ye change tho keys field ki cheruthayi?**',
      },
      context: { lang: 'text', filename: 'terminal: quantity.spec.ts', code: quantityUnchanged },
      options: [
        {
          label: {
            en: 'Press on the field: `await page.getByLabel(\'Quantity\').press(\'ArrowUp\')`, twice',
            te: 'Field meeda press chey: `await page.getByLabel(\'Quantity\').press(\'ArrowUp\')`, rendu sarlu',
          },
          correct: true,
          feedback: {
            en: '`locator.press()` focuses the field and then sends the key, so each ArrowUp reaches the handler on the input, and the value goes up to 3.',
            te: '`locator.press()` field ni focus chesi tarvatha key pampistundi, so prathi ArrowUp input meeda handler ki cheruthundi, value 3 ki perugutundi.',
          },
        },
        {
          label: {
            en: 'Wait one second before the first key, with `await page.waitForTimeout(1000)`, then press twice',
            te: 'Modati key mundu oka second wait chey, `await page.waitForTimeout(1000)` tho, tarvatha rendu sarlu press chey',
          },
          correct: false,
          feedback: {
            en: 'Almost — the page is loaded, and the retries in the output all read the same `1`. Waiting does not move focus onto the field, so the keys still go to the page.',
            te: 'Daggaraki vachav — page load ayyindi, output lo retries anni ade `1` chaduvuthunnayi. Wait chesthe focus field meeda padadu, so keys inkaa page ki velthayi.',
          },
        },
        {
          label: {
            en: 'Press more keys: `await page.keyboard.press(\'ArrowUp\')`, three times in all',
            te: 'Ekkuva keys press chey: `await page.keyboard.press(\'ArrowUp\')`, motham moodu sarlu',
          },
          correct: false,
          feedback: {
            en: 'Almost — a third press goes to the same place as the first two: whatever has focus, which is not the field. The value stays at `1`.',
            te: 'Daggaraki vachav — moodo press modati rendu velle chotike velthundi: focus lo unna daaniki, adi field kaadu. Value `1` ga ne untundi.',
          },
        },
        {
          label: {
            en: 'Spell the key in lower case: `await page.keyboard.press(\'arrowup\')`, twice',
            te: 'Key ni lower case lo raayi: `await page.keyboard.press(\'arrowup\')`, rendu sarlu',
          },
          correct: false,
          feedback: {
            en: 'Almost — key names are checked, and `arrowup` stops at once with `Unknown key: "arrowup"`. The output you have shows no such error: the name `ArrowUp` was fine, and it was sent to a different place.',
            te: 'Daggaraki vachav — key names check avthayi, `arrowup` ventane `Unknown key: "arrowup"` tho aagipothundi. Neeku unna output lo aa error ledu: `ArrowUp` peru baagane undi, adi veru chotiki velindi.',
          },
        },
      ],
      hints: [
        {
          en: 'Compare the output with the Predict step. There was no error about a key name, and the value never moved. Where did the keys go?',
          te: 'Output ni Predict step tho compare chey. Key peru gurinchi error ledu, value kadalaledu. Keys ekkadiki velayi?',
        },
        {
          en: '`page.keyboard` sends keys to whatever has focus. A call on a locator gives the element focus first. Which option does that?',
          te: '`page.keyboard` keys ni focus lo unna daaniki pampistundi. Locator meeda call mundu element ki focus istundi. Ye option adi chesthundi?',
        },
        {
          text: {
            en: '`await page.getByLabel(\'Quantity\').press(\'ArrowUp\');`, twice',
            te: '`await page.getByLabel(\'Quantity\').press(\'ArrowUp\');`, rendu sarlu',
          },
          why: {
            en: 'Each call focuses the Quantity field and presses ArrowUp on it, so its `keydown` handler runs twice and the value reaches 3. The page needed no wait, and the key name was already fine.',
            te: 'Prathi call Quantity field ki focus ichi daani meeda ArrowUp press chesthundi, so daani `keydown` handler rendu sarlu run ayyi value 3 avthundi. Page ki wait avasaram ledu, key peru munde sarigga undi.',
          },
        },
      ],
      success: {
        en: 'The key name was right all along. The keys were going to the page because nothing had focus, and a locator\'s `press()` is the call that gives the field focus first.',
        te: 'Key peru modati nundi sarigga undi. Emi focus lo lekapovadam valla keys page ki velthunnayi, locator `press()` mundu field ki focus ichche call.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what is the difference between `locator.press()` and `page.keyboard.press()`, and what do you see when a key name is misspelled, compared with keys that go to the page instead of the field?',
        te: 'Nee maatallo cheppu: `locator.press()`, `page.keyboard.press()` madhya difference emi, key peru spelling maarinappudu emi kanipistundi, keys field ki kaakunda page ki velinappudu emi kanipistundi, rendu compare chey?',
      },
      starter: {
        en: 'locator.press first… page.keyboard sends to… a misspelled key name…',
        te: 'locator.press mundu… page.keyboard pampistundi… spelling maarina key peru…',
      },
      modelAnswer: {
        en: '`locator.press()` focuses its element first and then presses the key or combination, so the keys land on that element. `page.keyboard.press()` presses the key on whatever has focus right now, and on a freshly loaded page that is usually the page body, so the keys go nowhere and Playwright raises no error. The test then stops later, on the assertion, with the value unchanged. A key name that does not exist, such as `enter` or `Ctrl`, is a different case: it stops at once with `Unknown key`, before any key is pressed. For shortcuts I use `ControlOrMeta`, so the same line works on Windows, Linux and macOS.',
        te: '`locator.press()` mundu tana element ni focus chesi, tarvatha key leka combination press chesthundi, so keys aa element meeda padathayi. `page.keyboard.press()` ippudu focus lo unna daani meeda key press chesthundi, kotha ga load ayina page lo adi saadharanam ga page body, so keys ekkadiki velavu, Playwright error ivvadu. Test tarvatha assertion daggara, value maraka pothe aagipothundi. `enter`, `Ctrl` laanti leni key peru veru case: emi press cheyyakamunde ventane `Unknown key` tho aagipothundi. Shortcuts ki `ControlOrMeta` vaadatanu, so oke line Windows, Linux, macOS lo pani chesthundi.',
      },
      keyIdeas: [
        {
          en: '`locator.press()` focuses first; `page.keyboard.press()` sends to whatever has focus',
          te: '`locator.press()` mundu focus chesthundi; `page.keyboard.press()` focus lo unna daaniki pampistundi',
        },
        {
          en: 'Keys sent to nothing raise no error, so the test stops later on the assertion',
          te: 'Ekkadiki velani keys error ivvavu, so test tarvatha assertion daggara aagipothundi',
        },
        {
          en: 'A key name that does not exist stops at once with `Unknown key`; `ControlOrMeta` covers macOS',
          te: 'Leni key peru ventane `Unknown key` tho aagipothundi; `ControlOrMeta` macOS ni kuda cover chesthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Press a key on a field, press a shortcut that works on every machine, and then press one whose name Playwright does not know.',
        te: 'Field meeda oka key press chey, anni machines lo pani chese shortcut press chey, tarvatha Playwright ki teliyani peru unna daanini press chey.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `shortcut.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `shortcut.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/shortcut.spec.ts', code: shortcutSpec },
          command: 'npx playwright test shortcut.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The last test stops at once. `Ctrl` is not a name Playwright knows. It looks like this.',
            te: 'Chivari test ventane aagipothundi. `Ctrl` Playwright ki telisina peru kaadu. Idi laage untundi.',
          },
          code: { lang: 'text', code: unknownKeyCtrl },
        },
        {
          text: {
            en: 'In the last test, change `Ctrl+k` to `ControlOrMeta+k` and run again. Then change `Enter` in the first test to `enter` and run once more, to see the same kind of message for a different key.',
            te: 'Chivari test lo `Ctrl+k` ni `ControlOrMeta+k` ga marchi malli run cheyyi. Tarvatha modati test lo `Enter` ni `enter` ga marchi inkosari run cheyyi, veru key ki ade rakam message chudadaniki.',
          },
          command: 'npx playwright test shortcut.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `1 failed`, `2 passed`. The last test says `Error: locator.press: Unknown key: "Ctrl"`, and the retry line shows `elementHandle.press("Ctrl+k")`. After the change: `3 passed`. With `enter`, the first test stops with `Unknown key: "enter"`.',
        te: 'First run: `1 failed`, `2 passed`. Chivari test `Error: locator.press: Unknown key: "Ctrl"` antundi, retry line `elementHandle.press("Ctrl+k")` chupistundi. Marchaka: `3 passed`. `enter` tho modati test `Unknown key: "enter"` tho aagipothundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'After my change the last test still says `Unknown key`',
            te: 'Marchina tarvatha kuda chivari test `Unknown key` antundi',
          },
          fix: {
            en: 'Check the spelling and the capital letters: it is `ControlOrMeta`, with a capital C, O and M. `Control+k` is a name Playwright knows too, and `Ctrl` is not.',
            te: 'Spelling, capital letters check chey: adi `ControlOrMeta`, capital C, O, M tho. `Control+k` kuda Playwright ki telisina peru, `Ctrl` kaadu.',
          },
        },
      ],
    },
  ],
});
