import { test, expect, type Page } from '@playwright/test';
import { readdirSync, readFileSync } from 'node:fs';

/** The tone rule: this word must never appear anywhere in the UI. */
async function expectNoWrong(page: Page) {
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\bwrong\b/i);
  expect(text).not.toMatch(/\btappu\b/i);
  expect(text).not.toMatch(/\d+\s*%/);
}

const next = (page: Page) => page.getByTestId('next');

test('home shows 12 modules; Module 1 is open and the rest are locked', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Hi Prathyusha' })).toBeVisible();
  const cards = page.getByTestId('module-card');
  await expect(cards).toHaveCount(12);
  await expect(cards.nth(0)).toHaveAttribute('data-state', 'open');
  for (let i = 1; i < 12; i++) await expect(cards.nth(i)).toHaveAttribute('data-state', 'locked');
  await expect(cards.nth(1)).toContainText('Opens after Module 1');
  await expectNoWrong(page);
});

test('lesson 1.1 runs the full 5-step loop with gating', async ({ page }, info) => {
  await page.goto('./#/l/m01-l01-why-playwright');

  // 1. Show
  await expect(page.getByText('Step 1 of 5')).toBeVisible();
  await expect(next(page)).toBeEnabled();
  await next(page).click();

  // 2. Predict: reveal hidden until she commits; Next locked
  await expect(page.getByText('Step 2 of 5')).toBeVisible();
  await expect(page.getByTestId('predict-reveal')).toHaveCount(0);
  await expect(next(page)).toBeDisabled();
  await page.getByRole('button', { name: 'Lock in my guess' }).click();
  await expect(page.getByText('Any guess counts')).toBeVisible();
  await page.getByLabel('Your prediction').fill('It opens the site and clicks Docs, then checks the URL.');
  await page.getByRole('button', { name: 'Lock in my guess' }).click();
  await expect(page.getByTestId('predict-reveal')).toBeVisible();
  await expect(page.getByTestId('predict-reveal')).toContainText('It opens the site and clicks Docs');
  await expect(next(page)).toBeEnabled();
  await next(page).click();

  // 3. Do (choose): a near-miss gets "Almost", the hint ladder climbs to the answer
  await expect(page.getByText('Step 3 of 5')).toBeVisible();
  await expect(next(page)).toBeDisabled();
  await page.getByRole('radio', { name: /A: setting up the driver/ }).click();
  await expect(page.getByRole('status')).toContainText('Almost — look at this part again');
  await expectNoWrong(page);
  await page.getByRole('button', { name: 'Need a hint?' }).click();
  await page.getByRole('button', { name: 'A bigger hint' }).click();
  await page.getByRole('button', { name: 'Show me the answer' }).click();
  await expect(page.getByTestId('hint-answer')).toContainText('C: clicking the Docs link');
  await page.getByRole('radio', { name: /C: clicking the Docs link/ }).click();
  await expect(next(page)).toBeEnabled();
  await next(page).click();

  // 4. Say it back: model answer only after she submits
  await expect(page.getByText('Step 4 of 5')).toBeVisible();
  await expect(page.getByTestId('model-answer')).toHaveCount(0);
  await expect(next(page)).toBeDisabled();
  await page.getByTestId('say-editor').fill('Playwright downloads its own browsers so nothing has to match.');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByTestId('model-answer')).toBeVisible();
  await expect(next(page)).toBeEnabled();
  await next(page).click();

  // 5. Real task: commands have copy buttons; finish with coming-back (phone: "Save for laptop")
  await expect(page.getByText('Step 5 of 5')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy' }).first()).toBeVisible();
  const comingBack = info.project.name === 'iphone' ? 'Save for laptop' : 'Coming back to this';
  if (info.project.name === 'iphone') await expect(page.getByText('This one is for your laptop')).toBeVisible();
  await page.getByRole('button', { name: comingBack }).click();
  await expect(page.getByTestId('finished')).toContainText('Coming back is normal');
  await expectNoWrong(page);

  // Progress shows on the module screen, and survives a reload
  await page.getByTestId('finished').getByRole('button', { name: 'Lessons' }).click();
  await expect(page.getByTestId('lesson-item').first()).toContainText('Coming back to this');
  await page.reload();
  await expect(page.getByTestId('lesson-item').first()).toContainText('Coming back to this');

  // Coming back to it is framed as normal, and her old answer is there
  await page.getByTestId('lesson-item').first().click();
  await expect(page.getByText('Back for another pass')).toBeVisible();
  await next(page).click();
  const predictStep = page.getByRole('region', { name: 'Predict' });
  await predictStep.getByText('Last time you wrote').click();
  await expect(predictStep.getByText('It opens the site and clicks Docs, then checks the URL.')).toBeVisible();
});

test('language toggle switches to Tenglish and persists across reloads', async ({ page }) => {
  await page.goto('./#/l/m01-l01-why-playwright');
  await expect(page.getByText('Step 1 of 5')).toBeVisible();
  await page.getByRole('radio', { name: 'Tenglish' }).click();
  await expect(page.getByText('Step 1 / 5')).toBeVisible();
  await expect(page.getByText(/Selenium lo first browser driver download cheyyali/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Tenglish' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText(/Selenium lo first browser driver download cheyyali/)).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'te-Latn');
  await page.getByRole('radio', { name: 'EN', exact: true }).click();
  await expect(page.getByText('Step 1 of 5')).toBeVisible();
});

test('lesson 1.4 Do: composing flags gets specific near-miss pointers', async ({ page }) => {
  await page.goto('./#/l/m01-l04-running-tests');
  await next(page).click();
  await page.getByLabel('Your prediction').fill('2 tests, maybe 6?');
  await page.getByRole('button', { name: 'Lock in my guess' }).click();
  await next(page).click();

  const editor = page.getByTestId('do-editor');
  const check = page.getByRole('button', { name: 'Check' });

  await editor.fill('npx playwright test --project=firefox');
  await check.click();
  await expect(page.getByRole('status')).toContainText('runs are headless by default');

  await editor.fill('npx playwright test --project=chromium --headed');
  await check.click();
  await expect(page.getByRole('status')).toContainText('which browser did the task ask for');

  // iOS turns "--" into an em dash; that must still pass
  await editor.fill('npx playwright test —project=firefox —headed');
  await check.click();
  await expect(page.getByRole('status')).toContainText('You combined two flags');
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);
});

/** Marks every Module 1 lesson as done in IndexedDB, the way finishing them would. */
async function finishModule1(page: Page, extraIds: string[] = []) {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Hi Prathyusha' })).toBeVisible();
  await page.evaluate(
    (ids) =>
      new Promise<void>((resolve, reject) => {
        const open = indexedDB.open('playusha', 1);
        open.onerror = () => reject(open.error);
        open.onsuccess = () => {
          const tx = open.result.transaction('progress', 'readwrite');
          for (const lessonId of ids)
            tx.objectStore('progress').put({ lessonId, status: 'got-it', updatedAt: Date.now(), passes: 1 });
          tx.oncomplete = () => {
            open.result.close();
            resolve();
          };
          tx.onerror = () => reject(tx.error);
        };
      }),
    [
      'm01-l01-why-playwright',
      'm01-l02-create-project',
      'm01-l03-anatomy',
      'm01-l04-running-tests',
      'm01-l05-first-test',
      ...extraIds,
    ],
  );
  await page.reload();
}

test('Module 2 opens after Module 1, and its Do steps diagnose real errors', async ({ page }) => {
  await finishModule1(page);
  const cards = page.getByTestId('module-card');
  await expect(cards.nth(1)).toHaveAttribute('data-state', 'open');
  await expect(cards.nth(1)).toContainText('Reading errors');
  await expect(cards.nth(2)).toHaveAttribute('data-state', 'locked');

  // 2.2: the Show step carries the real call log; the Do step is a role diagnosis
  await page.goto('./#/l/m02-l02-not-found');
  await expect(page.getByText("- waiting for getByRole('link', { name: 'Get startd' })")).toBeVisible();
  await next(page).click();
  await page.getByLabel('Your prediction').fill('Line 6, because the locator only searches when it is used.');
  await page.getByRole('button', { name: 'Lock in my guess' }).click();
  await next(page).click();

  const editor = page.getByTestId('do-editor');
  const check = page.getByRole('button', { name: 'Check' });
  await editor.fill("await page.getByRole('button', { name: 'Get started' }).click();");
  await check.click();
  await expect(page.getByRole('status')).toContainText('that still asks for a button');
  await editor.fill("await page.getByRole('link', { name: 'Get started' }).click();");
  await check.click();
  await expect(page.getByRole('status')).toContainText('the difference was the role');
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);

  // 2.5: force: true is a near-miss that explains itself; closing the dialog is the fix
  await page.goto('./#/l/m02-l05-covered');
  await next(page).click();
  await page.getByLabel('Your prediction').fill('The click passes but the heading check goes red.');
  await page.getByRole('button', { name: 'Lock in my guess' }).click();
  await next(page).click();
  await expect(page.getByText('<div role="dialog" class="newsletter">…</div> intercepts pointer events').first()).toBeVisible();
  await page.getByRole('radio', { name: /force: true/ }).click();
  await expect(page.getByRole('status')).toContainText('Almost — look at what is in the way');
  await page.getByRole('radio', { name: /No thanks/ }).click();
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);
});

/** Walks a lesson from Show to its Do step, writing a prediction on the way. */
async function toDoStep(page: Page, lessonId: string) {
  await page.goto(`./#/l/${lessonId}`);
  await next(page).click();
  await page.getByLabel('Your prediction').fill('My guess, before I read the answer.');
  await page.getByRole('button', { name: 'Lock in my guess' }).click();
  await next(page).click();
  await expect(page.getByText('Step 3 of 5')).toBeVisible();
}

async function tryLocator(page: Page, src: string) {
  const input = page.getByTestId('gym-input');
  await input.fill(src);
  await input.press('Enter');
}

const MODULE_2 = ['m02-l01-anatomy', 'm02-l02-not-found', 'm02-l03-strict-mode', 'm02-l04-timeouts', 'm02-l05-covered'];

test('Module 3 opens after Module 2, and its locate steps run the locator gym inside a lesson', async ({ page }) => {
  await finishModule1(page, MODULE_2);
  const card = page.getByTestId('module-card').nth(2);
  await expect(card).toHaveAttribute('data-state', 'open');
  await expect(card).toContainText('Locators');
  await expect(page.getByTestId('module-card').nth(3)).toHaveAttribute('data-state', 'locked');

  // 3.2: the same word on a chip and in two plain-text statuses
  await toDoStep(page, 'm03-l02-role-and-name');
  await tryLocator(page, "page.getByText('Pending')");
  await expect(page.getByTestId('gym-strict')).toContainText('resolved to 3 elements');
  await expect(next(page)).toBeDisabled();
  await tryLocator(page, "page.getByRole('button', { name: 'Pending' })");
  await expect(page.getByTestId('gym-verdict')).toContainText('That is the filter chip and nothing else');
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);

  // 3.3: #1044 is the text of a table cell; the checkbox is reached by its aria-label
  await toDoStep(page, 'm03-l03-label-text-testid');
  await tryLocator(page, "page.getByText('#1044')");
  await expect(page.getByTestId('gym-verdict')).toContainText('not the one');
  await tryLocator(page, "page.getByLabel('Select order #1044')");
  await expect(page.getByTestId('gym-verdict')).toContainText('That is the tick box for #1044');
  await expect(next(page)).toBeEnabled();

  // 3.4: pick by what the card contains
  await toDoStep(page, 'm03-l04-strict-and-filter');
  await tryLocator(page, "page.getByTestId('product-card').filter({ hasText: '1,799' }).getByRole('button', { name: 'Add to cart' })");
  await expect(page.getByTestId('gym-verdict')).toContainText('Exactly one button, on the card with that price');
  await expect(next(page)).toBeEnabled();

  // 3.5: the row, then the checkbox inside it
  await toDoStep(page, 'm03-l05-chaining-scoping');
  await tryLocator(page, "page.getByRole('checkbox')");
  await expect(page.getByTestId('gym-strict')).toBeVisible();
  await tryLocator(page, "page.getByRole('row', { name: 'Sana Shaikh' }).getByRole('checkbox')");
  await expect(page.getByTestId('gym-verdict')).toContainText('That is the one checkbox');
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);
});

test('Module 3: the write and choose Do steps, and the real error in 3.1', async ({ page }) => {
  await finishModule1(page, MODULE_2);
  // 3.1: the real terminal output is the context; a handle gets a pointer, a locator passes
  await toDoStep(page, 'm03-l01-recipe-not-result');
  await expect(page.getByRole('figure', { name: 'terminal: profile.spec.ts' })).toContainText(
    'elementHandle.click: Element is not attached to the DOM',
  );
  const editor = page.getByTestId('do-editor');
  const check = page.getByRole('button', { name: 'Check' });
  await editor.fill("const saveBtn = await page.$('.btn-save');");
  await check.click();
  await expect(page.getByRole('status')).toContainText('`page.$` is the part to look at again'.replace(/`/g, ''));
  await editor.fill("const saveBtn = page.getByRole('button', { name: 'Save changes' });");
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 3.6: a class-and-layout locator gets an "Almost"; role and name is the one that survives
  await toDoStep(page, 'm03-l06-css-xpath-last-resort');
  await page.getByRole('radio', { name: /div\.col-md-4/ }).click();
  await expect(page.getByRole('status')).toContainText('Almost');
  await page.getByRole('radio', { name: /getByTestId/ }).click();
  await expect(page.getByRole('status')).toContainText('no `data-testid` on the link today'.replace(/`/g, ''));
  await page.getByRole('radio', { name: /getByRole\('link'/ }).click();
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);
});

const MODULE_3 = [
  'm03-l01-recipe-not-result',
  'm03-l02-role-and-name',
  'm03-l03-label-text-testid',
  'm03-l04-strict-and-filter',
  'm03-l05-chaining-scoping',
  'm03-l06-css-xpath-last-resort',
];

test('Module 4 opens after Module 3, and its Do steps read real output', async ({ page }) => {
  await finishModule1(page, [...MODULE_2, ...MODULE_3]);
  const card = page.getByTestId('module-card').nth(3);
  await expect(card).toHaveAttribute('data-state', 'open');
  await expect(card).toContainText('Async and auto-waiting');
  await expect(page.getByTestId('module-card').nth(4)).toHaveAttribute('data-state', 'locked');

  const editor = page.getByTestId('do-editor');
  const check = page.getByRole('button', { name: 'Check' });

  // 4.1: the terminal shows a Promise where a title should be; await goes on the call, not the print
  await toDoStep(page, 'm04-l01-why-async-exists');
  await expect(page.getByRole('figure', { name: 'terminal: title.spec.ts' })).toContainText('Promise { <pending> }');
  await editor.fill("const title = page.title();\nawait console.log('Title is', title);");
  await check.click();
  await expect(page.getByRole('status')).toContainText('goes on the thing that returns the placeholder');
  await editor.fill("const title = await page.title();\nconsole.log('Title is', title);");
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 4.2: listening has to start before the click
  await toDoStep(page, 'm04-l02-what-await-does');
  await expect(page.getByRole('figure', { name: 'terminal: terms.spec.ts' })).toContainText('waiting for event "popup"');
  await editor.fill(
    "const popup = await page.waitForEvent('popup');\nawait page.getByRole('link', { name: 'Terms' }).click();\nawait expect(popup).toHaveURL(/terms/);",
  );
  await check.click();
  await expect(page.getByRole('status')).toContainText('wait forever');
  await editor.fill(
    "const popupPromise = page.waitForEvent('popup');\nawait page.getByRole('link', { name: 'Terms' }).click();\nconst popup = await popupPromise;\nawait expect(popup).toHaveURL(/terms/);",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 4.3: the error blames the expect; the cause is the goto above it, and the last line is next
  await toDoStep(page, 'm04-l03-missing-awaits');
  await expect(page.getByRole('figure', { name: 'terminal: dashboard.spec.ts (CI)' })).toContainText('expect(locator).toBeVisible() failed');
  const dashboard = (goto: string, click: string) =>
    [
      goto,
      "const heading = page.getByRole('heading', { name: 'Dashboard' });",
      'await expect(heading).toBeVisible();',
      "const refresh = page.getByRole('button', { name: 'Refresh' });",
      click,
    ].join('\n');
  await editor.fill(dashboard("await page.goto('http://example.test/app');", 'refresh.click();'));
  await check.click();
  await expect(page.getByRole('status')).toContainText('nothing comes after it');
  await editor.fill(dashboard("await page.goto('http://example.test/app');", 'await refresh.click();'));
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 4.4: the log names the check that never passes
  await toDoStep(page, 'm04-l04-auto-waiting');
  await expect(page.getByRole('figure', { name: 'terminal: moving.spec.ts' })).toContainText('element is not stable');
  await page.getByRole('radio', { name: /The button is disabled/ }).click();
  await expect(page.getByRole('status')).toContainText('element is not enabled');
  await page.getByRole('radio', { name: /keeps moving/ }).click();
  await expect(next(page)).toBeEnabled();

  // 4.5: a one-time count is replaced by the retrying assertion, with its await
  await toDoStep(page, 'm04-l05-snapshot-reads');
  await expect(page.getByRole('figure', { name: 'terminal: rows.spec.ts' })).toContainText('Received: 1');
  const head = "await page.getByRole('button', { name: 'Search' }).click();\nconst rows = page.getByRole('row');\n";
  await editor.fill(head + 'expect(rows).toHaveCount(4);');
  await check.click();
  await expect(page.getByRole('status')).toContainText('missing something from Lesson 3');
  await editor.fill(head + 'await expect(rows).toHaveCount(4);');
  await check.click();
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);
});

const MODULE_4 = [
  'm04-l01-why-async-exists',
  'm04-l02-what-await-does',
  'm04-l03-missing-awaits',
  'm04-l04-auto-waiting',
  'm04-l05-snapshot-reads',
];

test('Module 5 opens after Module 4, and its Do steps read real output', async ({ page }) => {
  await finishModule1(page, [...MODULE_2, ...MODULE_3, ...MODULE_4]);
  const card = page.getByTestId('module-card').nth(4);
  await expect(card).toHaveAttribute('data-state', 'open');
  await expect(card).toContainText('Assertions');
  await expect(page.getByTestId('module-card').nth(5)).toHaveAttribute('data-state', 'locked');

  const editor = page.getByTestId('do-editor');
  const check = page.getByRole('button', { name: 'Check' });
  const status = page.getByRole('status');

  // 5.1: the output shows the app ignoring the code while the test is green
  await toDoStep(page, 'm05-l01-a-test-can-fail');
  await expect(page.getByRole('figure', { name: 'terminal: checkout.spec.ts' })).toContainText('Total: $50.00');
  const checkout = (last: string) =>
    "await page.getByLabel('Discount code').fill('SAVE5');\nawait page.getByRole('button', { name: 'Apply' }).click();\n" + last;
  await editor.fill(checkout("await expect(page.getByTestId('total')).toBeVisible();"));
  await check.click();
  await expect(status).toContainText('would still pass if the discount code did nothing');
  await editor.fill(checkout("await expect(page.getByTestId('total')).toHaveText('Total: $45.00');"));
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 5.2: the Received line shows two classes, and one of them is the one asked for
  await toDoStep(page, 'm05-l02-choosing-the-right-one');
  await expect(page.getByRole('figure', { name: 'terminal: classes.spec.ts' })).toContainText('Received: "completed editing"');
  await page.getByRole('radio', { name: /Loosen it to a pattern/ }).click();
  await expect(status).toContainText('a pattern matches pieces of the whole attribute');
  await page.getByRole('radio', { name: /toContainClass/ }).click();
  await expect(next(page)).toBeEnabled();

  // 5.3: the loop checked nothing, and the array has to follow the page's order
  await toDoStep(page, 'm05-l03-assertions-on-lists');
  await expect(page.getByRole('figure', { name: 'terminal: team.spec.ts' })).toContainText('checking 0 members');
  await editor.fill("await expect(page.getByRole('listitem')).toHaveText(['Anu', 'Ravi', 'Meena']);");
  await check.click();
  await expect(status).toContainText('look at the order in the array');
  await editor.fill("await expect(page.getByRole('listitem')).toHaveText(['Anu', 'Meena', 'Ravi']);");
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 5.4: nothing on the page is called spinner, so the absence check could only pass
  await toDoStep(page, 'm05-l04-negation');
  await expect(page.getByRole('figure', { name: 'terminal: save.spec.ts' })).toContainText('Saving...');
  await editor.fill(
    "await page.getByRole('button', { name: 'Save' }).click();\nawait expect(page.getByTestId('spinner')).toHaveCount(0);",
  );
  await check.click();
  await expect(status).toContainText('Is anything on it called spinner');
  await editor.fill(
    "await page.getByRole('button', { name: 'Save' }).click();\nawait expect(page.getByRole('status')).toHaveText('Saved');",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 5.5: three messages, and only the first explains anything
  await toDoStep(page, 'm05-l05-soft-assertions');
  await expect(page.getByRole('figure', { name: 'terminal: login.spec.ts' })).toContainText('"soft toBeVisible"');
  await editor.fill(
    "await page.getByLabel('Password').fill('guess');\nawait page.getByRole('button', { name: 'Sign in' }).click();\n" +
      "await expect(page.getByRole('heading', { name: 'Welcome, Anu' })).toBeVisible();\n" +
      "await expect(page.getByTestId('balance')).toHaveText('$120.00');\nawait expect(page.getByTestId('plan')).toHaveText('Pro');",
  );
  await check.click();
  await expect(status).toContainText('those two stay soft');
  await editor.fill(
    "await page.getByLabel('Password').fill('guess');\nawait page.getByRole('button', { name: 'Sign in' }).click();\n" +
      "await expect(page.getByRole('heading', { name: 'Welcome, Anu' })).toBeVisible();\n" +
      "await expect.soft(page.getByTestId('balance')).toHaveText('$120.00');\nawait expect.soft(page.getByTestId('plan')).toHaveText('Pro');",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 5.6: the retried block holds the click; each look is short and the whole thing has a limit
  await toDoStep(page, 'm05-l06-beyond-the-dom');
  await expect(page.getByRole('figure', { name: 'terminal: refresh.spec.ts' })).toContainText('Received: "Pending"');
  await editor.fill(
    "await expect(async () => {\nawait page.getByRole('button', { name: 'Refresh' }).click();\nawait expect(page.getByTestId('status')).toHaveText('Done');\n}).toPass({ timeout: 10_000 });",
  );
  await check.click();
  await expect(status).toContainText('waits its own 5 seconds on every try');
  await editor.fill(
    "await expect(async () => {\nawait page.getByRole('button', { name: 'Refresh' }).click();\nawait expect(page.getByTestId('status')).toHaveText('Done', { timeout: 500 });\n}).toPass({ timeout: 10_000 });",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);
});

const MODULE_5 = [
  'm05-l01-a-test-can-fail',
  'm05-l02-choosing-the-right-one',
  'm05-l03-assertions-on-lists',
  'm05-l04-negation',
  'm05-l05-soft-assertions',
  'm05-l06-beyond-the-dom',
];

const MODULE_6 = [
  'm06-l01-click-and-variants',
  'm06-l02-fill-and-press-sequentially',
  'm06-l03-check-and-uncheck',
  'm06-l04-native-select',
  'm06-l05-custom-dropdowns',
  'm06-l06-keyboard',
  'm06-l07-hover-focus-drag',
  'm06-l08-file-upload',
];

const MODULE_7 = [
  'm07-l01-which-tool',
  'm07-l02-reading-a-trace',
  'm07-l03-ui-mode',
  'm07-l04-codegen',
  'm07-l05-inspector-and-pause',
  'm07-l06-debugging-order',
];

test('Module 6 opens after Module 5, and its Do steps read real output', async ({ page }) => {
  await finishModule1(page, [...MODULE_2, ...MODULE_3, ...MODULE_4, ...MODULE_5]);
  const card = page.getByTestId('module-card').nth(5);
  await expect(card).toHaveAttribute('data-state', 'open');
  await expect(card).toContainText('Actions and forms');
  await expect(page.getByTestId('module-card').nth(6)).toHaveAttribute('data-state', 'locked');

  const editor = page.getByTestId('do-editor');
  const check = page.getByRole('button', { name: 'Check' });
  const status = page.getByRole('status');

  // 6.1 (write): the menu item is never found, so the click must be a different one
  await toDoStep(page, 'm06-l01-click-and-variants');
  await expect(page.getByRole('figure', { name: 'terminal: notes.spec.ts' })).toContainText(
    "waiting for getByRole('menuitem', { name: 'Delete' })",
  );
  await editor.fill("await page.getByText('Groceries').dblclick();\nawait page.getByRole('menuitem', { name: 'Delete' }).click();");
  await check.click();
  await expect(status).toContainText('same button pressed twice');
  await editor.fill(
    "await page.getByText('Groceries').click({ button: 'right' });\nawait page.getByRole('menuitem', { name: 'Delete' }).click();",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 6.2 (choose): the digits come back unformatted, because fill() sends no key events
  await toDoStep(page, 'm06-l02-fill-and-press-sequentially');
  await expect(page.getByRole('figure', { name: 'terminal: phone.spec.ts' })).toContainText('Received: "9876543210"');
  await page.getByRole('radio', { name: /Fill the formatted text/ }).click();
  await expect(status).toContainText('formatter never ran');
  await page.getByRole('radio', { name: /Press the digits as keys/ }).click();
  await expect(next(page)).toBeEnabled();

  // 6.3 (fix): Text me was saved as on, so a click turned it off
  await toDoStep(page, 'm06-l03-check-and-uncheck');
  await expect(page.getByRole('figure', { name: 'terminal: prefs.spec.ts' })).toContainText("getByLabel('Text me')");
  await editor.fill("await page.getByLabel('Email me').check();\nawait page.getByLabel('Text me').click();");
  await check.click();
  await expect(status).toContainText('do to a box that was already on');
  await editor.fill("await page.getByLabel('Email me').check();\nawait page.getByLabel('Text me').check();");
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 6.4 (write): the string is the start of two labels and the whole of none
  await toDoStep(page, 'm06-l04-native-select');
  await expect(page.getByRole('figure', { name: 'plan.spec.ts: the page, and the run' })).toContainText('value="pro-y"');
  await editor.fill("await page.getByLabel('Plan').selectOption('Pro');");
  await check.click();
  await expect(status).toContainText('start of two labels');
  await editor.fill("await page.getByLabel('Plan').selectOption('Pro (annual)');");
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 6.5 (fix): three matches for the same word, and the option role picks one
  await toDoStep(page, 'm06-l05-custom-dropdowns');
  await expect(page.getByRole('figure', { name: 'terminal: dropdown-task.spec.ts' })).toContainText(
    "strict mode violation: getByText('Shipped') resolved to 3 elements",
  );
  await editor.fill(
    "await page.getByRole('button', { name: 'Status' }).click();\nawait page.getByText('Shipped', { exact: true }).click();",
  );
  await check.click();
  await expect(status).toContainText('does not narrow it here');
  await editor.fill(
    "await page.getByRole('button', { name: 'Status' }).click();\nawait page.getByRole('option', { name: 'Shipped' }).click();",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 6.6 (choose): the value never moved and no key error was raised
  await toDoStep(page, 'm06-l06-keyboard');
  await expect(page.getByRole('figure', { name: 'terminal: quantity.spec.ts' })).toContainText('Received: "1"');
  await page.getByRole('radio', { name: /Wait one second/ }).click();
  await expect(status).toContainText('Waiting does not move focus');
  await page.getByRole('radio', { name: /Press on the field/ }).click();
  await expect(next(page)).toBeEnabled();

  // 6.7 (write): the link is never found, because the menu is closed
  await toDoStep(page, 'm06-l07-hover-focus-drag');
  await expect(page.getByRole('figure', { name: 'terminal: menu.spec.ts' })).toContainText(
    "waiting for getByRole('link', { name: 'Laptops' })",
  );
  await editor.fill("await page.getByRole('link', { name: 'Laptops' }).click();");
  await check.click();
  await expect(status).toContainText('the line the output stopped on');
  await editor.fill("await page.getByRole('link', { name: 'Products' }).hover();\nawait page.getByRole('link', { name: 'Laptops' }).click();");
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 6.8 (fix): the promise is awaited before the click that settles it
  await toDoStep(page, 'm06-l08-file-upload');
  await expect(page.getByRole('figure', { name: 'terminal: avatar.spec.ts' })).toContainText('waiting for event "filechooser"');
  await editor.fill(
    "await page.getByRole('button', { name: 'Change photo' }).click();\nconst chooser = await page.waitForEvent('filechooser');\nawait chooser.setFiles({ name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a real picture') });",
  );
  await check.click();
  await expect(status).toContainText('comes too late to hear the event');
  await editor.fill(
    "const chooserPromise = page.waitForEvent('filechooser');\nawait page.getByRole('button', { name: 'Change photo' }).click();\nconst chooser = await chooserPromise;\nawait chooser.setFiles({ name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a real picture') });",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);
});

test('Module 7 opens after Module 6, and its Do steps read real traces, output and Codegen', async ({ page }) => {
  await finishModule1(page, [...MODULE_2, ...MODULE_3, ...MODULE_4, ...MODULE_5, ...MODULE_6]);
  const card = page.getByTestId('module-card').nth(6);
  await expect(card).toHaveAttribute('data-state', 'open');
  await expect(card).toContainText('Debugging and the tools');
  await expect(page.getByTestId('module-card').nth(7)).toHaveAttribute('data-state', 'locked');

  const editor = page.getByTestId('do-editor');
  const check = page.getByRole('button', { name: 'Check' });
  const status = page.getByRole('status');

  // 7.1 (write): retries is 0 locally, so on-first-retry never switched on
  await toDoStep(page, 'm07-l01-which-tool');
  await expect(page.getByRole('figure', { name: 'terminal: cart.spec.ts' })).toContainText('cart-cart-total-chromium');
  await editor.fill('npx playwright test cart.spec.ts --project=chromium --trace=on-first-retry');
  await check.click();
  await expect(status).toContainText('records only on a retry');
  await editor.fill('npx playwright test cart.spec.ts --project=chromium --retries=1');
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 7.2 (choose): the click waits on a disabled button, and the request list says why
  await toDoStep(page, 'm07-l02-reading-a-trace');
  await expect(page.getByRole('figure', { name: 'terminal: checkout trace' })).toContainText('address-check');
  await page.getByRole('radio', { name: /Give the click more time/ }).click();
  await expect(status).toContainText('element is not enabled');
  await page.getByRole('radio', { name: /address check returned 500/ }).click();
  await expect(next(page)).toBeEnabled();

  // 7.3 (choose): Java has no UI Mode, and the stop is on CI
  await toDoStep(page, 'm07-l03-ui-mode');
  await page.getByRole('radio', { name: /run npx playwright test --ui in the Java project/ }).click();
  await expect(status).toContainText('starts the TypeScript test runner');
  await page.getByRole('radio', { name: /Record a trace on the CI run/ }).click();
  await expect(next(page)).toBeEnabled();

  // 7.4 (write): a recording with no check and a click before every fill
  await toDoStep(page, 'm07-l04-codegen');
  await expect(page.getByRole('figure', { name: 'what Codegen wrote' })).toContainText("test('test', async ({ page }) => {");
  await editor.fill(
    "test('test', async ({ page }) => {\n  await page.goto('http://localhost:4320/');\n  await page.getByRole('textbox', { name: 'Full name' }).click();\n  await page.getByRole('textbox', { name: 'Full name' }).fill('Priya Rao');\n});",
  );
  await check.click();
  await expect(status).toContainText('focuses the field by itself');
  await editor.fill(
    "test('a visitor can join the club', async ({ page }) => {\n  await page.goto('http://localhost:4320/');\n  await page.getByLabel('Full name').fill('Priya Rao');\n  await page.getByLabel('Email').fill('priya@example.com');\n  await page.getByLabel('I agree to the terms').check();\n  await page.getByRole('button', { name: 'Join now' }).click();\n  await expect(page.getByRole('status')).toHaveText('Welcome, Priya Rao');\n});",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 7.5 (fix): a pause on the first line, unguarded
  await toDoStep(page, 'm07-l05-inspector-and-pause');
  await expect(page.getByRole('figure', { name: 'terminal: discount.spec.ts' })).toContainText('element is not enabled');
  await editor.fill(
    "await page.setContent(basketPage);\nawait page.pause();\nawait page.getByRole('button', { name: 'Apply code' }).click();\nawait expect(page.getByRole('status')).toHaveText('Total: 36');",
  );
  await check.click();
  await expect(status).toContainText('runs every time, for everyone');
  await editor.fill(
    "await page.setContent(basketPage);\nif (process.env.DEBUG_BASKET) await page.pause();\nawait page.getByRole('button', { name: 'Apply code' }).click();\nawait expect(page.getByRole('status')).toHaveText('Total: 36');",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 7.6 (write): the test clock is not the click's clock
  await toDoStep(page, 'm07-l06-debugging-order');
  await expect(page.getByRole('figure', { name: 'playwright.config.ts' })).toContainText('timeout: 30_000');
  await editor.fill('timeout: 5000,');
  await check.click();
  await expect(status).toContainText('clock for the whole test');
  await editor.fill('actionTimeout: 5000,');
  await check.click();
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);
});

test('Module 8 is on the home screen, waiting behind Module 7', async ({ page }) => {
  await page.goto('./');
  const card = page.getByTestId('module-card').nth(7);
  await expect(card).toContainText('Real-world situations');
  await expect(card).toHaveAttribute('data-state', 'locked');
  await expect(card).toContainText('Opens after Module 7');
});

test('Module 8: its lessons open after Module 7, and its Do steps read real output', async ({ page }) => {
  await finishModule1(page, [...MODULE_2, ...MODULE_3, ...MODULE_4, ...MODULE_5, ...MODULE_6, ...MODULE_7]);
  await expect(page.getByTestId('module-card').nth(7)).toHaveAttribute('data-state', 'open');
  const editor = page.getByTestId('do-editor');
  const check = page.getByRole('button', { name: 'Check' });
  const status = page.getByRole('status');

  // 8.1 (write): the call log stops after one frame, so the click needs a second frame step
  await toDoStep(page, 'm08-l01-iframes-frame-locator');
  await expect(page.getByRole('figure', { name: 'terminal: card.spec.ts' })).toContainText(
    "locator('iframe[title=\"Card payment\"]').contentFrame().getByRole('button', { name: 'Approve' })",
  );
  await editor.fill("await page.frameLocator('iframe[title=\"Card payment\"]').getByRole('button', { name: 'Approve' }).click();");
  await check.click();
  await expect(status).toContainText('One frame step reaches the first iframe');
  await editor.fill(
    "await page.frameLocator('iframe[title=\"Card payment\"]').frameLocator('iframe[title=\"Bank check\"]').getByRole('button', { name: 'Approve' }).click();",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 8.2 (choose): the tab opens and the listening is right; the check asks the first tab
  await toDoStep(page, 'm08-l02-new-tabs-listen-act-await');
  await expect(page.getByRole('figure', { name: 'terminal: policy.spec.ts' })).toContainText('Error: element(s) not found');
  await page.getByRole('radio', { name: /bringToFront/ }).click();
  await expect(status).toContainText('changes which tab is on screen');
  await page.getByRole('radio', { name: /Ask the new tab/ }).click();
  await expect(next(page)).toBeEnabled();

  // 8.3 (fix): the click waits at "performing click action" because the dialog is never answered
  await toDoStep(page, 'm08-l03-native-dialogs');
  await expect(page.getByRole('figure', { name: 'terminal: save.spec.ts' })).toContainText('- performing click action');
  await editor.fill(
    "page.once('dialog', async (dialog) => {\n  expect(dialog.message()).toBe('Saved');\n});\nawait page.getByRole('button', { name: 'Save' }).click();",
  );
  await check.click();
  await expect(status).toContainText('only reads the message leaves the box open');
  await editor.fill(
    "page.once('dialog', async (dialog) => {\n  await dialog.accept();\n});\nawait page.getByRole('button', { name: 'Save' }).click();",
  );
  await check.click();
  await expect(status).toContainText('nothing checks what the box said');
  await editor.fill(
    "let message = '';\npage.once('dialog', async (dialog) => {\n  message = dialog.message();\n  await dialog.accept();\n});\nawait page.getByRole('button', { name: 'Save' }).click();\nexpect(message).toBe('Saved');",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 8.4 (write): the name passes, so the file has to be read, with path() awaited
  await toDoStep(page, 'm08-l04-downloads');
  await expect(page.getByRole('figure', { name: 'tests/export.spec.ts' })).toContainText('// your lines go here');
  await editor.fill("const text = readFileSync(download.path(), 'utf8');\nexpect(text).toContain('Ravi,3100');");
  await check.click();
  await expect(status).toContainText('asynchronous');
  await editor.fill("const text = readFileSync(await download.path(), 'utf8');\nexpect(text).toContain('Ravi,3100');");
  await check.click();
  await expect(next(page)).toBeEnabled();

  // 8.5 (fix): the handler ran, and the banner is still there
  await toDoStep(page, 'm08-l05-locator-handlers');
  await expect(page.getByRole('figure', { name: 'terminal: consent.spec.ts' })).toContainText(
    "locator handler has finished, waiting for getByRole('dialog', { name: 'Cookies' }) to be hidden",
  );
  await editor.fill(
    "await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async () => {\n  await page.getByRole('button', { name: 'Save and close' }).click();\n});",
  );
  await check.click();
  await expect(status).toContainText('not on screen until');
  await editor.fill(
    "await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async () => {\n  await page.getByRole('button', { name: 'Manage choices' }).click();\n  await page.getByRole('button', { name: 'Save and close' }).click();\n});",
  );
  await check.click();
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);
});

test('works offline once loaded (service worker), including the lazy lesson and gym chunks', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'service worker check runs once, in Chromium');
  // Every script the PAGE asks for while she is online. Lesson and gym chunks
  // must not be among them: offline has to get them from the precache.
  const fetchedOnline: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('.js')) fetchedOnline.push(r.url());
  });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Hi Prathyusha' })).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // Let the precache finish
  await expect
    .poll(async () => page.evaluate(async () => (await caches.keys()).length), { timeout: 15_000 })
    .toBeGreaterThan(0);
  // ...and hold until it holds the lazy chunks too, not just the shell.
  await expect
    .poll(
      async () =>
        page.evaluate(async () => {
          const urls: string[] = [];
          for (const name of await caches.keys()) for (const r of await (await caches.open(name)).keys()) urls.push(r.url);
          return ['LocateTask-', 'LessonPlayer-', 'PracticeScreen-', 'l5-your-first-test-', 'l5-snapshot-reads-'].every((n) =>
            urls.some((u) => u.includes(`/${n}`) && u.endsWith('.js')),
          );
        }),
      { timeout: 15_000 },
    )
    .toBe(true);
  expect(fetchedOnline.filter((u) => /LocateTask|LessonPlayer|PracticeScreen|\/l\d-/.test(u))).toEqual([]);

  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Hi Prathyusha' })).toBeVisible();
  // A lesson: LessonPlayer plus that lesson's own chunk, neither ever fetched online
  await page.goto('./#/l/m01-l05-first-test');
  await expect(page.getByRole('heading', { name: 'Your first test, written by you' })).toBeVisible();
  await expect(page.getByTestId('next')).toBeVisible();
  // The locator gym: PracticeScreen plus the engine, mock pages and styles
  await page.goto('./#/practice/add-headphones');
  await expect(page.getByTestId('gym-input')).toBeVisible();
  await page.getByTestId('gym-input').fill("page.getByRole('button', { name: 'Add to cart' }).first()");
  await page.getByTestId('gym-input').press('Enter');
  await expect(page.getByTestId('gym-verdict')).toBeVisible();
  expect(errors).toEqual([]);
});

/* ---------- Module 12: a Do step whose answer is prose, not code ---------- */

/** Every lesson id of Modules 1 to 11, read from the modules' index files, so Module 12 is open. */
function lessonIdsBefore12(): string[] {
  const dir = 'src/content/modules';
  return readdirSync(dir)
    .filter((d) => /^(0\d|1[01])-/.test(d))
    .flatMap((d) => [...readFileSync(`${dir}/${d}/index.ts`, 'utf8').matchAll(/id: '(m\d\d-l\d\d-[^']+)'/g)].map((m) => m[1]));
}

test('Module 12: weak answers are edited in a plain text box, with a pointer for each missing part', async ({ page }) => {
  await finishModule1(page, lessonIdsBefore12());
  await expect(page.getByTestId('module-card').nth(11)).toHaveAttribute('data-state', 'open');
  const editor = page.getByTestId('do-editor');
  const status = page.getByRole('status');

  // 12.1 (fix): the starting text is the weak answer, in a text box and not a code editor
  await toDoStep(page, 'm12-l01-your-project');
  await expect(page.getByText('Notes about a suite I worked on')).toBeVisible();
  await expect(editor).toHaveValue(/I work on test automation for a shop website/);
  await expect(page.locator('.field--code')).toHaveCount(0);
  await editor.fill('I work on a shop. We have a lot of tests, and I made them faster.');
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(status).toContainText('there is no number in it yet');
  await editor.fill(
    'I worked on an online shop with 140 tests. A full run took 38 minutes, and 9 tests were flaky. I made each test reuse one login, because it ran 140 times. The run now takes 11 minutes.',
  );
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);

  // 12.3 (choose): the option that looks before it spends
  await toDoStep(page, 'm12-l03-scenario-questions');
  await page.getByRole('radio', { name: /add more machines/ }).click();
  await expect(status).toContainText('a fix with no evidence');
  await page.getByRole('radio', { name: /where the 90 minutes go/ }).click();
  await expect(next(page)).toBeEnabled();

  // 12.5 (fix): six habits, each with its own pointer
  await toDoStep(page, 'm12-l05-red-flags');
  await expect(editor).toHaveValue(/waitForTimeout\(5000\)/);
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(status).toContainText('as the interviewer would hear it');
  await editor.fill((await editor.inputValue()).replace('Honestly,', 'Frankly,'));
  await page.getByRole('button', { name: 'Check' }).click();
  await expect(status).toContainText('fixed pause is still there');
  await expect(page.locator('.field--code')).toHaveCount(0);
  await expectNoWrong(page);
});
