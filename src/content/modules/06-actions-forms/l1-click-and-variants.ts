import { defineLesson } from '../../curriculum';
import { clickVariantsSpec } from './specs';
import { noteMenuTimeout, rightClickGotClick } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`click()` waits until the element is visible, stable, enabled, not inert and receiving events (nothing covers it), then clicks its centre. `dblclick()` presses twice, and the `button` option picks the right or the middle mouse button. `modifiers` holds keys such as Shift while it clicks, and `position` aims at a spot other than the centre. `force: true` skips the checks and `trial: true` runs them without clicking.',
        te: '`click()` element visible ga, stable ga, enabled ga, not inert ga, receives events ga (evaru kappakunda) unnappudu wait chesi, daani madhyalo click chesthundi. `dblclick()` rendu sarlu press chesthundi, `button` option kudi leka madhya mouse button ni enchukuntundi. `modifiers` click chese appudu Shift laanti keys ni pattukuntundi, `position` madhyalo kaakunda vere chota target chesthundi. `force: true` checks ni skip chesthundi, `trial: true` checks run chesi click cheyyadu.',
      },
      code: {
        lang: 'ts',
        code: `await page.getByText('report.pdf').dblclick();
await page.getByRole('row').nth(3).click({ modifiers: ['Shift'] });
await page.locator('canvas').click({ position: { x: 20, y: 40 } });
await page.getByRole('button', { name: 'Pay' }).click({ trial: true });   // checks only, nothing is clicked`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `new Actions(driver).doubleClick(file).perform();`,
        },
        playwright: {
          lang: 'ts',
          code: `await file.dblclick();`,
        },
        note: {
          en: 'Selenium goes through the `Actions` class for anything but a plain click. In Playwright every gesture is a method on the locator, and each one waits for the element first.',
          te: 'Selenium lo plain click kaakunda edaina `Actions` class dwaara velthundi. Playwright lo prathi gesture locator meeda oka method, prathi daani mundu element kosam wait chesthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A page shows a file name, `report.pdf`. A **click** on it writes `Selected: report.pdf` in a status line. A **double-click** on it opens a hidden rename box. Which of these four tests **pass** and which **stop**? In the ones that stop, what does the output say?',
        te: 'Page lo oka file peru, `report.pdf`, undi. Daani meeda **click** chesthe status line lo `Selected: report.pdf` ani vastundi. **Double-click** chesthe daagi unna rename box teruchukuntundi. Ee nalugu tests lo edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaatilo output emi antundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/files.spec.ts',
        code: `// filesPage: <span>report.pdf</span>, a status line, and a rename box that starts hidden.
// The span has an onclick that writes the status and an ondblclick that shows the box.

test('A: click, then the status', async ({ page }) => {
  await page.setContent(filesPage);
  await page.getByText('report.pdf').click();
  await expect(page.getByTestId('status')).toHaveText('Selected: report.pdf');
});

test('B: click, then the rename box', async ({ page }) => {
  await page.setContent(filesPage);
  await page.getByText('report.pdf').click();
  await expect(page.getByLabel('New name')).toBeVisible();
});

test('C: dblclick, then the rename box', async ({ page }) => {
  await page.setContent(filesPage);
  await page.getByText('report.pdf').dblclick();
  await expect(page.getByLabel('New name')).toBeVisible();
});

test('D: dblclick, then the status', async ({ page }) => {
  await page.setContent(filesPage);
  await page.getByText('report.pdf').dblclick();
  await expect(page.getByTestId('status')).toHaveText('Selected: report.pdf');
});`,
      },
      nudge: {
        en: 'Think about what a real double-click is made of. How many times does the page see a plain click on the way?',
        te: 'Nijamaina double-click daanilo emi untayo alochinchu. Daari lo page ki plain click enni sarlu kanipisthundi?',
      },
      reveal: {
        en: '**A, C and D pass. B stops.**\n\n**B** stops after 5 seconds with `Expected: visible` and `Received: hidden`, and the retry line shows `<input hidden="" value="report.pdf" aria-label="New name"/>`. The element is there, and a single click never opens it.\n\n**D** is the surprise. A double-click is two clicks and then a double-click, so the page sees its `click` handler run twice before `dblclick` runs. That is why `dblclick()` is not a faster `click()`: it sends a different sequence, and a page that reacts to the first one may react again.',
        te: '**A, C, D pass avthayi. B aagipothundi.**\n\n**B** 5 seconds tarvatha `Expected: visible`, `Received: hidden` tho aagipothundi, retry line `<input hidden="" value="report.pdf" aria-label="New name"/>` chupistundi. Element akkade undi, kani oka click daanini eppudu teravadu.\n\n**D** surprise. Double-click ante rendu clicks, tarvatha oka double-click, so `dblclick` run ayye mundu page `click` handler rendu sarlu run avthundi. Anduke `dblclick()` ante vegamaina `click()` kaadu: adi veru sequence pampistundi, modati daaniki react ayye page malli react avvochu.',
      },
    },

    /* 3. Do: the secondary button */
    {
      kind: 'do',
      task: 'write',
      decision:
        'Read from the output that the menu item never appears, so the click that was meant to open it did something else. Then work out that a context menu opens on the secondary mouse button, which is a `button` option on `click()`, not on a double-click and not on `force`. Show names the option in a sentence but never writes it out, so the line has to be composed.',
      prompt: {
        en: 'In the real app, a note\'s menu opens when you press the **secondary mouse button** on the note, the one that opens a context menu in most apps. The test below presses the main button, and the **Delete** item never appears. **Write the two lines** that open the menu on Groceries and then delete the note.',
        te: 'Real app lo, note meeda **secondary mouse button** press chesthe note menu teruchukuntundi, chaala apps lo context menu teruchukune button adi. Kinda test main button press chesthundi, **Delete** item eppudu raadu. Groceries meeda menu teruchi, aa note ni delete chese **rendu lines raayi**.',
      },
      context: { lang: 'text', filename: 'terminal: notes.spec.ts', code: noteMenuTimeout },
      answerLang: 'ts',
      placeholder: "await page.getByText('Groceries')…",
      check: {
        accept: [
          /^await page\.[^\n]*Groceries[^\n]*\.click\(\{ ?button: ?'right' ?\}\)\nawait page\.(?:getByRole\('menuitem', \{ name: 'Delete'(?:, exact: true)? \}\)|getByText\('Delete'(?:, \{ exact: true \})?\))\.click\(\)(?:\nawait expect\(page\.getByRole\('status'\)\)\.toHaveText\('Deleted Groceries'\))?$/,
        ],
        almost: [
          {
            when: /dblclick/,
            say: {
              en: 'Almost — a double-click is the same button pressed twice. Which button opens a context menu?',
              te: 'Daggaraki vachav — double-click ante ade button rendu sarlu. Context menu ye button teruchukuntundi?',
            },
          },
          {
            when: /force/,
            say: {
              en: 'Almost — `force` skips Playwright\'s checks, but the checks are not what is stopping it: the menu item is simply not in the page yet. Look at the kind of click.',
              te: 'Daggaraki vachav — `force` Playwright checks ni skip chesthundi, kani checks aapadam ledu: menu item inkaa page lo ledu. Click rakam chudu.',
            },
          },
          {
            when: /button: ?'(?:left|middle)'/,
            say: {
              en: 'Almost — look at the value of `button`. That one is not the button that opens a context menu.',
              te: 'Daggaraki vachav — `button` value chudu. Adi context menu teruchu button kaadu.',
            },
          },
          {
            when: /Groceries'[^\n]*\)\.click\(\)/,
            say: {
              en: 'Almost — a plain `click()` presses the main button, and the output shows that did not open the menu. Which option of `click()` changes the button?',
              te: 'Daggaraki vachav — plain `click()` main button press chesthundi, adi menu teravale ani output chupistundi. `click()` lo ye option button ni marusthundi?',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: two lines, the first opens the menu on Groceries with the right kind of click, the second clicks **Delete** once it is there.',
          te: 'Daggaraki vachav — ee part inkosari chudu: rendu lines, modatidi Groceries meeda sarain click tho menu teruchali, rendodi menu vachaka **Delete** click cheyyali.',
        },
      },
      hints: [
        {
          en: 'The output waits for the menu item and never finds it. What else, besides a click, opens a menu on a note in most apps?',
          te: 'Output menu item kosam wait chesi eppudu dorakadu. Chaala apps lo note meeda click kaakunda inkemi menu teruchukuntundi?',
        },
        {
          en: '`click()` takes an option called `button`. Its values are `\'left\'`, `\'right\'` and `\'middle\'`. Use it on the first line.',
          te: '`click()` ki `button` ane option untundi. Daani values `\'left\'`, `\'right\'`, `\'middle\'`. Modati line lo vaadu.',
        },
        {
          code: `await page.getByText('Groceries').click({ button: 'right' });
await page.getByRole('menuitem', { name: 'Delete' }).click();`,
          why: {
            en: 'The first line sends the secondary button, so the page runs its `contextmenu` handler and shows the menu. The second line then finds **Delete**, which is there by now, and clicks it.',
            te: 'Modati line secondary button pampistundi, so page `contextmenu` handler run chesi menu chupistundi. Rendo line appatiki unna **Delete** ni dorukabatti click chesthundi.',
          },
        },
      ],
      success: {
        en: 'The first line sends the secondary button, so the menu opens, and the second finds an item that exists by then. The same `button` option reaches the middle button for pages that react to it.',
        te: 'Modati line secondary button pampistundi, so menu teruchukuntundi, rendodi appatiki unna item ni dorukabattukuntundi. Ade `button` option madhya button ki kuda cheruthundi, daaniki react ayye pages kosam.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: when a page reacts to a double-click or to the secondary mouse button, why does a plain `click()` not reach it? And what do `force: true` and `trial: true` each change?',
        te: 'Nee maatallo cheppu: page double-click leka secondary mouse button ki react ayinappudu, plain `click()` daanini enduku cheradu? `force: true`, `trial: true` prathidi emi marusthundi?',
      },
      starter: {
        en: 'click() sends… so the page never… force skips… trial…',
        te: 'click() pampistundi… so page ki eppudu… force skip chesthundi… trial…',
      },
      modelAnswer: {
        en: 'A plain `click()` is a press and release of the main button, once. A page that listens for a double-click or a context menu is listening for a different sequence of events, so the element is found and clicked and nothing happens, which is what the output with the missing menu item showed. `dblclick()` and `button: \'right\'` send those sequences. `force: true` skips the checks that the element is visible, stable, receives events, enabled and not inert, so it changes whether Playwright waits, not what the click does. `trial: true` runs all the checks and then does not click, so the page sees nothing and a later assertion on its reaction stops.',
        te: 'Plain `click()` main button ni oka sari press chesi vadilesthundi. Double-click leka context menu kosam vinte page veru events sequence kosam vintundi, so element dorukuthundi, click avthundi, kani emi jaragadu, missing menu item output chupinchindi adi. `dblclick()`, `button: \'right\'` aa sequences pampisthayi. `force: true` element visible ga, stable ga, receives events ga, enabled ga, not inert ga undo checks ni skip chesthundi, so Playwright wait chesthundo ledo marusthundi, click emi chesthundo kaadu. `trial: true` anni checks run chesi click cheyyadu, so page ki emi kanipinchadu, daani reaction meeda tarvatha assertion aagipothundi.',
      },
      keyIdeas: [
        {
          en: 'A double-click and a context menu are different event sequences from a single main-button click',
          te: 'Double-click, context menu, oka main-button click kante veru event sequences',
        },
        {
          en: '`force` skips the checks; it does not change what the click does',
          te: '`force` checks ni skip chesthundi; click emi chesthundo marchadu',
        },
        {
          en: '`trial` runs the checks and clicks nothing',
          te: '`trial` checks run chesi, emi click cheyyadu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Run three clicks against one page that reacts to each of them differently. The first one uses a gesture the page ignores, on purpose.',
        te: 'Prathi daaniki veru ga react ayye oka page meeda moodu clicks run cheyyi. Modatidi page pattinchukoni gesture tho kavalane chesindi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `click-variants.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `click-variants.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/click-variants.spec.ts', code: clickVariantsSpec },
          command: 'npx playwright test click-variants.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The first test stops, because the page writes `Menu:` only for the secondary button. It looks like this.',
            te: 'Modati test aagipothundi, endukante page `Menu:` ani secondary button ki maatrame raastundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: rightClickGotClick },
        },
        {
          text: {
            en: 'In the first test, change `click()` so it presses the secondary button. Run again.',
            te: 'Modati test lo `click()` ni secondary button press chesela maarchu. Malli run cheyyi.',
          },
          command: 'npx playwright test click-variants.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'In the Shift-click test, add `trial: true` next to `modifiers` and run once more. Playwright finds and checks the row, clicks nothing, and the assertion that follows stops.',
            te: 'Shift-click test lo `modifiers` pakkana `trial: true` add chesi inkosari run cheyyi. Playwright row ni dorukapatti check chesthundi, emi click cheyyadu, tarvata assertion aagipothundi.',
          },
          command: 'npx playwright test click-variants.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `1 failed`, `2 passed`, and the first test says `Expected: "Menu: beta.txt"` and `Received: "Click: beta.txt"`. After the change: `3 passed`. With `trial: true`: the Shift-click test stops with `Received: "Nothing yet"`, because nothing was clicked.',
        te: 'First run: `1 failed`, `2 passed`, modati test `Expected: "Menu: beta.txt"`, `Received: "Click: beta.txt"` antundi. Marchaka: `3 passed`. `trial: true` tho: Shift-click test `Received: "Nothing yet"` tho aagipothundi, endukante emi click avvaledu.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The first test still says `Received: "Click: beta.txt"` after my change',
            te: 'Marchina tarvatha kuda modati test `Received: "Click: beta.txt"` antundi',
          },
          fix: {
            en: 'The option belongs inside the brackets of `click`, as an object: `click({ button: \'right\' })`. Check you saved the file, and that you changed the first test and not the second.',
            te: 'Option `click` brackets lopala, object laaga undali: `click({ button: \'right\' })`. File save chesavo, modati test marchavo (rendodi kaadu) check chey.',
          },
        },
      ],
    },
  ],
});
