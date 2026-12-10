import { defineLesson } from '../../curriculum';
import { choosingTaskSpec } from './specs';
import { classEditing, totalText } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Some assertions sit next to each other and ask different questions. `toHaveText` compares the whole text and `toContainText` a part of it. `toBeVisible` needs the element to be shown, and `toBeAttached` only needs it to be in the page. `toHaveValue` reads what is typed into an input, while `toHaveText` reads its text, which is empty. `toHaveClass` compares the whole class attribute, and `toContainClass` looks for one class in it. In every pair, the neighbour you did not mean either stops a test you expected to pass, or passes while proving less than you think. Pick the one whose question matches what you want to know.',
        te: 'Konni assertions pakka pakkane untayi, kaani veru veru questions adugutayi. `toHaveText` motham text ni compare chesthundi, `toContainText` daanilo oka bhaagam ni. `toBeVisible` element chupinchabadali antundi, `toBeAttached` page lo unte chaalu antundi. `toHaveValue` input lo type chesindi chaduvuthundi, `toHaveText` daani text ni chaduvuthundi, adi empty. `toHaveClass` motham class attribute ni compare chesthundi, `toContainClass` daanilo oka class kosam chustundi. Prathi pair lo, nuvvu anukoni neighbour, nuvvu pass avuthundani anukunna test ni aapesthundi, leka nuvvu anukunnadi kante takkuva prove chesthu pass avthundi. Nuvvu telusukovalanukunna daani question ki saripoye daanini enchuko.',
      },
      code: {
        lang: 'ts',
        code: `await expect(footer).toHaveText('2 items left');     // the whole text
await expect(footer).toContainText('items left');    // a part of the text

await expect(box).toBeVisible();                     // in the page, and shown
await expect(box).toBeAttached();                    // in the page

await expect(input).toHaveValue('draft');            // what is typed in it
await expect(row).toHaveClass('active');             // the whole class attribute
await expect(row).toContainClass('active');          // one class among others`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `assertEquals("2 items left", footer.getText());
assertTrue(footer.getText().contains("items left"));`,
        },
        playwright: {
          lang: 'ts',
          code: `await expect(footer).toHaveText('2 items left');
await expect(footer).toContainText('items left');`,
        },
        note: {
          en: 'In Selenium you chose between `assertEquals` and `contains` yourself, and the same choice exists here. The difference is that both Playwright versions keep re-reading the element until they match or time out.',
          te: 'Selenium lo `assertEquals`, `contains` madhya nuvve enchukunevaadivi, ikkada kuda aa choice undi. Tedaa emitante, rendu Playwright versions match ayye varaku leka time out ayye varaku element ni malli malli chaduvuthayi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'On the TodoMVC page there are three todos and the first one is completed, so the footer reads `2 items left`. Six tests, one assertion each. Which **pass** and which **stop**? For each one that stops, guess what its `Received:` line says.',
        te: 'TodoMVC page lo moodu todos unnayi, modati daani completed, so footer `2 items left` ani undi. Aaru tests, prathi daaniki oka assertion. Edi **pass** avthundi, edi **aagipothundi**? Aagipoye prathi daaniki, daani `Received:` line emi antundo guess cheyyi.',
      },
      code: {
        lang: 'ts',
        filename: 'tests/choosing.spec.ts',
        code: `// before each test: open TodoMVC, add "buy milk", "water plants", "call Anu", tick the first one

test('A: toHaveText on the footer', async ({ page }) => {
  await expect(page.getByTestId('todo-count')).toHaveText('2');
});

test('B: toContainText on the footer', async ({ page }) => {
  await expect(page.getByTestId('todo-count')).toContainText('2');
});

test('C: toBeVisible on the edit box', async ({ page }) => {
  await expect(page.getByLabel('Edit').first()).toBeVisible();
});

test('D: toBeAttached on the edit box', async ({ page }) => {
  await expect(page.getByLabel('Edit').first()).toBeAttached();
});

test('E: toHaveText on an input', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('draft');
  await expect(input).toHaveText('draft');
});

test('F: toHaveValue on an input', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('draft');
  await expect(input).toHaveValue('draft');
});`,
      },
      nudge: {
        en: 'Each test has a twin. Ask what each assertion is really asking: the whole text or a part, in the page or shown, text or value.',
        te: 'Prathi test ki oka twin undi. Prathi assertion asalu emi adugutundo chudu: motham text aa bhaagama, page lo unda chupistunda, text aa value aa.',
      },
      reveal: {
        en: '**A, C and E stop; B, D and F pass.**\n\n**A:** `Expected: "2"`, `Received: "2 items left"`. A string given to `toHaveText` has to match the whole text, so the footer, which also says "items left", never matches.\n\n**C:** `Expected: visible`, `Received: hidden`, with the call log resolving to `<input class="edit" value="buy milk" aria-label="Edit"/>`. The edit box is in the page the whole time and is only shown while you edit, so `toBeAttached` (D) passes and `toBeVisible` does not.\n\n**E:** `Expected: "draft"`, `Received: ""`. An input has no text; what you typed is its value, so `toHaveValue` (F) passes.\n\nThe passing twins deserve a second look too. B would also pass for `12 items left`, and D would pass for something nobody can see. Neither is a mistake, but each proves only its own, smaller thing.',
        te: '**A, C, E aagipothayi; B, D, F pass avthayi.**\n\n**A:** `Expected: "2"`, `Received: "2 items left"`. `toHaveText` ki ichina string motham text tho match avvali, so footer lo "items left" kuda undi kabatti eppudu match avvadu.\n\n**C:** `Expected: visible`, `Received: hidden`, call log `<input class="edit" value="buy milk" aria-label="Edit"/>` ki resolve avthundi. Edit box page lo eppudu undi, edit chesetappudu matrame chupistundi, so `toBeAttached` (D) pass avthundi, `toBeVisible` avvadu.\n\n**E:** `Expected: "draft"`, `Received: ""`. Input ki text undadu; nuvvu type chesindi daani value, so `toHaveValue` (F) pass avthundi.\n\nPass ayye twins ni kuda inkosari chudu. B `12 items left` ki kuda pass avthundi, D evvaru chudalenidaniki kuda pass avthundi. Rendu mistake kaadu, kaani prathi okkati tana chinna vishayanni matrame prove chesthundi.',
      },
    },

    /* 3. Do: choose from the terminal output */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Read `Received: "completed editing"` and see that the class she asked for is there, so the double-click worked and waiting would change nothing. The attribute holds two classes and `toHaveClass` compares all of it. A regex such as `/edit/` would also pass, so she has to choose the assertion whose question is "is this one class present", not the one that merely turns green.',
      prompt: {
        en: 'A teammate double-clicks the first todo, which is already completed, and asserts it is in edit mode. They say: "The double-click must not be working, I will add a pause." Read the message. What is really going on?',
        te: 'Oka teammate modati todo ni double-click chesaru, adi already completed, tarvatha adi edit mode lo undani assert chesaru. Vaallu antunnaru: "Double-click work avvatledu anukunta, pause add chesthaanu." Message chadhuvu. Asalu emi jaruguthondi?',
      },
      context: { lang: 'text', filename: 'terminal: classes.spec.ts', code: classEditing },
      options: [
        {
          label: {
            en: 'Switch to `toContainClass(\'editing\')`, because `toHaveClass` compares the whole class attribute',
            te: '`toContainClass(\'editing\')` ki maarchu: `toHaveClass` motham class attribute ni compare chesthundi',
          },
          correct: true,
          feedback: {
            en: 'Yes. The item has two classes, `completed` and `editing`, and a string given to `toHaveClass` has to match all of them. `toContainClass` asks the question the test meant: is `editing` among them?',
            te: 'Avunu. Item ki rendu classes unnayi, `completed`, `editing`, `toHaveClass` ki ichina string anni tho match avvali. `toContainClass` test anukunna question adugutundi: `editing` andulo undaa?',
          },
        },
        {
          label: {
            en: 'The double-click did not start editing, so a pause before the assertion gives it time to',
            te: 'Double-click edit start cheyyaledu, so assertion mundu pause pedithe daaniki time dorukuthundi',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the `Received:` line. It contains `editing`, so editing did start, and the log shows the same value on every re-read. A pause would only wait before reading the same thing.',
            te: 'Daggaraki vachav — `Received:` line chudu. Daanilo `editing` undi, so editing start ayindi, log lo prathi malli-chaduvu lo same value undi. Pause chaduvuthundi mundu wait chesthundi anthe, same vishayanni.',
          },
        },
        {
          label: {
            en: 'The class is about to change, so raise the assertion timeout and let Playwright wait longer',
            te: 'Class marabothundi, so assertion timeout penchi Playwright ni ekkuva sepu wait cheyyanivvu',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the `unexpected value` line. Every re-read says `completed editing`, so nothing is changing. More time gives the same answer.',
            te: 'Daggaraki vachav — `unexpected value` line chudu. Prathi malli-chaduvu `completed editing` antundi, so emi maradam ledu. Ekkuva time ichina same samadhanam vasthundi.',
          },
        },
        {
          label: {
            en: 'Loosen it to a pattern, `toHaveClass(/edit/)`, because a pattern also matches the longer attribute',
            te: 'Daanini pattern ga marchu, `toHaveClass(/edit/)`, endukante pattern podavaina attribute ni kuda match chesthundi',
          },
          correct: false,
          feedback: {
            en: 'Almost — that would pass here, but a pattern matches pieces of the whole attribute, so it would also pass for a class like `edited` or `credit-note`. The question is whether the single class `editing` is present, and there is an assertion for exactly that.',
            te: 'Daggaraki vachav — idi ikkada pass avthundi, kaani pattern motham attribute lo bhaagalaku match avthundi, so `edited` leka `credit-note` laanti class ki kuda pass avthundi. Question `editing` anne oka class undaa ani, daani kosame oka assertion undi.',
          },
        },
      ],
      hints: [
        {
          en: 'Compare `Expected:` with `Received:`. Is `editing` somewhere in what was received?',
          te: '`Expected:` ni `Received:` tho compare chey. Received lo ekkadaina `editing` undaa?',
        },
        {
          en: 'It is there, next to `completed`. A string given to `toHaveClass` has to match the whole attribute. Which assertion asks for just one class among others?',
          te: 'Undi, `completed` pakkana. `toHaveClass` ki ichina string motham attribute tho match avvali. Inkonni tho paatu oka class ni matrame adige assertion edi?',
        },
        {
          text: {
            en: '`toContainClass(\'editing\')` asks for one class among the element\'s classes.',
            te: '`toContainClass(\'editing\')` element classes lo oka class ni adugutundi.',
          },
          why: {
            en: 'The message already said editing was on, since `completed editing` contains it. `toHaveClass` wanted the attribute to be exactly `editing`.',
            te: 'Editing on lo undani message already cheppindi, endukante `completed editing` lo adi undi. `toHaveClass` attribute exactly `editing` ga undali anukundi.',
          },
        },
      ],
      success: {
        en: 'The `Received:` line was the diagnosis. The page was right and the question was too narrow, so more waiting or a looser pattern would have hidden that.',
        te: '`Received:` line eh diagnosis. Page sariga undi, question chaala ittukuga undi, so ekkuva wait leka loose pattern aa vishayanni daachesevi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: pick one pair of assertions from this lesson, say what question each one asks, and what the message would show if you picked the one you did not mean.',
        te: 'Nee maatallo cheppu: ee lesson lo nundi oka pair assertions teesuko, prathi okkati edi adugutundo, nuvvu anukoni daanini enchukunte message lo emi kanipistundo cheppu.',
      },
      starter: {
        en: 'toHaveValue asks… but toHaveText asks… so on an input I would see…',
        te: 'toHaveValue adugutundi… kaani toHaveText adugutundi… so input meeda naaku kanipistundi…',
      },
      modelAnswer: {
        en: 'Take `toHaveText` and `toContainText`. `toHaveText` with a string asks "is the whole text exactly this?", and `toContainText` asks "is this part somewhere in the text?". If I want `2 items left` and write `toHaveText(\'2\')`, the message shows `Expected: "2"` and `Received: "2 items left"`, and it keeps retrying until the timeout because nothing will ever make the whole text `2`. With `toContainText(\'2\')` it passes, but it would also pass for `12 items left`, so it proves less. The same shape appears in the other pairs: visible versus attached, value versus text, one class versus the whole attribute. In each, the `Received:` line shows which question I accidentally asked.',
        te: '`toHaveText`, `toContainText` teesuko. `toHaveText` string tho "motham text exactly idena?" ani adugutundi, `toContainText` "ee bhaagam text lo ekkadaina undaa?" ani. Naaku `2 items left` kavali, `toHaveText(\'2\')` raasthe, message lo `Expected: "2"`, `Received: "2 items left"` kanipistundi, timeout varaku retry chesthune untundi, endukante motham text eppatiki `2` avvadu. `toContainText(\'2\')` tho pass avthundi, kaani `12 items left` ki kuda pass avthundi, so adi takkuva prove chesthundi. Same shape migata pairs lo kuda: visible vs attached, value vs text, oka class vs motham attribute. Prathi daanilo, `Received:` line nenu accidentally edi adigano chupisthundi.',
      },
      keyIdeas: [
        {
          en: 'Near-neighbour assertions ask different questions: whole or part, shown or in the page, text or value, one class or all',
          te: 'Pakka pakka assertions veru veru questions adugutayi: motham leka bhaagam, chupistunda leka page lo undaa, text leka value, oka class leka anni',
        },
        {
          en: 'The `Received:` line shows which question was actually asked',
          te: '`Received:` line asalu edi adigaamo chupisthundi',
        },
        {
          en: 'A looser neighbour can pass while proving less',
          te: 'Loose neighbour takkuva prove chesthu pass avvachu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'On TodoMVC, run four assertions that each use the neighbour you did not mean, read what each says, then write the right one yourself.',
        te: 'TodoMVC lo, prathi okkati nuvvu anukoni neighbour vaade nalugu assertions run chesi, prathi okkati emi antundo chadhivi, tarvatha sarainadi nuvve raayi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `choosing.spec.ts`, paste this in and save. Each test uses the neighbour you did not mean on purpose. Run it.',
            te: '`tests` folder lo `choosing.spec.ts` create chesi, idi paste chesi save chey. Prathi test lo nuvvu anukoni neighbour ni kavaalane vaadam jarigindi. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/choosing.spec.ts', code: choosingTaskSpec },
          command: 'npx playwright test choosing.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Read the `Received:` line of each of the four messages. The first one looks like this.',
            te: 'Nalugu messages lo prathi daani `Received:` line chadhuvu. Modati daani laage idi untundi.',
          },
          code: { lang: 'text', code: totalText },
        },
        {
          text: {
            en: 'Now rewrite the assertion in each test so it asks what the test name says: the footer says "2 items left" (whole text), the first Edit box is in the page, the input holds `draft`, and the first item has the class `editing` among others. Run again.',
            te: 'Ippudu prathi test lo assertion ni test peru cheppina question adigela marchu: footer "2 items left" antundi (motham text), modati Edit box page lo undi, input lo `draft` undi, modati item ki `editing` class (inkonni tho paatu) undi. Malli run cheyyi.',
          },
          command: 'npx playwright test choosing.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `4 failed`, and the `Received:` lines are `"2 items left"`, `hidden`, `""` and `"completed editing"`. After your changes: `4 passed`.',
        te: 'First run: `4 failed`, `Received:` lines `"2 items left"`, `hidden`, `""`, `"completed editing"`. Nee marpulu tarvatha: `4 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The footer test still stops after my change',
            te: 'Naa marpu tarvatha kuda footer test aagipothundi',
          },
          fix: {
            en: 'Check the text in the message. For the whole text, the string must be exactly `2 items left`, with the same spaces. If you want a part, use the assertion that looks for a part.',
            te: 'Message lo text chudu. Motham text kosam string exactly `2 items left` undali, same spaces tho. Bhaagam kavali ante, bhaagam kosam chuse assertion vaadu.',
          },
        },
        {
          symptom: {
            en: 'My Edit box test says `element(s) not found`',
            te: 'Naa Edit box test `element(s) not found` antondi',
          },
          fix: {
            en: 'Use `page.getByLabel(\'Edit\').first()`. A role locator skips elements that are not shown, so it would not find the hidden edit box.',
            te: '`page.getByLabel(\'Edit\').first()` vaadu. Role locator chupinchani elements ni vadilestundi, so hidden edit box ni dorakadu.',
          },
        },
      ],
    },
  ],
});
