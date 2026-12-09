import { defineLesson } from '../../curriculum';
import { hoverTaskSpec } from './specs';
import { clickDoesNotDrag, linkNotThere, tooltipNotShown } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`hover()` moves the pointer onto an element, which opens menus and tooltips that exist only while the pointer is there. `focus()` puts keyboard focus on an element without clicking it, and shows whatever appears on focus. `dragTo(target)` presses on the source, moves, and releases on the target. If a drag library ignores `dragTo()`, drive it by hand with `page.mouse.move()`, `down()` and `up()`.',
        te: '`hover()` pointer ni element meediki teesukuvelthundi, pointer akkada unnantha sepu matrame untayi ane menus, tooltips ni teruchukuntundi. `focus()` click cheyyakunda element ki keyboard focus istundi, focus meeda vache daanini chupistundi. `dragTo(target)` source meeda press chesi, kadilinchi, target meeda vadilesthundi. Drag library `dragTo()` ni pattinchukopothe, `page.mouse.move()`, `down()`, `up()` tho chetho nadipinchu.',
      },
      code: {
        lang: 'ts',
        code: `await page.getByRole('button', { name: 'Help' }).hover();
await page.getByLabel('Email').focus();
await page.getByText('Task 1').dragTo(page.getByLabel('Done'));`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `new Actions(driver).moveToElement(menu).perform();`,
        },
        playwright: {
          lang: 'ts',
          code: `await menu.hover();`,
        },
        note: {
          en: 'Selenium\'s `Actions` class makes the same pointer moves, and nothing happens until `.perform()` runs. In Playwright each move is a method on the locator, and it waits for the element first.',
          te: 'Selenium `Actions` class ade pointer moves chesthundi, `.perform()` run ayye varaku emi jaragadu. Playwright lo prathi move locator meeda method, mundu element kosam wait chesthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A page has a **Help** button whose tooltip shows while the pointer is over it, or while it has focus. It also has a **Task 1** card that can be dragged into a **Done** column. Which of these five tests **pass** and which **stop**? For the ones that stop, what does the message say?',
        te: 'Page lo **Help** button undi, daani tooltip pointer daani meeda unnappudu leka focus unnappudu chustundi. **Task 1** card kuda undi, adi **Done** column loki drag cheyyochu. Ee aidu tests lo edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaatilo message emi antundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/board.spec.ts',
        code: `// boardPage: a Help button with a role="tooltip" span that CSS shows on :hover and :focus,
// a Todo column holding a draggable card "Task 1", and an empty Done column that accepts a drop.

test('A: hover, then the tooltip', async ({ page }) => {
  await page.setContent(boardPage);
  await page.getByRole('button', { name: 'Help' }).hover();
  await expect(page.getByRole('tooltip')).toBeVisible();
});

test('B: focus, then the tooltip', async ({ page }) => {
  await page.setContent(boardPage);
  await page.getByRole('button', { name: 'Help' }).focus();
  await expect(page.getByRole('tooltip')).toBeVisible();
});

test('C: dragTo the Done column', async ({ page }) => {
  await page.setContent(boardPage);
  await page.getByText('Task 1').dragTo(page.getByLabel('Done'));
  await expect(page.getByLabel('Done')).toContainText('Task 1');
});

test('D: the tooltip, with no hover', async ({ page }) => {
  await page.setContent(boardPage);
  await expect(page.getByRole('tooltip')).toBeVisible();
});

test('E: click the card, then click the column', async ({ page }) => {
  await page.setContent(boardPage);
  await page.getByText('Task 1').click();
  await page.getByLabel('Done').click();
  await expect(page.getByLabel('Done')).toContainText('Task 1');
});`,
      },
      nudge: {
        en: 'For D, is the tooltip in the page at all before anything hovers it? For E, what does a click do that a drag does not, and the other way round?',
        te: 'D ki, edi hover cheyyakamunde tooltip asalu page lo undaa? E ki, drag chese pani click cheyyadu, click chese pani drag cheyyadu: avi emi?',
      },
      reveal: {
        en: '**A, B and C pass. D and E stop.**\n\n**D** stops after 5 seconds with `Expected: visible` and `Error: element(s) not found`. The tooltip is hidden until something hovers or focuses the button, and a role query does not return hidden elements, so Playwright finds nothing to be visible. **A** and **B** both work, because the page shows it for hover and for focus.\n\n**E** stops with `Expected substring: "Task 1"` and `Received string: ""`. Two clicks press and release in place, so the card never moves. **C** passes because `dragTo()` presses on the card, moves to the column and releases there, which is the sequence a drop needs.',
        te: '**A, B, C pass avthayi. D, E aagipothayi.**\n\n**D** 5 seconds tarvatha `Expected: visible`, `Error: element(s) not found` tho aagipothundi. Edaina button ni hover leka focus chese varaku tooltip daagi untundi, role query daagina elements ni ivvadu, so visible avvadaniki Playwright ki emi dorakadu. **A**, **B** rendu pani chesthayi, endukante page hover ki focus ki chupistundi.\n\n**E** `Expected substring: "Task 1"`, `Received string: ""` tho aagipothundi. Rendu clicks akkade press chesi vadulthayi, so card kadalaledu. **C** pass avthundi, endukante `dragTo()` card meeda press chesi, column daggaraku kadilinchi, akkada vadilesthundi, drop ki kavalsina sequence adhe.',
      },
    },

    /* 3. Do: the link that only exists while hovered */
    {
      kind: 'do',
      task: 'write',
      decision:
        'Read from the output that the Laptops link is never found: the call log stops at "waiting for" and never says "locator resolved". She has to work out that the link is not in the page until the pointer is on Products, and write the two lines that put it there first. `force` and longer waits do not help, because nothing opens the menu. Show used a tooltip and a different element.',
      prompt: {
        en: 'On this site, the **Laptops** link sits in a menu under **Products**, and the menu is open only while the pointer is over Products. The test clicks Laptops directly, and the output never finds the link. **Write the two lines** that open the menu and then click Laptops.',
        te: 'Ee site lo **Laptops** link **Products** kinda menu lo undi, pointer Products meeda unnappudu maatrame menu teruchukuntundi. Test Laptops ni nerugaa click chesthundi, output link ni eppudu kanukkodu. Menu teruchi, tarvatha Laptops click chese **rendu lines raayi**.',
      },
      context: { lang: 'text', filename: 'terminal: menu.spec.ts', code: linkNotThere },
      answerLang: 'ts',
      placeholder: "await page.getByRole('link', { name: 'Products' })…",
      check: {
        accept: [
          /^await page\.(?:getByRole\('link', \{ name: 'Products'(?:, exact: true)? \}\)|getByText\('Products'(?:, \{ exact: true \})?\))\.(?:hover|click)\(\)\nawait page\.(?:getByRole\('link', \{ name: 'Laptops'(?:, exact: true)? \}\)|getByText\('Laptops'(?:, \{ exact: true \})?\))\.click\(\)(?:\nawait expect\(page\)\.toHaveURL\(\/#laptops\/\))?$/,
        ],
        almost: [
          {
            when: /force/,
            say: {
              en: 'Almost — `force` skips the checks on an element Playwright has found. The output never finds this link, so there is nothing to force. Look at what has to happen first.',
              te: 'Daggaraki vachav — `force` Playwright kanukkunna element meeda checks ni skip chesthundi. Ee link ni output eppudu kanukkodu, so force chese daaniki emi ledu. Mundu emi jaragali chudu.',
            },
          },
          {
            when: /waitFor|waitForTimeout/,
            say: {
              en: 'Almost — waiting longer does not open the menu: it opens only while the pointer is over Products. What puts the pointer there?',
              te: 'Daggaraki vachav — ekkuva sepu wait chesthe menu teruchukodu: pointer Products meeda unnappudu maatrame teruchukuntundi. Pointer ni akkadiki emi teesukuvelthundi?',
            },
          },
          {
            when: /^await page\.[^\n]*Laptops[^\n]*\.click\(\)$/,
            say: {
              en: 'Almost — that is the line the output stopped on. The link is not in the page until the pointer is on Products, so something has to come before it.',
              te: 'Daggaraki vachav — output aagipoyindi aa line daggare. Pointer Products meeda unte tappa link page lo undadu, so daani mundu edo undali.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: two lines. The first puts the pointer on **Products**, and the second clicks **Laptops**, which is there by then.',
          te: 'Daggaraki vachav — ee part inkosari chudu: rendu lines. Modatidi pointer ni **Products** meeda pedathundi, rendodi appatiki unna **Laptops** ni click chesthundi.',
        },
      },
      hints: [
        {
          en: 'The log says `waiting for getByRole(\'link\', { name: \'Laptops\' })` and nothing after it. Why would a link that you can see on the site not be found?',
          te: 'Log `waiting for getByRole(\'link\', { name: \'Laptops\' })` antundi, daani tarvatha emi ledu. Site lo kanipinche link enduku dorakadu?',
        },
        {
          en: 'The menu is hidden until the pointer is over Products, and a role query skips hidden elements. Put the pointer on Products first, in a line of its own.',
          te: 'Pointer Products meeda unte tappa menu daagi untundi, role query daagina elements ni vadilesthundi. Mundu Products meeda pointer ni, daani sontha line lo pettu.',
        },
        {
          code: `await page.getByRole('link', { name: 'Products' }).hover();
await page.getByRole('link', { name: 'Laptops' }).click();`,
          why: {
            en: 'The hover puts the pointer on Products, so the page shows the menu. The second line then finds Laptops, which is visible, and clicks it. The pointer moves onto the link, which is still inside the menu, so the menu stays open.',
            te: 'Hover pointer ni Products meeda pedathundi, so page menu chupistundi. Rendo line appudu visible ga unna Laptops ni kanukkuni click chesthundi. Pointer link meediki velthundi, adi inkaa menu lopale, so menu teruchukune untundi.',
          },
        },
      ],
      success: {
        en: 'The link exists only while the pointer is over its menu, so the hover comes first and the click follows. When a role query finds nothing for something you can see, ask what the page needs before it appears.',
        te: 'Link pointer menu meeda unnappudu maatrame undi, so hover mundu, click tarvata. Kanipinche daani kosam role query emi dorakapothe, adi kanipinchadaniki page ki mundu emi kavalo adugu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: when do you need `hover()`, what is different about `dragTo()` compared with two clicks, and why can a role query find nothing for an item you can see on the site?',
        te: 'Nee maatallo cheppu: `hover()` eppudu kavali, rendu clicks tho pooliste `dragTo()` lo veru emi, site lo kanipinche item ki role query ki emi enduku dorakadu?',
      },
      starter: {
        en: 'hover() is for… dragTo presses, moves and… a hidden element…',
        te: 'hover() deeniki… dragTo press chesi, kadilinchi… daagi unna element…',
      },
      modelAnswer: {
        en: '`hover()` moves the pointer onto an element, and I need it when something in the page exists only while the pointer is there, such as a submenu or a tooltip. `focus()` does the same for what appears on focus. `dragTo()` presses on the source, moves to the target and releases there, which is what a drop needs; two clicks press and release in place and the item never moves. A role query returns only elements that are visible, so for a menu item that is hidden until a hover, the log stops at `waiting for` and never says `locator resolved`. The fix is the step the user takes first: hover on the parent, then act on the item.',
        te: '`hover()` pointer ni element meediki teesukuvelthundi, submenu, tooltip laanti pointer akkada unnappudu maatrame page lo unde daani kosam daani kavali. Focus meeda vache daani kosam `focus()` ade chesthundi. `dragTo()` source meeda press chesi, target daggaraku kadilinchi, akkada vadilesthundi, drop ki kavalsindi adhe; rendu clicks akkade press chesi vadulthayi, item kadalaadu. Role query visible ga unna elements ni maatrame istundi, so hover varaku daagi unna menu item ki log `waiting for` daggare aagipoyi `locator resolved` ani cheppadu. Fix user mundu chese step: parent meeda hover, tarvatha item meeda action.',
      },
      keyIdeas: [
        {
          en: '`hover()` is for things that exist only while the pointer is there; `focus()` for things shown on focus',
          te: '`hover()` pointer unnappudu maatrame unde vaati kosam; `focus()` focus meeda chupinche vaati kosam',
        },
        {
          en: '`dragTo()` presses, moves and releases; two clicks do not',
          te: '`dragTo()` press chesi, kadilinchi, vadilesthundi; rendu clicks cheyyavu',
        },
        {
          en: 'A role query skips hidden elements, so the log shows `waiting for` and never `locator resolved`',
          te: 'Role query daagina elements ni vadilesthundi, so log lo `waiting for` untundi, `locator resolved` undadu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Run a board with a tooltip and a draggable card, see two tests stop for the reasons above, and fix each one.',
        te: 'Tooltip, drag cheyyagala card unna board run chesi, paina cheppina karanalaku rendu tests aagipovadam chusi, prathidaani fix cheyyi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `board.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `board.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/board.spec.ts', code: hoverTaskSpec },
          command: 'npx playwright test board.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Test D stops, because nothing has hovered the button. Test E stops, because two clicks do not drag. They look like this.',
            te: 'Test D aagipothundi, endukante button ni emi hover cheyyaledu. Test E aagipothundi, endukante rendu clicks drag cheyyavu. Avi ila untayi.',
          },
          code: { lang: 'text', code: tooltipNotShown },
        },
        {
          text: {
            en: 'Test E:',
            te: 'Test E:',
          },
          code: { lang: 'text', code: clickDoesNotDrag },
        },
        {
          text: {
            en: 'Fix D by adding the line that puts the pointer on the Help button before the assertion. Fix E by replacing its two clicks with one line that moves the card to the Done column. Run again, and then once with `--headed` to watch the drag.',
            te: 'D ni assertion mundu Help button meeda pointer pettey line add chesi fix chey. E ni daani rendu clicks ni card ni Done column loki teesukelle oka line tho replace chesi fix chey. Malli run cheyyi, tarvatha oka sari `--headed` tho drag chudadaniki.',
          },
          command: 'npx playwright test board.spec.ts --project=chromium --headed',
        },
      ],
      expect: {
        en: 'First run: `2 failed`, `3 passed`. D says `Error: element(s) not found`, and E says `Received string: ""`. After both fixes: `5 passed`, and with `--headed` you see the card jump into the Done column.',
        te: 'First run: `2 failed`, `3 passed`. D `Error: element(s) not found` antundi, E `Received string: ""` antundi. Rendu fixes tarvatha: `5 passed`, `--headed` tho card Done column loki dookadam chustav.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'Test D still stops after I added a line',
            te: 'Line add chesina tarvatha kuda test D aagipothundi',
          },
          fix: {
            en: 'The line has to come before the assertion and has to be on the **Help** button, not on the tooltip: the tooltip is hidden until the pointer is on the button. Use the same locator the test already uses for the button.',
            te: 'Line assertion mundu undali, **Help** button meeda undali, tooltip meeda kaadu: pointer button meeda unte tappa tooltip daagi untundi. Test button kosam vaadutunna locator ne vaadu.',
          },
        },
      ],
    },
  ],
});
