import { defineLesson } from '../../curriculum';

export default defineLesson({
  id: 'm03-l03-label-text-testid',
  title: {
    en: 'getByLabel, getByPlaceholder, getByText, getByTestId',
    te: 'getByLabel, getByPlaceholder, getByText, getByTestId',
  },
  minutes: 12,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Roles come first, but some elements are better found another way. `getByLabel` finds a form field by its `<label>` or its `aria-label`, `getByPlaceholder` finds one that has only a placeholder, `getByText` finds plain text that has no role, and `getByTestId` finds an element by a `data-testid` the developers added for tests. Pick the first one that matches how a user would describe the element, and keep `getByTestId` for when nothing the user sees is steady enough.',
        te: 'Roles mundu vastayi, kaani konni elements ni vere daarilo kanukkodam manchidi. `getByLabel` form field ni daani `<label>` leka `aria-label` tho kanukkuntundi, `getByPlaceholder` placeholder maatrame unna field ni, `getByText` role lekunda unna plain text ni, `getByTestId` developers tests kosam pettina `data-testid` tho element ni. User aa element ni ela describe chesthado daaniki match ayye modati daanni pick cheyyi, user ki kanipinche edi kuda stable ga lenappudu maatrame `getByTestId` vaadu.',
      },
      code: {
        lang: 'ts',
        code: `await page.getByLabel('Email').fill('anjali@acme.com');          // a field with a <label>
await page.getByPlaceholder('Search products').fill('cable');    // no label, only a placeholder
await expect(page.getByText('Order placed')).toBeVisible();      // plain text, no role
await page.getByTestId('checkout-submit').click();               // data-testid="checkout-submit"`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'This is part of the login page. How many elements does `page.getByText(\'Sign in\')` match? Then think about what `{ exact: true }` would change.',
        te: 'Idi login page lo oka part. `page.getByText(\'Sign in\')` enni elements ni match chesthundi? Tarvatha `{ exact: true }` emi maarchutundo alochinchu.',
      },
      code: {
        lang: 'text',
        filename: 'part of the login page',
        code: `<h1>Welcome back</h1>
<p>Sign in to continue to your dashboard.</p>
<form>
  <label for="email">Email</label>
  <input id="email" type="email" placeholder="you@company.com">
  ...
  <button type="submit">Sign in</button>
  <button type="button">Use single sign-on</button>
</form>`,
      },
      nudge: {
        en: 'Which elements have the words "Sign in" in their text? Count the ones that only have part of it.',
        te: 'Ye elements text lo "Sign in" words unnayi? Daanilo konchame unna vatini kuda count cheyyi.',
      },
      reveal: {
        en: 'It matches 2: the paragraph, whose text starts with "Sign in", and the button. `getByText` looks for your words inside an element\'s text, ignoring capital letters, so a longer sentence counts too. "Use single sign-on" is not a match, because "sign-on" is not "sign in".\n\nWith `{ exact: true }` the whole text must match, with the same capital letters. Then only the button is left: `getByText(\'Sign in\', { exact: true })`. For a button, `getByRole` is still the sturdier choice, and `getByText` is mostly for text that has no role.',
        te: '2 match avthayi: paragraph, daani text "Sign in" tho start avthundi, mariyu button. `getByText` element text lopala nee words kosam chusthundi, capital letters pattinchukodu, so podavaina sentence kuda count avthundi. "Use single sign-on" match kaadu, endukante "sign-on" ante "sign in" kaadu.\n\n`{ exact: true }` tho motham text match avvali, same capital letters tho. Appudu button okkate migulutundi: `getByText(\'Sign in\', { exact: true })`. Button ki `getByRole` ye inka balamaina choice, `getByText` ekkuvaga role lekunda unna text kosam.',
      },
    },

    /* 3. Do: a box whose name is not written anywhere */
    {
      kind: 'do',
      task: 'locate',
      page: 'orders',
      target: ['tick-1044'],
      use: 'act',
      decision:
        'The text #1044 is on the page, but it belongs to a table cell, not the checkbox, so getByText finds the wrong element. She has to see that the checkbox is named by an aria-label nobody can read on screen, and reach it by label. Show used the Email field, not this one.',
      prompt: {
        en: 'Every order row has a tick box. Its name, **Select order #1044**, is not written anywhere on the page: the developers set it in the markup for screen readers, and it shows in the DevTools Accessibility tab. Find the tick box for order **#1044**. Try `getByText(\'#1044\')` first and see what lights up.',
        te: 'Prathi order row ki oka tick box undi. Daani name, **Select order #1044**, page lo ekkada raasi ledu: developers screen readers kosam markup lo pettaru, adi DevTools Accessibility tab lo kanipisthundi. Order **#1044** tick box ni kanukko. Mundu `getByText(\'#1044\')` try chesi, emi light avthundo chudu.',
      },
      hints: [
        {
          en: 'What lights up when you try `getByText(\'#1044\')`: the tick box, or something else in that row?',
          te: '`getByText(\'#1044\')` try chesinappudu edi light avthundi: tick box aa, leka aa row lo inkedaina aa?',
        },
        {
          en: 'The text `#1044` is in a table cell, so `getByText` finds the cell. The tick box has no text at all. Its name is a label that developers gave it, and `getByLabel` reads that kind of label too.',
          te: '`#1044` text oka table cell lo undi, so `getByText` aa cell ni kanukkuntundi. Tick box ki asalu text ledu. Daani name developers ichina label, `getByLabel` aa rakam label ni kuda chaduvutundi.',
        },
        {
          code: "page.getByLabel('Select order #1044')",
          why: {
            en: '`getByLabel` finds a field by its `<label>` or by its `aria-label`, and here the name is an `aria-label`. `getByText` only reads text that is on the page, so it found the cell next to the box.',
            te: '`getByLabel` field ni daani `<label>` leka `aria-label` tho kanukkuntundi, ikkada name `aria-label`. `getByText` page lo unna text maatrame chaduvutundi, anduke box pakkana unna cell ni kanukkundi.',
          },
        },
      ],
      success: {
        en: 'That is the tick box for #1044. Its name lives in an `aria-label`, so the label method reached it and plain text could not.',
        te: 'Idi #1044 tick box. Daani name `aria-label` lo undi, so label method daanini cherukundi, plain text cherukoledu.',
      },
      alsoWorks: [
        "page.getByLabel('1044')",
        "page.getByRole('checkbox', { name: 'Select order #1044' })",
        "page.getByRole('row', { name: 'Ravi Teja' }).getByRole('checkbox')",
        "page.locator('tr').filter({ hasText: '#1044' }).locator('input')",
      ],
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'A teammate says: "Just use `getByTestId` for everything, it never changes." What would you say back?',
        te: 'Oka teammate antadu: "Anni chotla `getByTestId` vaadu, adi ennadu maaradu." Nuvvu emi antav?',
      },
      starter: {
        en: 'A test id is steady, but…',
        te: 'Test id stable, kaani…',
      },
      modelAnswer: {
        en: 'A test id is steady, but nobody can see it, so it never tells you whether a user could find the thing. If the button lost its label, a test id would still pass and the page would be broken for real people. Test ids also need a developer to add them. So start with what the user sees: role and name, label, placeholder or text. Use a test id when nothing visible is steady, such as a repeated card with no unique words.',
        te: 'Test id stable, kaani evarikee kanipinchadu, so user aa vishayam kanukkagalado leda ani adi ennadu cheppadu. Button label poina, test id tho test pass avthundi, kaani real people ki page break ayyundi. Test ids ni developer add cheyyali kuda. So user ki kanipinchedi tho start cheyyi: role, name, label, placeholder leka text. Kanipinche daanilo emi stable ga lenappudu test id vaadu, ex: unique words lekunda repeat ayye card.',
      },
      keyIdeas: [
        { en: 'A test id is invisible to the user', te: 'Test id user ki kanipinchadu' },
        {
          en: 'A test can pass while the page is broken for a person',
          te: 'Manishiki page break ayyina, test pass avvochu',
        },
        {
          en: 'Start with what the user sees; a test id is for when nothing visible is steady',
          te: 'User ki kanipinchedi tho start cheyyi; kanipinchedi stable ga lenappudu maatrame test id',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'One test, four ways in, all on the real TodoMVC page. Then you will break one on purpose and read how the call log shows it.',
        te: 'Okate test, naalugu daarulu, anni real TodoMVC page meeda. Tarvatha okati kaavalane break chesi, call log daanini ela chupisthundo chaduvu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make a new file called `ways-in.spec.ts`, paste this in and save. Each of the four lines uses a different method.',
            te: '`tests` folder lo `ways-in.spec.ts` ane kotha file create chesi, idi paste chesi save cheyyi. Naalugu lines lo prathidi vere method vaadutundi.',
          },
          code: {
            lang: 'ts',
            filename: 'tests/ways-in.spec.ts',
            code: `import { test, expect } from '@playwright/test';

test('four ways in', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const newTodo = page.getByPlaceholder('What needs to be done?');
  await newTodo.fill('buy milk');
  await newTodo.press('Enter');

  await expect(page.getByTestId('todo-title')).toHaveText('buy milk');
  await page.getByLabel('Mark all as complete').check();
  await expect(page.getByText('Clear completed')).toBeVisible();
});`,
          },
        },
        {
          text: { en: 'Run it:', te: 'Run cheyyi:' },
          command: 'npx playwright test ways-in.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Name the four methods in the test, and say which part of the page each one found: a field, a label, some text, a test id.',
            te: 'Test lo unna naalugu methods peru cheppu, prathidi page lo edi kanukkundo cheppu: field, label, text, test id.',
          },
        },
        {
          text: {
            en: 'Now break one: change the placeholder in line 5 to `\'What needs to be dne?\'` (a typo), save, and run it with a short time limit:',
            te: 'Ippudu okati break cheyyi: line 5 lo placeholder ni `\'What needs to be dne?\'` ga maarchu (typo), save chesi, chinna time limit tho run cheyyi:',
          },
          command: 'npx playwright test ways-in.spec.ts --project=chromium --timeout=5000',
        },
        {
          text: {
            en: 'Read the call log. Which words show the method you used, and what does it say it is waiting for? Then put the placeholder back.',
            te: 'Call log chaduvu. Nuvvu vaadina method ni e words chupisthayi, adi daani kosam wait chesthundi ani emi antondi? Tarvatha placeholder ni malli sari cheyyi.',
          },
        },
      ],
      expect: {
        en: 'The first run ends with `1 passed`. With the typo, the call log shows `waiting for getByPlaceholder(\'What needs to be dne?\')` and the test stops at the time limit.',
        te: 'First run `1 passed` tho end avthundi. Typo tho call log lo `waiting for getByPlaceholder(\'What needs to be dne?\')` kanipisthundi, time limit daggara test aagipothundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The first run stops on `getByLabel` with a timeout',
            te: 'First run `getByLabel` daggara timeout tho aagipothundi',
          },
          fix: {
            en: 'Check the spelling of `Mark all as complete` letter by letter. A label is found by its words, so one changed letter finds nothing.',
            te: '`Mark all as complete` spelling okko letter check cheyyi. Label daani words tho dorukuthundi, so oka letter maarina emi dorakadu.',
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
