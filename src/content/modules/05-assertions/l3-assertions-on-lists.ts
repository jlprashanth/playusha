import { defineLesson } from '../../curriculum';
import { listsTaskSpec } from './specs';
import { arrayOrder, teamLoopPassed } from './real-output';

/** Every way of writing the fixed team assertion that the lesson accepts. */
const NAMES = `['Anu', 'Meena', 'Ravi']`;
const re = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const namesLine = `const names = ${NAMES}`;
const membersLine = `const members = page.getByRole('listitem')`;
const teamAccepts: RegExp[] = [];
for (const method of ['toHaveText', 'toContainText'])
  for (const namesConst of [false, true])
    for (const membersConst of [false, true])
      for (const count of [false, true]) {
        const loc = membersConst ? 'members' : `page.getByRole('listitem')`;
        const arg = namesConst ? 'names' : NAMES;
        const declOrders = namesConst && membersConst
          ? [[namesLine, membersLine], [membersLine, namesLine]]
          : [[...(namesConst ? [namesLine] : []), ...(membersConst ? [membersLine] : [])]];
        for (const decls of declOrders) {
          const body = [...decls, ...(count ? [`await expect(${loc}).toHaveCount(3)`] : []), `await expect(${loc}).${method}(${arg})`];
          teamAccepts.push(new RegExp(`^${body.map(re).join('\\n')}$`));
        }
      }

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`toHaveCount(n)` waits until a locator matches exactly n elements, and `toHaveText([...])` with an array waits until the matches have exactly those texts, **in that order**. Both keep re-reading the list, so they cope with items that arrive late. A loop over `await items.all()` takes one snapshot, as Module 4 showed. It checks only the items that exist at that instant, so on a list that has not arrived yet it checks nothing and passes. The array also reports the whole difference in one message, where a loop stops at the first item.',
        te: '`toHaveCount(n)` locator exactly n elements ki match ayye varaku wait chesthundi, array tho `toHaveText([...])` matches exactly aa texts tho **aa order lo** unde varaku wait chesthundi. Rendu list ni malli malli chaduvuthayi, so late ga vacche items ni handle chesthayi. `await items.all()` meeda loop oka snapshot teesukuntundi, Module 4 chupinchinatte. Adi aa instant lo unna items ni matrame check chesthundi, so inka raani list meeda emi check cheyyadu, pass avthundi. Array motham difference ni oke message lo cheptundi, loop modati item daggare aagipothundi.',
      },
      code: {
        lang: 'ts',
        code: `const items = page.getByRole('listitem');

await expect(items).toHaveCount(3);
await expect(items).toHaveText(['Pay rent', 'Call Anu', 'Book tickets']);   // these three, in this order

// a loop checks only what exists at this instant
for (const item of await items.all()) {
  await expect(item).toContainText('a');
}`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `List<WebElement> items = driver.findElements(By.tagName("li"));
assertEquals(3, items.size());
assertEquals("Pay rent", items.get(0).getText());`,
        },
        playwright: {
          lang: 'ts',
          code: `await expect(page.getByRole('listitem')).toHaveText(['Pay rent', 'Call Anu', 'Book tickets']);`,
        },
        note: {
          en: '`findElements` returns whatever is on the page at that moment, and an empty list is not an error. The Playwright assertion keeps looking until the list is exactly what you wrote.',
          te: '`findElements` aa moment lo page lo unnadi return chesthundi, empty list error kaadu. Playwright assertion list nuvvu raasinatte unde varaku chustune untundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A page shows three tasks, but the list only arrives 800 ms after the page opens. Five tests. Which **pass** and which **stop**? For the loop in test 1, how many items did it really check?',
        te: 'Oka page moodu tasks chupistundi, kaani list page open ayyaka 800 ms tarvatha vasthundi. Aidu tests. Edi **pass** avthundi, edi **aagipothundi**? Test 1 lo loop nijanga ennu items check chesindi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/tasks.spec.ts',
        code: `// tasksPage: an empty <ul>. 800 ms later it fills with three <li>: Pay rent, Call Anu, Book tickets.
const expected = ['Pay rent', 'Call Anu', 'Book tickets'];

test('1: loop over the items', async ({ page }) => {
  await page.setContent(tasksPage);
  const items = await page.getByRole('listitem').all();
  console.log('checked', items.length, 'items');
  for (let i = 0; i < items.length; i++) {
    await expect(items[i]).toHaveText(expected[i]);
  }
});

test('2: one assertion on the whole list', async ({ page }) => {
  await page.setContent(tasksPage);
  await expect(page.getByRole('listitem')).toHaveText(['Pay rent', 'Call Anu', 'Book tickets']);
});

test('3: the same texts, a different order', async ({ page }) => {
  await page.setContent(tasksPage);
  await expect(page.getByRole('listitem')).toHaveText(['Call Anu', 'Pay rent', 'Book tickets']);
});

test('4: one text missing from the list', async ({ page }) => {
  await page.setContent(tasksPage);
  await expect(page.getByRole('listitem')).toHaveText(['Pay rent', 'Call Anu']);
});

test('5: a count that does not match', async ({ page }) => {
  await page.setContent(tasksPage);
  await expect(page.getByRole('listitem')).toHaveCount(2);
});`,
      },
      nudge: {
        en: 'In test 1, what does the page look like at the instant `all()` runs, right after `setContent`? And what is `items.length` then?',
        te: 'Test 1 lo, `all()` run ayye instant lo, `setContent` ayyaka ventane, page ela untundi? Appudu `items.length` entha?',
      },
      reveal: {
        en: '**1 and 2 pass; 3, 4 and 5 stop.**\n\nTest 1 prints `checked 0 items` and passes. At the instant `all()` ran, the list was still empty, so the loop body never executed and nothing was compared. It would have passed even if the names in `expected` were all different. Test 2 passes after about 800 ms, because the assertion keeps re-reading until the list is those three.\n\nTests 3 and 4 print a diff. For 3, `Array [` shows `- "Call Anu"` where you asked for it first and `+ "Call Anu"` where it really is, so you see the order problem. For 4, `Expected  - 0` and `Received  + 1`, with `+ "Book tickets"`: the list has one more than your array. Test 5 prints `Expected: 2` and `Received: 3`. In all of them the call log shows the retry itself: `5 × locator resolved to 0 elements`, then `9 × locator resolved to 3 elements`. The first number is the list not having arrived yet.',
        te: '**1, 2 pass avthayi; 3, 4, 5 aagipothayi.**\n\nTest 1 `checked 0 items` print chesi pass avthundi. `all()` run ayye instant lo list inka empty, so loop body eppudu run avvaledu, emi compare avvaledu. `expected` lo names anni veru ayina kuda adi pass avthundi. Test 2 daadaapu 800 ms tarvatha pass avthundi, endukante assertion list aa moodu avvadam varaku malli malli chaduvuthundi.\n\nTests 3, 4 diff print chesthayi. 3 lo, `Array [` lo nuvvu modata adigina chota `- "Call Anu"`, nijanga unna chota `+ "Call Anu"` kanipistayi, so order samasya kanipistundi. 4 lo, `Expected  - 0`, `Received  + 1`, `+ "Book tickets"`: list lo nee array kante okati ekkuva undi. Test 5 `Expected: 2`, `Received: 3` print chesthundi. Anni lo call log retry ni chupisthundi: `5 × locator resolved to 0 elements`, tarvatha `9 × locator resolved to 3 elements`. Modati number list inka raakapovadam.',
      },
    },

    /* 3. Do: fix a loop that checks nothing */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Read `checking 0 members` in the output and see that the loop never compared anything, then replace it with one assertion on the list. The teammate\'s `names` array is in a different order from the page (given in words), and the loop could never have noticed, so she must reorder it. Show used other names and the same shape, but not this order.',
      prompt: {
        en: 'This test passes, and the page does list a team of three. Look at the output. The page shows the team in this order: **Anu, Meena, Ravi**. **Rewrite the code** so one assertion checks the whole list.',
        te: 'Ee test pass avthundi, page lo moodu members unna team undi. Output chudu. Page team ni ee order lo chupistundi: **Anu, Meena, Ravi**. Oke assertion motham list ni check chese laa **code ni malli raayi**.',
      },
      context: { lang: 'text', filename: 'terminal: team.spec.ts', code: teamLoopPassed },
      buggy: {
        lang: 'ts',
        filename: 'tests/team.spec.ts',
        code: `const names = ['Anu', 'Ravi', 'Meena'];
const members = await page.getByRole('listitem').all();
console.log('checking', members.length, 'members');
for (let i = 0; i < members.length; i++) {
  await expect(members[i]).toHaveText(names[i]);
}`,
      },
      check: {
        accept: teamAccepts,
        almost: [
          {
            when: /\.all\(\)|for \(/,
            say: {
              en: 'Almost — the loop is still there. `all()` reads once, and on this page it returned nothing. Which assertion can take the whole list, and keep waiting for it?',
              te: 'Daggaraki vachav — loop inkaa undi. `all()` okasari chaduvuthundi, ee page lo adi emi return cheyyaledu. Motham list ni teesukuni, daani kosam wait chese assertion edi?',
            },
          },
          {
            when: /'Anu', 'Ravi', 'Meena'/,
            say: {
              en: 'Almost — the assertion is right, so look at the order in the array. The page lists the team as Anu, Meena, Ravi, and an array has to match that order.',
              te: 'Daggaraki vachav — assertion correct, so array lo order chudu. Page team ni Anu, Meena, Ravi ani chupistundi, array aa order tho match avvali.',
            },
          },
          {
            when: /^(?![\s\S]*(toHaveText|toContainText))[\s\S]*toHaveCount/,
            say: {
              en: 'Almost — a count tells you how many, and not who. The test has to check the names, in their order too.',
              te: 'Daggaraki vachav — count entha ani cheptundi, evaru ani kaadu. Test names ni, vaati order tho paatu check cheyyali.',
            },
          },
          {
            when: /(^|\n)expect\(.*(toHaveText|toContainText)/,
            say: {
              en: 'Almost — that is the right assertion, but it is missing something from Lesson 3 of Module 4. Without it, the test can end while the assertion is still retrying.',
              te: 'Daggaraki vachav — correct assertion, kaani Module 4 Lesson 3 nundi edo missing. Adi lekapothe assertion inka retry avthunnappude test ayipovachu.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: replace the loop with one `await expect(...)` on the list items, given all three names in the order the page shows them.',
          te: 'Daggaraki vachav — ee part inkosari chudu: loop ni list items meeda oka `await expect(...)` tho replace chey, page chupinche order lo moodu names ichi.',
        },
      },
      hints: [
        {
          en: 'The output says how many members were checked. What does that number say about the loop?',
          te: 'Output entha mandi members check ayyaro cheptundi. Aa number loop gurinchi emi cheptundi?',
        },
        {
          en: 'It checked 0, so nothing was compared. Give the locator itself an assertion that takes all the names at once and keeps waiting. The array has to follow the order the page shows, which is not the order in the old code.',
          te: '0 check ayyaayi, so emi compare avvaledu. Locator ke anni names okesari teesukuni wait chese assertion ivvu. Array page chupinche order follow avvali, adi paata code lo order kaadu.',
        },
        {
          code: `const names = ['Anu', 'Meena', 'Ravi'];
await expect(page.getByRole('listitem')).toHaveText(names);`,
          why: {
            en: 'The assertion keeps re-reading the list until it holds exactly these three names, in this order, so the 800 ms the page takes is absorbed. The old order in `names` was never compared with anything, which is how the difference went unnoticed.',
            te: 'Assertion list exactly ee moodu names tho, ee order lo unde varaku malli malli chaduvuthundi, so page teesukune 800 ms adjust avthundi. `names` lo paata order eppudu edi tho compare avvaledu, anduke difference gamaninchaledu.',
          },
        },
      ],
      success: {
        en: 'Two things changed: the check now waits for the list, and the names are finally compared with the page. A loop over an empty read can pass with any names in it.',
        te: 'Rendu maaraayi: check ippudu list kosam wait chesthundi, names chivariki page tho compare avthunnayi. Empty read meeda loop ye names unna pass avvagaladu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why can a loop of assertions over `all()` pass without checking anything, and what does `toHaveText` with an array do differently?',
        te: 'Nee maatallo cheppu: `all()` meeda assertions loop emi check cheyyakundane enduku pass avvagaladu, mariyu array tho `toHaveText` emi veru ga chesthundi?',
      },
      starter: {
        en: 'all() reads the page once, so if the list is empty then… the array version…',
        te: 'all() page ni okasari chaduvuthundi, so list empty ayithe… array version…',
      },
      modelAnswer: {
        en: '`all()` is a snapshot: it returns the elements that exist at that instant. If the list has not arrived yet, it returns an empty array, so the loop body never runs, nothing is compared and the test passes without having checked anything. `toHaveText` with an array is given the locator, so it re-reads the list until it has exactly those texts, in that order. It also fails if the list is longer or shorter or in a different order, and the message shows the difference line by line. Use `toHaveCount` when only the number matters.',
        te: '`all()` snapshot: aa instant lo unna elements ni return chesthundi. List inka raakapote, empty array return chesthundi, so loop body eppudu run avvadu, emi compare avvadu, test emi check cheyyakundane pass avthundi. Array tho `toHaveText` ki locator istharu, so adi list exactly aa texts tho, aa order lo unde varaku malli malli chaduvuthundi. List podavaina, takkuva, leka veru order lo unna adi aagipothundi, message difference ni line by line chupisthundi. Number matrame mukhyam ayithe `toHaveCount` vaadu.',
      },
      keyIdeas: [
        {
          en: '`all()` reads once, and an empty read means a loop that checks nothing',
          te: '`all()` okasari chaduvuthundi, empty read ante emi check cheyyani loop',
        },
        {
          en: '`toHaveText` with an array keeps waiting for exactly those texts, in that order',
          te: 'Array tho `toHaveText` exactly aa texts kosam, aa order lo, wait chesthune untundi',
        },
        {
          en: 'The message shows the difference line by line, and `toHaveCount` is for when only the number matters',
          te: 'Message difference ni line by line chupisthundi, number matrame mukhyam ayithe `toHaveCount`',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'On TodoMVC, run a loop that checks nothing, a count that does not match and an order that does not match, read what each says, then fix all three.',
        te: 'TodoMVC lo, emi check cheyyani loop, match avvani count, match avvani order run chesi, prathi okkati emi antundo chadhivi, moodu fix cheyyi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `lists.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `lists.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/lists.spec.ts', code: listsTaskSpec },
          command: 'npx playwright test lists.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Read the output. The loop test passed, and printed how many items it checked. Then read the order failure. It looks like this.',
            te: 'Output chadhuvu. Loop test pass ayindi, entha items check chesindo print chesindi. Tarvatha order failure chadhuvu. Idi laage untundi.',
          },
          code: { lang: 'text', code: arrayOrder },
        },
        {
          text: {
            en: 'Fix all three. Change the count to `3`. Put the array in the order the page shows, which is the order the todos were added. In the loop test, replace the whole loop with one assertion that says what is really true on a fresh page: there are no todo titles. Run again.',
            te: 'Moodu fix cheyyi. Count ni `3` cheyyi. Array ni page chupinche order lo pettu, adi todos add chesina order. Loop test lo, motham loop ni fresh page meeda nijam ayina daanitho oka assertion tho replace chey: todo titles emi levu. Malli run cheyyi.',
          },
          command: 'npx playwright test lists.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `2 failed`, `1 passed`, with `checked 0 items` printed above the results. The count message says `Expected: 2` and `Received: 3`, and the order message shows an `Array [` diff. After your changes: `3 passed`.',
        te: 'First run: `2 failed`, `1 passed`, results paina `checked 0 items` print avthundi. Count message `Expected: 2`, `Received: 3` antundi, order message `Array [` diff chupisthundi. Nee marpulu tarvatha: `3 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The order test still shows a diff after my change',
            te: 'Naa marpu tarvatha kuda order test diff chupisthundi',
          },
          fix: {
            en: 'Read the `Array [` block: lines starting with `-` are what you expected and lines starting with `+` are what the page has. Make your array match the `+` lines, top to bottom.',
            te: '`Array [` block chadhuvu: `-` tho start ayye lines nuvvu expect chesinavi, `+` tho start ayye lines page lo unnavi. Nee array ni `+` lines tho match cheyyi, modati nundi chivari varaku.',
          },
        },
      ],
    },
  ],
});
