import { defineLesson } from '../../curriculum';
import { dialogsSpec } from './specs';
import { renameUntitled, saveCouldNot, saveHangs } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'An `alert`, `confirm` or `prompt` box is not part of the page, and Playwright dismisses it for you unless something is listening. A dismissed `confirm` answers Cancel, so a test can click Delete and only notice later that nothing was deleted. To answer one, listen first with `page.once(\'dialog\', …)`, then act, as in the popup lesson. There is no `await` step here, because the page stays stopped until the dialog has an answer.',
        te: '`alert`, `confirm`, `prompt` box page lo bhagam kaadu, evaru vinakapothe Playwright vaatini meeku dismiss chesthundi. Dismiss ayina `confirm` Cancel ani answer istundi, so test Delete click chesi, emi delete kaledani tarvatha matrame gamaninchochu. Okati answer cheyyalante, mundu `page.once(\'dialog\', …)` tho vinu, tarvatha act chey, popup lesson laage. Ikkada `await` step ledu, endukante dialog ki answer vachhe varaku page aagi untundi.',
      },
      code: {
        lang: 'ts',
        code: `// listen first: this answers the next dialog with OK
page.once('dialog', (dialog) => dialog.accept());
await page.getByRole('button', { name: 'Delete note' }).click();

// dialog.dismiss() answers Cancel, and dialog.accept('text') answers a prompt.
// dialog.message() is what the box said, and dialog.type() is 'alert', 'confirm' or 'prompt'.`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `driver.findElement(By.id("delete")).click();
Alert alert = driver.switchTo().alert();
alert.accept();`,
        },
        playwright: {
          lang: 'ts',
          code: `page.once('dialog', (dialog) => dialog.accept());
await page.getByRole('button', { name: 'Delete note' }).click();`,
        },
        note: {
          en: 'In Selenium you switch to the alert after the click, and an alert nobody handled is reported when the next command runs. Playwright answers for you when nobody is listening, so an unhandled dialog does not stop the test.',
          te: 'Selenium lo click tarvatha alert ki switch avthav, evaru handle cheyyani alert next command run ayyetappudu report avthundi. Evaru vinakapothe Playwright meeku answer isthundi, so handle cheyyani dialog test ni aapadu.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A **Delete note** button calls `confirm(\'Delete this note?\')`, and the page then shows `Deleted` or `Kept`. Four tests expect `Deleted`. Which **pass** and which **stop**? For the ones that stop, what does the message say, and does any of them mention a dialog?',
        te: '**Delete note** button `confirm(\'Delete this note?\')` call chesthundi, tarvatha page `Deleted` leka `Kept` chupisthundi. Nalugu tests `Deleted` expect chesthayi. Edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaatiki message emi antundi, edaina dialog gurinchi cheptunda?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/delete.spec.ts',
        code: `// notePage: a Delete note button that shows Deleted if confirm() says OK, and Kept if it says Cancel.

test('A: no listener', async ({ page }) => {
  await page.setContent(notePage);
  await page.getByRole('button', { name: 'Delete note' }).click();
  await expect(page.getByRole('status')).toHaveText('Deleted');
});

test('B: listener, then click', async ({ page }) => {
  await page.setContent(notePage);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete note' }).click();
  await expect(page.getByRole('status')).toHaveText('Deleted');
});

test('C: click, then listener', async ({ page }) => {
  await page.setContent(notePage);
  await page.getByRole('button', { name: 'Delete note' }).click();
  page.once('dialog', (dialog) => dialog.accept());
  await expect(page.getByRole('status')).toHaveText('Deleted');
});

test('D: listen for the event, click, then await', async ({ page }) => {
  await page.setContent(notePage);
  const dialogPromise = page.waitForEvent('dialog');
  await page.getByRole('button', { name: 'Delete note' }).click();
  const dialog = await dialogPromise;
  await dialog.accept();
  await expect(page.getByRole('status')).toHaveText('Deleted');
});`,
      },
      nudge: {
        en: 'For A and C, who answers the `confirm` when it opens? For D, what does the click wait for before it can finish?',
        te: 'A, C ki, `confirm` teruchukunnappudu daaniki evaru answer isthaaru? D ki, click finish avvadaniki mundu daani kosam emi wait chesthundi?',
      },
      reveal: {
        en: '**Only B passes.**\n\n**A** stops with `Expected: "Deleted"` and `Received: "Kept"`. Nobody was listening, so Playwright dismissed the `confirm`, which answers Cancel. Nothing in the message mentions a dialog.\n\n**C** stops with the same message. The listener started after the click, and by then the dialog had already been dismissed.\n\n**D** waits 5 seconds and stops with `TimeoutError: locator.click: Timeout 5000ms exceeded.` Its log ends at `performing click action`. Once something is listening, Playwright no longer dismisses the dialog, and the page stays stopped until it is answered. The click cannot finish, so the line that would answer the dialog is never reached.',
        te: '**B matrame pass avthundi.**\n\n**A** `Expected: "Deleted"`, `Received: "Kept"` tho aagipothundi. Evaru vinaledu, so Playwright `confirm` ni dismiss chesindi, adi Cancel answer. Message lo dialog gurinchi emi ledu.\n\n**C** ade message tho aagipothundi. Listener click tarvatha start ayindi, appatike dialog dismiss ayipoyindi.\n\n**D** 5 seconds wait chesi `TimeoutError: locator.click: Timeout 5000ms exceeded.` tho aagipothundi. Daani log `performing click action` daggara mugusthundi. Edaina vintunnappudu Playwright dialog ni dismiss cheyyadu, answer vachhe varaku page aagi untundi. Click finish kaadu, so dialog ki answer ichhe line ki eppudu cheradu.',
      },
    },

    /* 3. Do: a listener that reads and never answers */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'The output is a click timeout that says nothing about dialogs, and the code looks right: the listener is started before the click, as Show said. She has to see that the listener only reads the message, so the dialog is never answered, and that the answer must come from inside the handler. Then she has to decide where the check goes. A check that throws before the answer would leave the dialog open, so the message is either kept for after the click or checked after the answer.',
      prompt: {
        en: 'This test checks that saving shows the message **Saved**. The listener starts before the click, and the test stops after 5 seconds. **Change the lines** so the click completes and the message is still checked.',
        te: 'Ee test save chesthe **Saved** message vasthundo ledo check chesthundi. Listener click mundu start avthundi, inkaa test 5 seconds tarvatha aagipothundi. Click complete ayyela, message check ayyela **lines marchu**.',
      },
      context: { lang: 'text', filename: 'terminal: save.spec.ts', code: saveHangs },
      buggy: {
        lang: 'ts',
        filename: 'tests/save.spec.ts',
        code: `page.once('dialog', (dialog) => {
  expect(dialog.message()).toBe('Saved');
});
await page.getByRole('button', { name: 'Save' }).click();`,
      },
      check: {
        accept: [
          /^(?=[\s\S]*page\.(?:once|on)\('dialog'[\s\S]*\.click\(\))(?=[\s\S]*\.(?:accept|dismiss)\()(?=[\s\S]*message\(\))(?=[\s\S]*expect\([\s\S]*\)\.(?:toBe|toEqual|toContain|toHaveText|toMatch)\([^\n]*Saved)(?![\s\S]*waitForEvent)[\s\S]+$/,
        ],
        almost: [
          {
            when: /waitForEvent\('dialog'\)/,
            say: {
              en: 'Almost — `waitForEvent` gives you the dialog only after the click returns, and the click is waiting for the dialog to be answered. For a dialog, the listener itself has to do the answering.',
              te: 'Daggaraki vachav — click return ayyaka matrame `waitForEvent` dialog ni istundi, click dialog ki answer vachhe varaku wait chesthundi. Dialog ki, listener eh answer ivvali.',
            },
          },
          {
            when: /\.click\(\)[\s\S]*page\.(?:once|on)\('dialog'/,
            say: {
              en: 'Almost — look at the order. The dialog opens during the click, so the listener has to be in place before it.',
              te: 'Daggaraki vachav — order chudu. Dialog click lone teruchukuntundi, so listener daani mundu ready ga undali.',
            },
          },
          {
            when: /^(?![\s\S]*\.(?:accept|dismiss)\()/,
            say: {
              en: 'Almost — look at what answers the dialog. A listener that only reads the message leaves the box open, and the click waits for it. `accept()` and `dismiss()` are the two answers.',
              te: 'Daggaraki vachav — dialog ki evaru answer istunnaro chudu. Message ni chadive listener box ni open ga vadilesthundi, click daani kosam wait chesthundi. `accept()`, `dismiss()` rendu answers.',
            },
          },
          {
            when: /^(?![\s\S]*message\(\))/,
            say: {
              en: 'Almost — the click will complete now, but nothing checks what the box said. `dialog.message()` has the text.',
              te: 'Daggaraki vachav — click ippudu complete avthundi, kani box emi chepindo evaru check cheyyadam ledu. `dialog.message()` lo aa text untundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: the listener has to answer the dialog with `accept()` or `dismiss()`, and the text from `dialog.message()` still has to be checked against `Saved`.',
          te: 'Daggaraki vachav — ee part inkosari chudu: listener dialog ki `accept()` leka `dismiss()` tho answer ivvali, `dialog.message()` lo text ni `Saved` tho check cheyyali.',
        },
      },
      hints: [
        {
          en: 'The log ends at `performing click action`, and it never says a dialog is open. What would a click on a button that opens an `alert` wait for?',
          te: 'Log `performing click action` daggara mugusthundi, dialog open ga undani eppudu cheppadu. `alert` teruche button click daani kosam emi wait chesthundi?',
        },
        {
          en: 'The page stays stopped until the dialog is answered, and this listener only reads the message. Answer it with `accept()`. Then decide where the check goes: keep the text in a variable and check it after the click, or check it inside the listener once the answer is given.',
          te: 'Dialog ki answer vachhe varaku page aagi untundi, ee listener message matrame chaduvuthundi. `accept()` tho answer ivvu. Tarvatha check ekkada petto decide chey: text ni variable lo pettuko click tarvatha check chey, leka answer ichhaka listener lone check chey.',
        },
        {
          code: `let message = '';
page.once('dialog', async (dialog) => {
  message = dialog.message();
  await dialog.accept();
});
await page.getByRole('button', { name: 'Save' }).click();
expect(message).toBe('Saved');`,
          why: {
            en: 'The listener answers the dialog, so the click can finish, and it keeps the message. The check runs after the click, in the test body. A check inside the listener also works when it comes after the answer, but one that throws before the answer leaves the dialog open.',
            te: 'Listener dialog ki answer istundi, so click finish avvochu, mariyu message ni pattukuntundi. Check click tarvatha, test body lo run avthundi. Listener lo check kuda answer tarvatha vasthe pani chesthundi, kani answer mundu throw ayye check dialog ni open ga vadilesthundi.',
          },
        },
      ],
      success: {
        en: 'An unanswered dialog keeps the page stopped, and the click waits with it. The listener answers first and the message is checked once the answer is given, because a check that throws before the answer would leave the dialog open.',
        te: 'Answer ivvani dialog page ni aapesthundi, click kuda daanitho wait chesthundi. Listener mundu answer istundi, answer ichhaka message check avthundi, endukante answer mundu throw ayye check dialog ni open ga vadilesthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what happens to a `confirm` when nobody is listening, and why can a test miss it? Why is a dialog listener not `await`ed the way a popup is?',
        te: 'Nee maatallo cheppu: evaru vinakapothe `confirm` ki emi avthundi, test daanini enduku miss avvochu? Popup laage dialog listener ni enduku `await` cheyyam?',
      },
      starter: {
        en: 'Nobody listening means… a dialog stops the page, so…',
        te: 'Evaru vinakapothe… dialog page ni aapesthundi, so…',
      },
      modelAnswer: {
        en: 'When nobody is listening, Playwright dismisses the dialog itself. For `confirm` that is the Cancel answer, and for `alert` the message is gone without a trace, so a test can click Delete, see no problem at that line, and only find out later that nothing was deleted, or never find out that the alert said something else. To answer one I start `page.once(\'dialog\', …)` before the action, and the listener calls `accept()` or `dismiss()`. It is listen then act, like a popup, but there is nothing to `await` afterwards, because the page is stopped until the dialog is answered. A listener that does not answer leaves the click waiting, and so does `waitForEvent(\'dialog\')` followed by a click, since the answer would come on a line the test never reaches. To check the text, I keep `dialog.message()` and check it after the click.',
        te: 'Evaru vinakapothe Playwright dialog ni daane dismiss chesthundi. `confirm` ki adi Cancel answer, `alert` ki message emi migalakunda poyindi, so test Delete click chesi, aa line daggara emi gamaninchakapovachu, emi delete kaledani tarvatha telusukovachu, leka alert vere edo chepindani eppudu telusukovachu. Okati answer cheyyadaniki action mundu `page.once(\'dialog\', …)` start chesthanu, listener `accept()` leka `dismiss()` call chesthundi. Idi popup laage listen, tarvatha act, kani tarvatha `await` cheyyalsindi emi ledu, endukante dialog ki answer vachhe varaku page aagi untundi. Answer ivvani listener click ni wait lo unchutundi, `waitForEvent(\'dialog\')` tarvatha click kuda ade, endukante answer test eppudu cheradu aa line meeda vastundi. Text check cheyyalante `dialog.message()` ni pettukoni click tarvatha check chesthanu.',
      },
      keyIdeas: [
        {
          en: 'With no listener, a dialog is dismissed silently: `confirm` answers Cancel and an `alert` is never read',
          te: 'Listener lekapothe dialog silent ga dismiss avthundi: `confirm` Cancel answer isthundi, `alert` ni evaru chadavaru',
        },
        {
          en: 'The listener comes before the action and must answer with `accept()` or `dismiss()`',
          te: 'Listener action mundu raavali, `accept()` leka `dismiss()` tho answer ivvali',
        },
        {
          en: 'There is no `await` step: the page is stopped until the answer, so awaiting the dialog after the click waits forever',
          te: '`await` step ledu: answer vachhe varaku page aagi untundi, so click tarvatha dialog ni await chesthe eppatiki wait chesthune untundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Two dialogs on a settings page: an `alert` that nobody reads, and a `prompt` that nobody answers. See how one passes in silence and the other stops, then read the alert and answer the prompt.',
        te: 'Settings page lo rendu dialogs: evaru chadavani `alert`, evaru answer ivvani `prompt`. Okati silent ga ela pass avthundo, inkokati ela aagipothundo chusi, tarvatha alert chadivi prompt ki answer ivvu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `dialogs.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `dialogs.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/dialogs.spec.ts', code: dialogsSpec },
          command: 'npx playwright test dialogs.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The `save` test passes, although the page said **Could not save** and nobody read it. The `rename the list` test stops, because the `prompt` was dismissed and the title stayed as it was. It looks like this.',
            te: '`save` test pass avthundi, page **Could not save** ani cheppina, evaru chadavaledu. `rename the list` test aagipothundi, endukante `prompt` dismiss ayyindi, title alaage undi. Idi laage untundi.',
          },
          code: { lang: 'text', code: renameUntitled },
        },
        {
          text: {
            en: 'Replace everything inside the `save` test with these lines, and run again.',
            te: '`save` test lopala antha ee lines tho replace chesi, malli run cheyyi.',
          },
          code: {
            lang: 'ts',
            code: `await page.setContent(settingsPage);
let message = '';
page.once('dialog', async (dialog) => {
  message = dialog.message();
  await dialog.accept();
});
await page.getByRole('button', { name: 'Save' }).click();
expect(message).toBe('Saved');`,
          },
          command: 'npx playwright test dialogs.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Now the `save` test stops, and the message is what the page really said. It looks like this.',
            te: 'Ippudu `save` test aagipothundi, message page nijanga cheppinade. Idi laage untundi.',
          },
          code: { lang: 'text', code: saveCouldNot },
        },
        {
          text: {
            en: 'The test found something. In `settingsPage`, change the alert text from `Could not save` to `Saved`. In the `rename the list` test, add this line just above the click, and run once more.',
            te: 'Test edo kanukkundi. `settingsPage` lo alert text ni `Could not save` nunchi `Saved` ki marchu. `rename the list` test lo click paina ee line add chesi, inkosari run cheyyi.',
          },
          code: { lang: 'ts', code: `page.once('dialog', (dialog) => dialog.accept('Q3 plan'));` },
          command: 'npx playwright test dialogs.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `1 failed`, `1 passed`. The failure says `Expected: "Q3 plan"` and `Received: "Untitled"`. After the message check: `save` stops with `Expected: "Saved"` and `Received: "Could not save"`. After both changes: `2 passed`.',
        te: 'First run: `1 failed`, `1 passed`. Aagipoyindi `Expected: "Q3 plan"`, `Received: "Untitled"` antundi. Message check tarvatha: `save` `Expected: "Saved"`, `Received: "Could not save"` tho aagipothundi. Rendu marpula tarvatha: `2 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The `save` test stops with `Timeout 5000ms exceeded` at the click',
            te: '`save` test click daggara `Timeout 5000ms exceeded` tho aagipothundi',
          },
          fix: {
            en: 'The dialog was never answered. Check that the listener has the `await dialog.accept();` line, and that the whole listener sits above the click.',
            te: 'Dialog ki answer ivvaledu. Listener lo `await dialog.accept();` line undo, listener antha click paina undo chusuko.',
          },
        },
      ],
    },
  ],
});
