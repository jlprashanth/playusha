import { defineLesson } from '../../curriculum';

export default defineLesson({
  id: 'm03-l04-strict-and-filter',
  title: {
    en: 'Strict mode, and narrowing with filter()',
    te: 'Strict mode, mariyu filter() tho narrow cheyyadam',
  },
  minutes: 12,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Playwright actions are strict: if a locator matches more than one element, `click()` stops with a strict mode violation instead of guessing. `.first()`, `.last()` and `.nth()` silence that error by picking by position, but position is only how the page happens to be ordered today. `.filter({ hasText: … })` keeps the elements that contain some text, and `.filter({ hasNotText: … })` keeps the ones that do not, so the locator still means the same element when the order changes.',
        te: 'Playwright actions strict: locator okati kanna ekkuva elements ni match chesthe, `click()` guess cheyyakunda strict mode violation tho aagipothundi. `.first()`, `.last()`, `.nth()` aa error ni position tho pick chesi aapesthayi, kaani position ante ippudu page order ela undo anthe. `.filter({ hasText: … })` konta text unna elements ni unchutundi, `.filter({ hasNotText: … })` leni vaatini unchutundi, so order maarina locator ade element ni suchisthundi.',
      },
      code: {
        lang: 'ts',
        code: `page.getByRole('row').filter({ hasText: 'Ravi Kumar' })     // the rows that contain this text
page.getByRole('row').filter({ hasNotText: 'Cancelled' })   // all the rows that do not`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'The shop page has six product cards, and each one has an **Add to cart** button. Today the first card is Wireless Headphones. This test passes today. Next month the team sorts the cards by price, cheapest first. What happens to the test then, and will it tell you?',
        te: 'Shop page lo aaru product cards unnayi, prathidaaniki **Add to cart** button undi. Ippudu modati card Wireless Headphones. Ee test ippudu pass avthundi. Vache nela team cards ni price batti, takkuva nundi sort chesthundi. Appudu test ki emi jaruguthundi, adi neeku cheptunda?',
      },
      code: {
        lang: 'ts',
        code: `await page.getByRole('button', { name: 'Add to cart' }).first().click();
await expect(page.getByText('Wireless Headphones')).toBeVisible();`,
      },
      nudge: {
        en: 'What did `.first()` tell Playwright about which button you mean?',
        te: 'Nuvvu e button anukuntunnavo `.first()` Playwright ki emi cheppindi?',
      },
      reveal: {
        en: 'The click still works, and it adds a different product: whichever card is first after the sort. Nothing complains at the click. `.first()` told Playwright "I do not mind which one", so strict mode stopped checking. If the test is really about the Wireless Headphones, it is now testing something else without saying so.\n\nIf you did not mind which product, `.first()` says that honestly. When you do mind, say which one by what it contains: `filter({ hasText: \'Wireless Headphones\' })` keeps pointing at the same card, in any order.',
        te: 'Click ippatiki pani chesthundi, mariyu vere product ni add chesthundi: sort tarvatha modati card edaithe adi. Click daggara emi complain cheyyadu. `.first()` Playwright ki "e okati aina parledu" ani cheppindi, anduke strict mode check cheyyadam aapesindi. Test nijamga Wireless Headphones gurinchi aithe, ippudu adi cheppakunda vere daanini test chesthundi.\n\nE product aina parledu ante, `.first()` adi nijayiti ga cheptundi. Parledu kaadu ante, edo daani lopala unna daani batti cheppu: `filter({ hasText: \'Wireless Headphones\' })` e order lo aina ade card ni chupisthundi.',
      },
    },

    /* 3. Do: pick by what the element contains, with no name given */
    {
      kind: 'do',
      task: 'locate',
      page: 'products',
      target: ['add-speaker'],
      use: 'act',
      decision:
        'Six cards share the same button, and the prompt gives no product name, only a price. She has to decide that the price text is what tells this card from the others, and filter by it instead of counting cards. Show filtered rows by customer name on a different page.',
      prompt: {
        en: 'The test must click **Add to cart** on the product that costs **₹1,799**. All it knows about the product is the price. Write a locator that matches only that button.',
        te: 'Test **₹1,799** price unna product meeda **Add to cart** click cheyyali. Aa product gurinchi test ki telisindi price matrame. Aa button ni maatrame match chese locator raayi.',
      },
      hints: [
        {
          en: 'Six cards have the same button. What does the card you want contain that none of the others do?',
          te: 'Aaru cards ki same button undi. Neeku kaavalsina card lo migatha vaatilo lenidi emi undi?',
        },
        {
          en: '`.filter({ hasText: … })` keeps the cards whose text contains something. `hasText` looks for your words inside, so you can leave the ₹ out. Then look for the button inside that card.',
          te: '`.filter({ hasText: … })` aa text unna cards ni unchutundi. `hasText` nee words lopala vethukuthundi, so ₹ vadilesthe parledu. Tarvatha aa card lopala button kosam chudu.',
        },
        {
          code: "page.getByTestId('product-card').filter({ hasText: '1,799' }).getByRole('button', { name: 'Add to cart' })",
          why: {
            en: 'The filter keeps only the card that contains 1,799, which is one card out of six. The button inside it is then unique. It still finds the same card if the grid is sorted differently.',
            te: 'Filter 1,799 unna card ni maatrame unchutundi, aaru lo okati. Daani lopala button appudu unique. Grid vere order lo unna ade card ni kanukkuntundi.',
          },
        },
      ],
      success: {
        en: 'Exactly one button, on the card with that price. You picked the card by what it contains, and the order of the grid does not matter.',
        te: 'Exactly okka button, aa price unna card meeda. Card ni daani lopala unna daani batti pattukunnav, grid order tho sambandham ledu.',
      },
      alsoWorks: [
        "page.getByRole('listitem').filter({ hasText: '₹1,799' }).getByRole('button')",
        "page.locator('li').filter({ hasText: '1,799' }).locator('button')",
        "page.getByTestId('product-card').nth(2).getByRole('button', { name: 'Add to cart' })",
      ],
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: when a locator matches many elements, why is `filter()` a safer way to narrow it than `.first()` or `.nth()`?',
        te: 'Nee maatallo cheppu: locator chaala elements ni match chesinappudu, daanini narrow cheyyadaniki `.first()` leka `.nth()` kanna `filter()` enduku surakshitam?',
      },
      starter: {
        en: 'Because filter() looks at…, but nth() looks at…',
        te: 'Endukante filter() … chusthundi, kaani nth() … chusthundi…',
      },
      modelAnswer: {
        en: '`.first()` and `.nth()` pick by position, and the position is only how the page is ordered right now. If the order changes, the test quietly clicks a different element and strict mode, the safety net, has been switched off. `filter()` picks by something the element contains, so it keeps pointing at the same one however the page is sorted. Position is fine when you honestly do not mind which one, but then say so on purpose.',
        te: '`.first()`, `.nth()` position batti pick chesthayi, position ante page ippudu ela order lo undo anthe. Order maarithe test cheppakunda vere element ni click chesthundi, mariyu safety net aina strict mode off ayyindi. `filter()` element lopala unna daani batti pick chesthundi, so page ela sort ayina ade daanini chupisthundi. Nijamga e okati aina parledu ante position parledu, kaani appudu kaavalane ala cheyyi.',
      },
      keyIdeas: [
        { en: 'nth and first pick by position', te: 'nth, first position batti pick chesthayi' },
        {
          en: 'A new order means a different element, and nothing warns you',
          te: 'Kotha order ante vere element, mariyu evvaru warn cheyyaru',
        },
        {
          en: 'filter picks by what the element contains, so it still points at the same one',
          te: 'filter element lopala unna daani batti pick chesthundi, so ade daanini chupisthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Watch a position pick fall over on the real TodoMVC page, then fix it with `filter()`. The only thing that changes between the two runs is the order the todos are added in.',
        te: 'Real TodoMVC page meeda position pick ela padipothundo chudu, tarvatha `filter()` tho fix cheyyi. Rendu runs madhya maarede todos add chese order matrame.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make a new file called `order.spec.ts`, paste this in and save. It ticks the last checkbox, then checks that the **call mum** row is the ticked one.',
            te: '`tests` folder lo `order.spec.ts` ane kotha file create chesi, idi paste chesi save cheyyi. Idi last checkbox ni tick chesi, tarvatha tick ayindi **call mum** row ani check chesthundi.',
          },
          code: {
            lang: 'ts',
            filename: 'tests/order.spec.ts',
            code: `import { test, expect } from '@playwright/test';

test('tick call mum', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const newTodo = page.getByPlaceholder('What needs to be done?');
  await newTodo.fill('buy milk');
  await newTodo.press('Enter');
  await newTodo.fill('call mum');
  await newTodo.press('Enter');

  await page.getByRole('checkbox', { name: 'Toggle Todo' }).last().check();
  await expect(page.getByRole('listitem').filter({ hasText: 'call mum' }).getByRole('checkbox')).toBeChecked();
});`,
          },
        },
        {
          text: { en: 'Run it. It should pass:', te: 'Run cheyyi. Pass avvali:' },
          command: 'npx playwright test order.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Now change the situation: swap the two todos. Make the `buy milk` lines (`fill` and `press`) come after the `call mum` lines, save, and run again. Which line goes red, and which row got ticked?',
            te: 'Ippudu situation maarchu: rendu todos ni maarchu. `buy milk` lines (`fill`, `press`) ni `call mum` lines tarvatha ravadam laaga maarchi, save chesi, malli run cheyyi. E line red avthundi, e row tick ayyindi?',
          },
          command: 'npx playwright test order.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Fix it by describing the row instead of counting. Replace the `.last()` line with this one, save, and run again:',
            te: 'Count cheyyadam badulu row ni describe chesi fix cheyyi. `.last()` line ni idi tho replace chesi, save chesi, malli run cheyyi:',
          },
          code: {
            lang: 'ts',
            code: "  await page.getByRole('listitem').filter({ hasText: 'call mum' }).getByRole('checkbox').check();",
          },
          command: 'npx playwright test order.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'The first run ends with `1 passed`. After the swap, the `expect` line goes red with `Expected: checked` and `Received: unchecked`, because `.last()` ticked **buy milk**. After your fix: `1 passed`, in either order.',
        te: 'First run `1 passed` tho end avthundi. Swap tarvatha `expect` line `Expected: checked`, `Received: unchecked` tho red avthundi, endukante `.last()` **buy milk** ni tick chesindi. Nee fix tarvatha: e order lo aina `1 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'After your fix, it stops with `strict mode violation`',
            te: 'Nee fix tarvatha `strict mode violation` tho aagipothundi',
          },
          fix: {
            en: 'Read the numbered lines. If more than one row is listed, check the text in `hasText: \'call mum\'` character by character.',
            te: 'Numbered lines chaduvu. Okati kanna ekkuva rows unte, `hasText: \'call mum\'` lo text okko character check cheyyi.',
          },
        },
        {
          symptom: {
            en: 'The swap did not turn the test red',
            te: 'Swap chesina test red avvaledu',
          },
          fix: {
            en: 'Check that `call mum` is now added first and `buy milk` second, so `call mum` is no longer the last row.',
            te: '`call mum` ippudu modata, `buy milk` rendo ga add avthunnayo check cheyyi, appudu `call mum` last row kaadu.',
          },
        },
      ],
    },
  ],
});
