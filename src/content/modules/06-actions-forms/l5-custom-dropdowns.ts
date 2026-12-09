import { defineLesson } from '../../curriculum';
import { dropdownTaskSpec } from './specs';
import { buttonIsNotSelect, optionIsNotUnique } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Most design systems do not render a real `<select>`: the dropdown is a button that opens a list. `selectOption()` can only drive a real `<select>`, so on those it throws an error. Do what a user does: click the dropdown to open it, then click the option. Look the option up after the list is open, and check that the same words are not elsewhere on the page.',
        te: 'Chaala design systems nijamaina `<select>` ni render cheyyavu: dropdown ante oka list ni teruchu button. `selectOption()` nijamaina `<select>` ni maatrame nadipinchagaladu, so avi meeda error vasthundi. User chesinattu cheyyi: dropdown click chesi teruchu, tarvatha option click chey. List teruchukunna tarvatha option ni vethuku, ade words page lo inkekkada levani check chey.',
      },
      code: {
        lang: 'ts',
        code: `// a real <select>
await page.getByLabel('Country').selectOption('India');

// a design-system dropdown: open it, then click the option
await page.getByRole('button', { name: 'Country' }).click();
await page.getByRole('listbox').getByText('India').click();`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `driver.findElement(By.id("country")).click();
driver.findElement(By.xpath("//li[text()='India']")).click();`,
        },
        playwright: {
          lang: 'ts',
          code: `await page.locator('#country').click();
await page.getByRole('listbox').getByText('India').click();`,
        },
        note: {
          en: 'Selenium\'s `Select` class has the same limit, so a custom dropdown is two clicks there too. In Selenium you also add an explicit wait for the list to appear. In Playwright the second click waits for its element itself.',
          te: 'Selenium `Select` class ki ade limit, so akkada kuda custom dropdown rendu clicks. Selenium lo list raavadaniki explicit wait kuda add chesthav. Playwright lo rendo click tana element kosam tane wait chesthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'An Orders page has a **Status** filter that is a button (`Status: All`) opening a list of options: All, Pending, Shipped, Delivered. A table below lists four orders, with those same words in its Status column. The test calls `selectOption(\'Shipped\')` on the button. What happens? How long does it wait, and what does the message say?',
        te: 'Orders page lo **Status** filter oka button (`Status: All`), adi options list teruchukuntundi: All, Pending, Shipped, Delivered. Kinda table lo naalugu orders, Status column lo ade words. Test button meeda `selectOption(\'Shipped\')` call chesthundi. Emi avthundi? Entha sepu wait chesthundi, message emi antundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/dropdown.spec.ts',
        code: `// ordersPage: <button aria-haspopup="listbox">Status: All</button>, a hidden <ul role="listbox">
// with four <li role="option"> items, and a table of four orders.

test('filter by status', async ({ page }) => {
  await page.setContent(ordersPage);
  await page.getByRole('button', { name: 'Status' }).selectOption('Shipped');
  await expect(page.getByRole('row')).toHaveCount(3);
});`,
      },
      nudge: {
        en: 'The list is hidden while the dropdown is closed. Does that matter here, or does Playwright stop at something earlier than the options?',
        te: 'Dropdown moosi unnappudu list daagi untundi. Idi ikkada matter avthunda, leka Playwright options kante mundu edo daggara aagipothunda?',
      },
      reveal: {
        en: '**It stops at once**, in about a tenth of a second, with `Error: locator.selectOption: Error: Element is not a <select> element`. There is no 5 second wait, because the question is not "is the option there yet?" but "is this a `<select>`?", and a button never is.\n\nThe call log shows the element it found: `locator resolved to <button aria-expanded="false" aria-haspopup="listbox">Status: All</button>`. The page looks like a dropdown to a user, and to Playwright it is a button and a list of `li`s.',
        te: '**Ventane aagipothundi**, daadaapu padi lo oka bhagam second lo, `Error: locator.selectOption: Error: Element is not a <select> element` tho. 5 second wait ledu, endukante prashna "option appude undaa?" kaadu, "idi `<select>` aa?", button eppudu kaadu.\n\nCall log adi dorikina element ni chupistundi: `locator resolved to <button aria-expanded="false" aria-haspopup="listbox">Status: All</button>`. User ki page dropdown laa kanipistundi, Playwright ki adi button, `li`s list.',
      },
    },

    /* 3. Do: the second click is ambiguous */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Read the strict mode message: the words Shipped are on the page three times, once as the option and twice in the table. She has to decide how to make the second click say which one it means. Either ask for the kind of thing it is (the `option` role) or look only inside the open list. `.first()` and `exact: true` do not solve it, and the output gives the three descriptions to reason from. Show used a different dropdown and a different option.',
      prompt: {
        en: 'The test now opens the dropdown with a click, which is right. The second click looks for the **Shipped** option, and the page says Shipped in other places too. **Change the second line** so it clicks the option in the open list and nothing else.',
        te: 'Test ippudu click tho dropdown teruchukuntundi, adi sari. Rendo click **Shipped** option kosam vethukutundi, page lo Shipped inka chotla kuda undi. **Rendo line marchu**, open list lo option ni maatrame click chesela.',
      },
      context: { lang: 'text', filename: 'terminal: dropdown-task.spec.ts', code: optionIsNotUnique },
      buggy: {
        lang: 'ts',
        filename: 'tests/dropdown-task.spec.ts',
        code: `await page.getByRole('button', { name: 'Status' }).click();
await page.getByText('Shipped').click();`,
      },
      check: {
        accept: [
          /^await page\.getByRole\('button', \{ name: 'Status'[^}]*\}\)\.click\(\)\nawait page\.(?:getByRole\('option', \{ name: 'Shipped'(?:, exact: true)? \}\)|getByRole\('listbox'(?:, \{ name: 'Status' \})?\)\.(?:getByText\('Shipped'(?:, \{ exact: true \})?\)|getByRole\('option', \{ name: 'Shipped'(?:, exact: true)? \}\))|getByRole\('option'\)\.filter\(\{ hasText: 'Shipped' \}\))\.click\(\)$/,
        ],
        almost: [
          {
            when: /selectOption/,
            say: {
              en: 'Almost — the first line opened the dropdown fine, and `selectOption()` throws on a button. The second line is a click on one option.',
              te: 'Daggaraki vachav — modati line dropdown ni baaga teruchindi, `selectOption()` button meeda error istundi. Rendo line oka option meeda click.',
            },
          },
          {
            when: /getByText\('Shipped', \{ exact: true \}\)\.click/,
            say: {
              en: 'Almost — `exact: true` does not narrow it here: the option and both table cells say exactly Shipped. Ask for what kind of element you want, or where it is.',
              te: 'Daggaraki vachav — `exact: true` ikkada taggadu: option, rendu table cells kuda exact ga Shipped antayi. Ye rakam element kavalo, ekkada undo adugu.',
            },
          },
          {
            when: /\.(?:first|last|nth)\(/,
            say: {
              en: 'Almost — `.first()` and `.nth()` pick by position, and the page decides the order: today the list comes before the table. Is there something that says what the option is?',
              te: 'Daggaraki vachav — `.first()`, `.nth()` position tho enchukuntayi, order ni page nirnayisthundi: ippudu list table kante mundu undi. Option ante emito cheppe edaina undaa?',
            },
          },
          {
            when: /getByText\('Shipped'\)\.click/,
            say: {
              en: 'Almost — that is the line in the output, and it matches three elements. Read what each of the three says it is.',
              te: 'Daggaraki vachav — output lo unna line adhe, adi moodu elements ki match avthundi. Aa moodu prathidi ye rakam ani chebuthundo chaduvu.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: keep the first line, and make the second click only the **Shipped** option, either by its role or by looking inside the open list.',
          te: 'Daggaraki vachav — ee part inkosari chudu: modati line alaage unchu, rendo click **Shipped** option ni maatrame cheyyali, daani role tho leka open list lopala vethikatam tho.',
        },
      },
      hints: [
        {
          en: 'The message lists three matches. Read the start of each one: what element is it?',
          te: 'Message moodu matches chupistundi. Prathidi modati bhagam chaduvu: adi ye element?',
        },
        {
          en: 'One is an `li` with `role="option"`, and two are table cells. You can ask for the role `option`, or look only inside the `listbox`, where the cells are not.',
          te: 'Okati `role="option"` unna `li`, rendu table cells. Role `option` adagochu, leka `listbox` lopala maatrame vethakochu, akkada cells undavu.',
        },
        {
          code: `await page.getByRole('button', { name: 'Status' }).click();
await page.getByRole('option', { name: 'Shipped' }).click();`,
          why: {
            en: 'The role `option` is only on the items of the open list, so the two table cells are not in the running. The output even printed it: `aka getByRole(\'option\', { name: \'Shipped\' })`. Looking inside `getByRole(\'listbox\')` gets the same single element.',
            te: 'Role `option` open list items meeda maatrame undi, so rendu table cells poti lo levu. Output kuda adi print chesindi: `aka getByRole(\'option\', { name: \'Shipped\' })`. `getByRole(\'listbox\')` lopala vethikina ade okka element dorukuthundi.',
          },
        },
      ],
      success: {
        en: 'The role `option` exists only on the list\'s items, so the second click has exactly one element to press. Opening the list first, then asking for the option by what it is, works the same on most design systems.',
        te: 'Role `option` list items meeda maatrame undi, so rendo click ki nokkadaniki exactly oka element undi. Mundu list teruchi, tarvatha option ni daani rakam tho adagadam, chaala design systems lo ade vidhanga pani chesthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'An interviewer asks: "How do you pick a value from a dropdown in Playwright?" Answer it, including what changes when the dropdown is not a real `<select>`.',
        te: 'Interviewer adugutaru: "Playwright lo dropdown nundi value ni ela enchukuntav?" Javabu cheppu, dropdown nijamaina `<select>` kaakapothe emi maaruthundo kuda.',
      },
      starter: {
        en: 'If it is a real select, I… but most design systems…',
        te: 'Nijamaina select aithe, nenu… kani chaala design systems…',
      },
      modelAnswer: {
        en: 'First I look at what the element is. If it is a real `<select>`, `selectOption()` does it in one call, by value, label or index. Many design systems build the dropdown from a button and a list of `div`s or `li`s, and there `selectOption()` throws `Element is not a <select> element` at once. So I do it as a user would: click the trigger to open the list, then click the option. I look the option up by its role, `option`, or inside the `listbox`, because the same words are often on the page elsewhere, and a plain text match can hit more than one element and stop with a strict mode error. Then I assert the result, for example the trigger\'s new text or the filtered rows.',
        te: 'Mundu aa element ye rakamo chusthanu. Nijamaina `<select>` aithe, `selectOption()` value, label leka index tho oke call lo chesthundi. Chaala design systems dropdown ni button, `div`s leka `li`s list tho build chesthayi, akkada `selectOption()` ventane `Element is not a <select> element` ani error istundi. So user chesinattu chesthanu: trigger click chesi list teruchi, tarvatha option click chesthanu. Option ni daani role `option` tho leka `listbox` lopala vethukuthanu, endukante ade words page lo inkekkada kuda untayi, plain text match okatikante ekkuva elements ki tagili strict mode error tho aagipovachu. Tarvatha result assert chesthanu, ex: trigger kotha text leka filter ayina rows.',
      },
      keyIdeas: [
        {
          en: '`selectOption()` works only on a real `<select>` and throws at once on anything else',
          te: '`selectOption()` nijamaina `<select>` meeda maatrame, migatha vaatimeeda ventane error',
        },
        {
          en: 'A custom dropdown is two clicks: open it, then click the option',
          te: 'Custom dropdown rendu clicks: teruchu, tarvatha option click',
        },
        {
          en: 'Find the option by its role or inside the open list, since the same words can be elsewhere on the page',
          te: 'Option ni daani role tho leka open list lopala vethuku, endukante ade words page lo inkekkada undochu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Run the three versions on one Orders page: `selectOption()` on the button, a second click that looks for plain text, and the two clicks that work.',
        te: 'Oke Orders page meeda moodu versions run cheyyi: button meeda `selectOption()`, plain text kosam vethike rendo click, mariyu pani chese rendu clicks.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `dropdown-task.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `dropdown-task.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/dropdown-task.spec.ts', code: dropdownTaskSpec },
          command: 'npx playwright test dropdown-task.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Test A stops at once, because the trigger is a button. Test B opens the list and then finds three elements. Test C passes. Test A looks like this.',
            te: 'Test A ventane aagipothundi, endukante trigger oka button. Test B list teruchi moodu elements ni kanukuntundi. Test C pass avthundi. Test A idi laage untundi.',
          },
          code: { lang: 'text', code: buttonIsNotSelect },
        },
        {
          text: {
            en: 'Fix test B with the same idea as test C, and run again. Then, in test C, change `Shipped` to `Shiped` and run once more: the second click never finds an option with that name, and gives up after 5 seconds.',
            te: 'Test B ni test C laage fix chesi, malli run cheyyi. Tarvatha test C lo `Shipped` ni `Shiped` ga marchi inkosari run cheyyi: rendo click aa peru unna option ni eppudu dorikinchukodu, 5 seconds tarvatha vadilesthundi.',
          },
          command: 'npx playwright test dropdown-task.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `2 failed`, `1 passed`. Test A says `Element is not a <select> element`. Test B says `strict mode violation: getByText(\'Shipped\') resolved to 3 elements`, and lists an `<li role="option">` and two `<td>` cells. After the fix: `3 passed`. With the typo, test C says `Timeout 5000ms exceeded` and `waiting for getByRole(\'option\', { name: \'Shiped\' })`.',
        te: 'First run: `2 failed`, `1 passed`. Test A `Element is not a <select> element` antundi. Test B `strict mode violation: getByText(\'Shipped\') resolved to 3 elements` antundi, `<li role="option">`, rendu `<td>` cells chupistundi. Fix tarvatha: `3 passed`. Typo tho test C `Timeout 5000ms exceeded`, `waiting for getByRole(\'option\', { name: \'Shiped\' })` antundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'On my own app the second click finds nothing, though I can see the option',
            te: 'Naa own app lo option kanipistunna rendo click emi dorikinchukodu',
          },
          fix: {
            en: 'Check what the option really is. Open DevTools on the open list and read its role and where it sits in the page. Many libraries draw the list at the end of the page, outside the dropdown\'s own box, so look the option up from `page`, and not from the trigger\'s parent.',
            te: 'Option nijanga emito check chey. Open list meeda DevTools teruchi daani role, page lo ekkada undo chudu. Chaala libraries list ni page chivarlo, dropdown sontha box bayata draw chesthayi, so option ni `page` nundi vethuku, trigger parent nundi kaadu.',
          },
        },
      ],
    },
  ],
});
