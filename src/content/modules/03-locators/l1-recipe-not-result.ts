import { defineLesson } from '../../curriculum';
import { handleNotAttached, profileSpec } from './real-output';

export default defineLesson({
  id: 'm03-l01-recipe-not-result',
  title: {
    en: 'A locator is a recipe, not a result',
    te: 'Locator oka recipe, result kaadu',
  },
  minutes: 12,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'In Selenium, `findElement` finds the element at that moment and hands you a `WebElement`, a reference to that exact piece of the page. If the page rebuilds itself, that piece is thrown away and your reference points at nothing, which is where `StaleElementReferenceException` comes from. A Playwright locator is not a reference to an element: it is a recipe, a description of how to find one. Every time you click or assert, Playwright follows the recipe again on the page as it is at that moment, so there is nothing to go stale.',
        te: 'Selenium lo `findElement` aa moment lo element ni kanipettesi `WebElement` istundi — page lo aa exact piece ki oka reference. Page tanani tane malli build chesukunte aa piece paaresthundi, nee reference edi lenidaanini chupistundi — `StaleElementReferenceException` ikkadi nundi vastundi. Playwright locator element ki reference kaadu: adi oka recipe, oka element ni ela kanukkovalo cheppe description. Prathi sari click leka assert chesinappudu, Playwright aa recipe ni page appudu unna state meeda malli follow chesthundi — so stale avvadaniki emi ledu.',
      },
      selenium: {
        java: {
          lang: 'java',
          code: `WebElement save = driver.findElement(By.id("save"));
driver.navigate().refresh();
save.click();   // StaleElementReferenceException`,
        },
        playwright: {
          lang: 'ts',
          code: `const save = page.locator('#save');
await page.reload();
await save.click();   // follows the recipe again`,
        },
        note: {
          en: '`findElement` returns an element it found once. `page.locator` returns the description, and the search happens at `click()`.',
          te: '`findElement` okasari kanipettina element ni istundi. `page.locator` description ni istundi, search `click()` appudu jarugutundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'This test makes the `milk` locator, then reloads the page, which rebuilds everything from scratch. (This demo keeps its todos across a reload.) In Selenium the same `milk` would be stale. What happens on the last line here, and why?',
        te: 'Ee test `milk` locator create chesi, tarvatha page ni reload chesthundi — anta scratch nundi malli build avthundi. (Ee demo reload tarvatha kuda todos ni gurtupettukuntundi.) Selenium lo ade `milk` stale avthundi. Ikkada last line lo emi jaruguthundi, enduku?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/first.spec.ts (third test)',
        code: `test('tick buy milk after a reload', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const newTodo = page.getByPlaceholder('What needs to be done?');
  await newTodo.fill('buy milk');
  await newTodo.press('Enter');

  const milk = page.getByRole('listitem').filter({ hasText: 'buy milk' });
  await page.reload();
  await milk.getByLabel('Toggle Todo').check();
});`,
      },
      nudge: {
        en: 'What does the variable `milk` actually hold after line 7: an element, or something else?',
        te: '7 line tarvatha `milk` variable lo asalu em undi: oka element aa, leka inkemaina aa?',
      },
      reveal: {
        en: 'It passes. After the reload the old "buy milk" row is gone, but `milk` never held that row. It held the description "the list item containing buy milk", so on the last line Playwright looks again, finds the new row on the rebuilt page, and ticks it.\n\nThat is why a locator cannot go stale. If the todo were really gone, you would get a different problem: Playwright would keep waiting for it and run out of time, as in Module 2. Not found and stale are not the same thing, and Playwright only has the first.',
        te: 'Pass avthundi. Reload tarvatha paata "buy milk" row povaali, kaani `milk` aa row ni ennadu pattukoledu. Adi "buy milk unna list item" ane description ni pattukundi — so last line lo Playwright malli vethukuthundi, rebuild ayina page lo kotha row ni kanipettukuni tick chesthundi.\n\nAnduke locator stale avvadu. Todo nijamga povaali unte vere problem vasthundi: Playwright daani kosam wait chesthune untundi, time aipothundi — Module 2 lo laage. Not found, stale okate kaadu; Playwright ki first okkate undi.',
      },
    },

    /* 3. Do: spot the snapshot in ported code and replace it */
    {
      kind: 'do',
      task: 'write',
      decision:
        'Recognise that `page.$` returns a handle, a snapshot of one element that CAN go stale, and replace it with a recipe (a locator) and drop the await. Show only showed `page.locator` on a different button.',
      prompt: {
        en: 'A teammate ported this test from Selenium. It clicks **Save changes**, but the form rebuilds that button while you type, and the click stops with the error below. Line 21 is the problem. **Write line 21 again** so it keeps a recipe instead, and the click still works after the rebuild.',
        te: 'Oka teammate ee test ni Selenium nundi port chesadu. Idi **Save changes** click chesthundi, kaani type chesthunnappudu form aa button ni malli build chesthundi, anduke click kinda unna error tho aagipothundi. Line 21 lo problem undi. Daani badulu recipe ni pattukune **line 21 malli raayi** — rebuild tarvatha kuda click pani cheyyali.',
      },
      context: {
        lang: 'text',
        filename: 'terminal: profile.spec.ts',
        code: handleNotAttached,
      },
      answerLang: 'ts',
      placeholder: 'const saveBtn = …',
      check: {
        accept: [/^const saveBtn = page\.(locator|getBy(Role|Text|Label|TestId|Title))\(.+\)$/],
        almost: [
          {
            when: /page\.\$/,
            say: {
              en: 'Almost — `page.$` is the part to look at again. It finds the button once and hands back a handle to that exact button, like `findElement`. Which `page.` method gives you a description instead?',
              te: 'Daggaraki vachav — `page.$` ee part inkosari chudu. Adi button ni okasari kanipettesi aa exact button handle ni istundi, `findElement` laage. Daaniki badulu description ichche `page.` method edi?',
            },
          },
          {
            when: /=\s*await\b/,
            say: {
              en: 'Close. Nothing is looked up when a locator is made, so there is nothing to wait for on this line. What does the line look like without `await`?',
              te: 'Daggaraki vachav. Locator create chesinappudu emi vethakadu, so ee line lo wait cheyyadaniki emi ledu. `await` lekunda line ela untundi?',
            },
          },
          {
            when: /^(await )?page\./,
            say: {
              en: 'Close. Keep `const saveBtn =` at the start, so the later lines can still use the name `saveBtn`.',
              te: 'Daggaraki vachav. Start lo `const saveBtn =` unchu, appudu tarvati lines `saveBtn` peru vaadukovachu.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: line 21 should still start with `const saveBtn =`, then a `page.` method that describes the button (it says **Save changes** on it). No `await`.',
          te: 'Daggaraki vachav — ee part inkosari chudu: line 21 `const saveBtn =` tho start avvali, tarvatha button ni describe chese `page.` method (daani meeda **Save changes** ani undi). `await` vaddu.',
        },
      },
      hints: [
        {
          en: 'The error says the element is "not attached to the DOM". Which word in line 21 hands you one particular element, instead of a description?',
          te: 'Error "not attached to the DOM" antondi. Line 21 lo description badulu oka particular element ni ichche word edi?',
        },
        {
          en: '`page.$` finds the button once and keeps that exact element, which is thrown away when the form rebuilds. A locator keeps the way to find it. You describe the button the way you read it: it is a button, and it says Save changes.',
          te: '`page.$` button ni okasari kanipettesi aa exact element ni pattukuntundi — form rebuild ayinappudu adi paaresthundi. Locator daani ni kanukkune daarini pattukuntundi. Button ni nuvvu chaduvukunna laage describe cheyyi: adi button, daani meeda Save changes ani undi.',
        },
        {
          code: "const saveBtn = page.getByRole('button', { name: 'Save changes' });",
          why: {
            en: 'A locator is made without looking at the page, so it needs no `await`. When `click()` runs, Playwright follows the recipe on the page as it is then, finds the new button, and clicks it.',
            te: 'Locator page ni chudakunda create avthundi, anduke `await` avasaram ledu. `click()` run ayinappudu Playwright appudu page lo recipe ni follow chesi, kotha button ni kanipettukuni click chesthundi.',
          },
        },
      ],
      success: {
        en: 'That keeps the recipe, not the button, so the rebuild cannot hurt it. `page.$` is still in Playwright, but a locator is what you will want almost everywhere.',
        te: 'Idi button ni kaadu, recipe ni pattukuntundi, so rebuild daaniki emi cheyyadu. `page.$` Playwright lo inka undi, kaani chaala chotla nuvvu kavalsindi locator.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why can a Selenium `WebElement` go stale, but a Playwright locator cannot?',
        te: 'Nee maatallo cheppu: Selenium `WebElement` enduku stale avvochu, Playwright locator enduku avvadu?',
      },
      starter: {
        en: 'A WebElement is… but a locator is…',
        te: 'WebElement ante… kaani locator ante…',
      },
      modelAnswer: {
        en: 'A `WebElement` is a reference to one particular element that was found once. If the page rebuilds, that element is gone and the reference points at nothing, so Selenium throws `StaleElementReferenceException`. A locator holds no element at all, only the description of how to find one. Every click or assertion follows that description again on the page as it is right then, so a rebuild in between makes no difference. The only way to be stuck is if nothing matches the description any more, and that is a not-found, not a stale.',
        te: '`WebElement` okasari kanipettina oka particular element ki reference. Page rebuild ayite aa element povaali, reference edi lenidaanini chupistundi, anduke Selenium `StaleElementReferenceException` isthundi. Locator asalu element ni pattukodu, element ni ela kanukkovalo description matrame pattukuntundi. Prathi click leka assertion aa description ni page appudu unna state meeda malli follow chesthundi, so madhyalo rebuild ayina farak ledu. Stuck avvadam okkate: aa description ki emi match kakapothe — adi not-found, stale kaadu.',
      },
      keyIdeas: [
        { en: 'A WebElement points at one found element', te: 'WebElement okasari kanipettina oka element ni chupistundi' },
        {
          en: 'A locator holds a description, not an element',
          te: 'Locator element ni kaadu, description ni pattukuntundi',
        },
        {
          en: 'The search happens again at every action, on the page as it is then',
          te: 'Prathi action appudu, page appudu unna state meeda search malli jarugutundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Make the stale handle happen on purpose, then fix it with a locator. No website is needed: the test loads a tiny page that rebuilds its button as you type.',
        te: 'Stale handle ni kaavalane jarigelaa chesi, tarvatha locator tho fix cheyyi. Website avasaram ledu: test oka chinna page load chesthundi, nuvvu type chesthunnappudu adi button ni malli build chesthundi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make a new file called `profile.spec.ts`, paste this in and save. The first test takes a handle with `page.$`, the old way. The second takes a locator.',
            te: '`tests` folder lo `profile.spec.ts` ane kotha file create chesi, idi paste chesi save cheyyi. Modati test `page.$` tho handle teesukuntundi, paata paddhati. Rendo test locator teesukuntundi.',
          },
          code: { lang: 'ts', filename: 'tests/profile.spec.ts', code: profileSpec },
        },
        {
          text: { en: 'Run it:', te: 'Run cheyyi:' },
          command: 'npx playwright test profile.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Which of the two tests goes red, and what does the error say? Is the locator test green?',
            te: 'Rendu tests lo edi red avthundi, error emi antondi? Locator test green aa?',
          },
        },
        {
          text: {
            en: 'Fix the first test. Replace its `page.$` line with this one, and remove the `!` from `saveBtn!.click()` since a locator is never null:',
            te: 'Modati test ni fix cheyyi. Daani `page.$` line ni idi tho replace chesi, `saveBtn!.click()` lo `!` teesey — locator ennadu null kaadu:',
          },
          code: { lang: 'ts', code: "  const saveBtn = page.getByRole('button', { name: 'Save changes' });" },
        },
        {
          text: { en: 'Save and run again:', te: 'Save chesi malli run cheyyi:' },
          command: 'npx playwright test profile.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'The first run stops with `elementHandle.click: Element is not attached to the DOM`: `1 failed`, `1 passed`. After your fix: `2 passed`.',
        te: 'First run `elementHandle.click: Element is not attached to the DOM` tho aagipothundi: `1 failed`, `1 passed`. Nee fix tarvatha: `2 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'VS Code underlines `saveBtn` in red after the fix',
            te: 'Fix tarvatha VS Code `saveBtn` kinda red underline chupisthondi',
          },
          fix: {
            en: 'Check that the line no longer says `await page.$` and that `saveBtn!.click()` became `saveBtn.click()`. Compare it with the second test, character by character.',
            te: 'Line lo inka `await page.$` lekunda, `saveBtn!.click()` `saveBtn.click()` ayyindo check cheyyi. Rendo test tho okko character compare cheyyi.',
          },
        },
        {
          symptom: {
            en: 'The first test already passes before your fix',
            te: 'Nee fix mundhe modati test pass avthundi',
          },
          fix: {
            en: 'Check that the first test still has `page.$(\'.btn-save\')` and that the `fill` line comes between it and the click. The rebuild happens when `fill` types into the name box.',
            te: 'Modati test lo inka `page.$(\'.btn-save\')` undo, `fill` line daani, click madhyalo undo check cheyyi. `fill` name box lo type chesinappudu rebuild jarugutundi.',
          },
        },
      ],
    },
  ],
});
