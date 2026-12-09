import { defineLesson } from '../../curriculum';

export default defineLesson({
  id: 'm03-l05-chaining-scoping',
  title: {
    en: 'Chaining and scoping: the container, then the thing inside it',
    te: 'Chaining, scoping: mundu container, tarvatha daani lopala unnadi',
  },
  minutes: 12,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'You can chain locators: every `.getBy…` or `.locator()` you add looks only inside what the part before it matched. So find a container that is unique, such as a row, a card or a form, and then find the thing inside it. A todo list has the same tick box on every row, but a tick box inside the row that contains "buy milk" is one element. Read the chain in order as "in this row, that box".',
        te: 'Locators ni chain cheyyochu: nuvvu add chese prathi `.getBy…` leka `.locator()` daani mundu part match chesina daani lopala maatrame chusthundi. So unique ayina container ni kanukko — row, card leka form laanti — tarvatha daani lopala unna daanini kanukko. Todo list lo prathi row ki same tick box undi, kaani "buy milk" unna row lopala tick box okka element. Chain ni order lo "ee row lo, aa box" ani chaduvuko.',
      },
      selenium: {
        java: {
          lang: 'java',
          code: `driver.findElement(By.xpath("//li[.//label[text()='buy milk']]//input[@class='toggle']"));`,
        },
        playwright: {
          lang: 'ts',
          code: `page.getByRole('listitem').filter({ hasText: 'buy milk' }).getByLabel('Toggle Todo');`,
        },
        note: {
          en: 'The XPath packs the container and the target into one string. The chain says them one after the other, and each part can be read on its own.',
          te: 'XPath container, target rendu okate string lo pettestundi. Chain avi okadaani tarvata okati cheptundi, prathi part ni veru ga chaduvukovachu.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'On the orders page, the table has a header row and five order rows. Every order row has a **View** button and a **Cancel** button. What does this line do, and why? If it stops, how many elements will it name?',
        te: 'Orders page lo table ki header row, five order rows unnayi. Prathi order row ki **View** button, **Cancel** button undi. Ee line emi chesthundi, enduku? Aagipothe, enni elements peru cheptundi?',
      },
      code: {
        lang: 'ts',
        code: `await page.getByRole('row').getByRole('button', { name: 'Cancel' }).click();`,
      },
      nudge: {
        en: 'The first part, `getByRole(\'row\')`, matches several rows. What does the second part search inside: one of them, or all of them?',
        te: 'Modati part `getByRole(\'row\')` chaala rows ni match chesthundi. Rendo part daani lopala emi vethukuthundi: okati aa, anni aa?',
      },
      reveal: {
        en: 'It stops with `strict mode violation`, and names 5 elements: the Cancel button of every order row. The first part matches all six rows, and the second part searches inside each of them and collects what it finds. The header row has no buttons, so nothing comes from it.\n\nA chain is only as precise as its container. To get one button, first make the container match exactly one row, for example with `filter({ hasText: … })`, and then look inside it.',
        te: '`strict mode violation` tho aagipothundi, mariyu 5 elements peru cheptundi: prathi order row Cancel button. Modati part aaru rows ni match chesthundi, rendo part prathidaani lopala vethuki dorikinavi anni kalupukuntundi. Header row lo buttons levu, so daani nundi emi raadu.\n\nChain container entha precise ga unte anthe precise. Okka button kavalante, mundu container ni exactly okka row match ayyela cheyyi, ex: `filter({ hasText: … })` tho, tarvatha daani lopala chudu.',
      },
    },

    /* 3. Do: the identifier is not in the target itself */
    {
      kind: 'do',
      task: 'locate',
      page: 'orders',
      target: ['tick-1045'],
      use: 'act',
      decision:
        'The text that identifies the order (the customer name) is in the row, not in the checkbox, whose own label only has an order number. She has to notice that, find the row by the name, and then look inside it. Show scoped a todo row on a different page.',
      prompt: {
        en: 'The test must tick the checkbox on the order placed by **Sana Shaikh**. The checkbox\'s own label only has an order number, nothing about Sana. Write a locator that matches that one checkbox.',
        te: 'Test **Sana Shaikh** pettina order checkbox ni tick cheyyali. Checkbox label lo order number matrame undi, Sana gurinchi emi ledu. Aa okka checkbox ni match chese locator raayi.',
      },
      hints: [
        {
          en: 'Where on the page does the name Sana Shaikh appear? Is it in the checkbox, or somewhere else in the same line of the table?',
          te: 'Sana Shaikh peru page lo ekkada undi? Checkbox lo aa, leka table lo aa line lo inkekkadaina aa?',
        },
        {
          en: 'The name is in the same row as the checkbox. A row has the role `\'row\'`, and its name is built from the text in its cells. Find the row by the name, then look for the checkbox inside it.',
          te: 'Peru checkbox unna row lone undi. Row ki role `\'row\'`, daani name daani cells lo text tho tayaru avthundi. Row ni aa peru tho pattuko, tarvatha daani lopala checkbox kosam chudu.',
        },
        {
          code: "page.getByRole('row', { name: 'Sana Shaikh' }).getByRole('checkbox')",
          why: {
            en: 'The first part picks the one row with Sana in it, and the second part looks only inside that row. A row has one checkbox, so the result is unique.',
            te: 'Modati part Sana unna okka row ni pattukuntundi, rendo part aa row lopala maatrame chusthundi. Row ki okate checkbox, anduke result unique.',
          },
        },
      ],
      success: {
        en: 'That is the one checkbox, found through the row that has the customer\'s name. When the thing you want does not say who it belongs to, the container usually does.',
        te: 'Idi aa okka checkbox, customer peru unna row dwara dorikindi. Neeku kaavalsina daaniki adi evarido cheppanappudu, container sadharanamga cheptundi.',
      },
      alsoWorks: [
        "page.getByRole('row').filter({ hasText: 'Sana Shaikh' }).getByRole('checkbox')",
        "page.getByRole('row').filter({ hasText: 'Sana' }).getByLabel('Select order')",
        "page.locator('tr').filter({ hasText: 'Sana' }).locator('input')",
        "page.getByLabel('Select order #1045')",
      ],
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what is the pattern "container, then the thing inside it", and what has to be true of the container for it to work?',
        te: 'Nee maatallo cheppu: "container, tarvatha daani lopala unnadi" pattern ante emi, adi pani cheyyalante container gurinchi emi nijam ayyi undali?',
      },
      starter: {
        en: 'First I find…, then I look inside it for…',
        te: 'Mundu nenu … kanukkuntanu, tarvatha daani lopala … kosam chusthanu…',
      },
      modelAnswer: {
        en: 'First I find a container that I can describe uniquely, such as the row with a customer\'s name, then I look for the thing inside it. Each part of the chain searches only inside what the part before it matched, so the same Cancel or tick box on every row becomes one element. The container has to match exactly one element. If it matches several, the thing inside is found in every one of them, and strict mode stops the action.',
        te: 'Mundu nenu unique ga describe cheyyagalige container ni kanukkuntanu, ex: customer peru unna row, tarvatha daani lopala kavalsina daani kosam chusthanu. Chain lo prathi part daani mundu part match chesina daani lopala maatrame vethukuthundi, so prathi row lo unna same Cancel leka tick box okka element avthundi. Container exactly okka element ni match cheyyali. Chaala match aithe, lopala unnadi anni chotla dorukuthundi, strict mode action ni aapesthundi.',
      },
      keyIdeas: [
        { en: 'Find a unique container first', te: 'Mundu unique container ni kanukko' },
        {
          en: 'Each part of the chain searches only inside the one before it',
          te: 'Chain lo prathi part daani mundu daani lopala maatrame vethukuthundi',
        },
        {
          en: 'If the container matches several elements, so does the whole chain',
          te: 'Container chaala elements ni match chesthe, motham chain kuda chesthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Write a chain yourself on the real TodoMVC page. The test is almost complete: one line is empty, and you fill it in.',
        te: 'Real TodoMVC page meeda chain ni neeve raayi. Test daggaraga complete: oka line khaali, daanni nuvvu nimputhav.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make a new file called `chain.spec.ts`, paste this in and save. The `row` line is yours to write: the todo row that contains **call mum**.',
            te: '`tests` folder lo `chain.spec.ts` ane kotha file create chesi, idi paste chesi save cheyyi. `row` line neeku raayali: **call mum** unna todo row.',
          },
          code: {
            lang: 'ts',
            filename: 'tests/chain.spec.ts',
            code: `import { test, expect } from '@playwright/test';

test('tick call mum, then check the counter', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const newTodo = page.getByPlaceholder('What needs to be done?');
  for (const todo of ['buy milk', 'call mum', 'pay rent']) {
    await newTodo.fill(todo);
    await newTodo.press('Enter');
  }

  const row = /* your line: the todo row that contains call mum */;
  await row.getByRole('checkbox').check();

  await expect(row.getByRole('checkbox')).toBeChecked();
  await expect(page.getByTestId('todo-count')).toHaveText('2 items left');
});`,
          },
        },
        {
          text: {
            en: 'Replace the comment with your locator, so the line reads `const row = page…;`. Which two parts does your chain need?',
            te: 'Comment ni nee locator tho replace chesi, line `const row = page…;` ani undela cheyyi. Nee chain ki e rendu parts kavali?',
          },
        },
        {
          text: { en: 'Run it:', te: 'Run cheyyi:' },
          command: 'npx playwright test chain.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'If it passes, compare yours with this one. If it goes red, read the error, and then compare:',
            te: 'Pass aithe, nee daanni idi tho compare cheyyi. Red aithe, error chadivi, tarvatha compare cheyyi:',
          },
          code: {
            lang: 'ts',
            code: "  const row = page.getByRole('listitem').filter({ hasText: 'call mum' });",
          },
        },
      ],
      expect: {
        en: 'The test ends with `1 passed`. If your row locator matches more than one element, `check()` stops at once with a strict mode violation that lists them.',
        te: 'Test `1 passed` tho end avthundi. Nee row locator okati kanna ekkuva elements ni match chesthe, `check()` ventane strict mode violation tho aagipothundi, avanni list chesthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The error mentions `resolved to 3 elements`, each one a `Toggle Todo` checkbox',
            te: 'Error lo `resolved to 3 elements` ani undi, prathi okkati `Toggle Todo` checkbox',
          },
          fix: {
            en: 'Your row locator matched all three todos, so the checkbox was found inside each of them. Narrow the rows with `filter({ hasText: … })` before you look for the checkbox.',
            te: 'Nee row locator moodu todos ni match chesindi, so checkbox prathidaani lopala dorikindi. Checkbox kosam chudakamundu rows ni `filter({ hasText: … })` tho narrow cheyyi.',
          },
        },
        {
          symptom: {
            en: 'The error starts with `page.goto:` and mentions `net::ERR_`',
            te: 'Error `page.goto:` tho start ayyi `net::ERR_` ani untundi',
          },
          fix: {
            en: 'The test could not reach the TodoMVC site. Check your internet connection and run it again.',
            te: 'Test TodoMVC site ni reach avvaledu. Internet connection check chesi malli run cheyyi.',
          },
        },
      ],
    },
  ],
});
