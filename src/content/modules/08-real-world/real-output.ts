/**
 * Real Playwright output for Module 8. Generated from captured runs: do not
 * retype by hand.
 *
 * Every block was produced by running a spec from specs.ts with Playwright
 * 1.65.2 (`npx playwright test <file> --project=chromium`, in a project made
 * by `npm init playwright@latest`) and copying the result from the terminal.
 * Three things differ from the raw output, and nothing else:
 *  - the reporter's 4-space block indent is removed (the caret still lines up)
 *  - the path in the last `at …` line is shown as C:\Users\you\playwright-practice
 *  - the `Error Context: …` line, which is a path on the machine that ran it, is dropped
 *
 * The `N ×` counts in a call log depend on machine speed, so she may see
 * different numbers. Specs that wait on an action set `actionTimeout: 5000`:
 * without it, an action that keeps retrying is stopped by the 30-second test
 * timeout, and Playwright 1.65.2 then prints `Test timeout of 30000ms
 * exceeded.`, usually with no call log (whether it prints is a race; see
 * tests/timeout-output.test.ts). If Playwright's output format changes, re-run
 * the spec and replace the block.
 *
 * Blocks that no lesson imports are the ones whose messages a Predict reveal
 * quotes. They are kept so that the quotes can be checked against the capture.
 */

/** checkout.spec.ts, test A: a label that lives inside an iframe, looked for on the page. */
export const checkoutNoFrame = `TimeoutError: locator.fill: Timeout 5000ms exceeded.
Call log:
  - waiting for getByLabel('Card number')


  24 |
  25 | test('A: the page looks for the label', async ({ page }) => {
> 26 |   await page.getByLabel('Card number').fill('4242 4242 4242 4242');
     |                                        ^
  27 | });
  28 |
  29 | test('B: frameLocator, by the frame title', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\checkout.spec.ts:26:40`;

/** checkout.spec.ts, test C: frameLocator('iframe') on a page with two iframes. */
export const checkoutBareFrame = `Error: locator.fill: Error: strict mode violation: locator('iframe') resolved to 2 elements:
    1) <iframe title="Payment" src="https://pay.test/card"></iframe> aka locator('iframe[title="Payment"]')
    2) <iframe title="Support chat" src="https://chat.test/widget"></iframe> aka locator('iframe[title="Support chat"]')

Call log:
  - waiting for locator('iframe').contentFrame().getByLabel('Card number')


  35 |
  36 | test('C: frameLocator, with no title', async ({ page }) => {
> 37 |   await page.frameLocator('iframe').getByLabel('Card number').fill('4242 4242 4242 4242');
     |                                                               ^
  38 | });
  39 |
  40 | test('D: fill in the frame, then press a button on the page', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\checkout.spec.ts:37:63`;

/** card.spec.ts: one frameLocator, for a button that is two iframes deep. */
export const cardNested = `TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for locator('iframe[title="Card payment"]').contentFrame().getByRole('button', { name: 'Approve' })


  17 |   await page.setContent(\`<iframe title="Card payment" src="https://pay.test/card"></iframe>\`);
  18 |   const bank = page.frameLocator('iframe[title="Card payment"]');
> 19 |   await bank.getByRole('button', { name: 'Approve' }).click();
     |                                                       ^
  20 |   await expect(bank.getByRole('status')).toHaveText('Approved');
  21 | });
  22 |
    at C:\\Users\\you\\playwright-practice\\tests\\card.spec.ts:19:55`;

/** signup.spec.ts, first test: a label inside an iframe, looked for on the page. */
export const signupNoFrame = `TimeoutError: locator.fill: Timeout 5000ms exceeded.
Call log:
  - waiting for getByLabel('Email address')


  22 |
  23 | test('subscribe to the newsletter', async ({ page }) => {
> 24 |   await page.getByLabel('Email address').fill('priya@example.com');
     |                                          ^
  25 |   await page.getByRole('button', { name: 'Subscribe' }).click();
  26 | });
  27 |
    at C:\\Users\\you\\playwright-practice\\tests\\signup.spec.ts:24:42`;

/** signup.spec.ts, second test: frameLocator('iframe') when the page has two. */
export const signupTwoFrames = `Error: locator.fill: Error: strict mode violation: locator('iframe') resolved to 2 elements:
    1) <iframe title="Newsletter" src="https://news.test/form"></iframe> aka locator('iframe[title="Newsletter"]')
    2) <iframe title="Feedback" src="https://feedback.test/form"></iframe> aka locator('iframe[title="Feedback"]')

Call log:
  - waiting for locator('iframe').contentFrame().getByLabel('Email address')


  28 |
  29 | test('the address goes in a frame', async ({ page }) => {
> 30 |   await page.frameLocator('iframe').getByLabel('Email address').fill('priya@example.com');
     |                                                                 ^
  31 | });
  32 |
    at C:\\Users\\you\\playwright-practice\\tests\\signup.spec.ts:30:65`;

/** refunds.spec.ts, test B: waitForEvent awaited before the click that opens the tab. */
export const refundsAwaitFirst = `TimeoutError: page.waitForEvent: Timeout 3000ms exceeded while waiting for event "popup"
=========================== logs ===========================
waiting for event "popup"
============================================================

  13 | test('B: await, then click', async ({ page }) => {
  14 |   await page.setContent(helpPage);
> 15 |   const popup = await page.waitForEvent('popup', { timeout: 3000 });
     |                            ^
  16 |   await page.getByRole('link', { name: 'Refund policy' }).click();
  17 | });
  18 |
    at C:\\Users\\you\\playwright-practice\\tests\\refunds.spec.ts:15:28`;

/** policy.spec.ts: the tab opens, and the heading is looked for on the original page. */
export const policyWrongPage = `Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Terms of service' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'Terms of service' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Terms of service' })


  10 |   await page.getByRole('link', { name: 'Terms of service' }).click();
  11 |   const popup = await popupPromise;
> 12 |   await expect(page.getByRole('heading', { name: 'Terms of service' })).toBeVisible();
     |                                                                         ^
  13 | });
  14 |
    at C:\\Users\\you\\playwright-practice\\tests\\policy.spec.ts:12:73`;

/** tabs.spec.ts, second test: the same await-first mistake, for the real task. */
export const tabsAwaitFirst = `TimeoutError: page.waitForEvent: Timeout 3000ms exceeded while waiting for event "popup"
=========================== logs ===========================
waiting for event "popup"
============================================================

  21 | test('await before the click', async ({ page }) => {
  22 |   await page.setContent(orderPage);
> 23 |   const popup = await page.waitForEvent('popup', { timeout: 3000 });
     |                            ^
  24 |   await page.getByRole('link', { name: 'Delivery times' }).click();
  25 |   await expect(popup.getByRole('heading', { name: 'Delivery times' })).toBeVisible();
  26 | });
    at C:\\Users\\you\\playwright-practice\\tests\\tabs.spec.ts:23:28`;

/** tabs.spec.ts, first test: the heading is looked for on the original page, not in the new tab. */
export const tabsWrongPage = `Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Delivery times' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'Delivery times' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Delivery times' })


  13 |   await page.getByRole('link', { name: 'Delivery times' }).click();
  14 |   const popup = await popupPromise;
> 15 |   await expect(page.getByRole('heading', { name: 'Delivery times' })).toBeVisible();
     |                                                                       ^
  16 |   await popup.close();
  17 |   await page.getByRole('button', { name: 'Continue' }).click();
  18 |   await expect(page.getByRole('status')).toHaveText('Continuing');
    at C:\\Users\\you\\playwright-practice\\tests\\tabs.spec.ts:15:71`;

/** delete.spec.ts, test A: a confirm() with no listener, so it is dismissed. */
export const deleteKept = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('status')
Expected: "Deleted"
Received: "Kept"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('status') with timeout 5000ms
  - waiting for getByRole('status')
    14 × locator resolved to <p role="status">Kept</p>
       - unexpected value "Kept"


  10 |   await page.setContent(notePage);
  11 |   await page.getByRole('button', { name: 'Delete note' }).click();
> 12 |   await expect(page.getByRole('status')).toHaveText('Deleted');
     |                                          ^
  13 | });
  14 |
  15 | test('B: listener, then click', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\delete.spec.ts:12:42`;

/** delete.spec.ts, test D: the click waits for a dialog nobody has answered. */
export const deleteHangs = `TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Delete note' })
    - locator resolved to <button onclick="document.querySelector('[role=status]').textContent = confirm('Delete this note?') ? 'Deleted' : 'Kept'">Delete note</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action


  30 |   await page.setContent(notePage);
  31 |   const dialogPromise = page.waitForEvent('dialog');
> 32 |   await page.getByRole('button', { name: 'Delete note' }).click();
     |                                                           ^
  33 |   const dialog = await dialogPromise;
  34 |   await dialog.accept();
  35 |   await expect(page.getByRole('status')).toHaveText('Deleted');
    at C:\\Users\\you\\playwright-practice\\tests\\delete.spec.ts:32:59`;

/** save.spec.ts: a listener that reads the message and never answers the dialog. */
export const saveHangs = `TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Save' })
    - locator resolved to <button onclick="alert('Saved')">Save</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action


   8 |     expect(dialog.message()).toBe('Saved');
   9 |   });
> 10 |   await page.getByRole('button', { name: 'Save' }).click();
     |                                                    ^
  11 | });
  12 |
    at C:\\Users\\you\\playwright-practice\\tests\\save.spec.ts:10:52`;

/** dialogs.spec.ts, test "rename the list": a prompt() that nobody answered. */
export const renameUntitled = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('heading')
Expected: "Q3 plan"
Received: "Untitled"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('heading') with timeout 5000ms
  - waiting for getByRole('heading')
    14 × locator resolved to <h2>Untitled</h2>
       - unexpected value "Untitled"


  16 |   await page.setContent(settingsPage);
  17 |   await page.getByRole('button', { name: 'Rename' }).click();
> 18 |   await expect(page.getByRole('heading')).toHaveText('Q3 plan');
     |                                           ^
  19 | });
  20 |
    at C:\\Users\\you\\playwright-practice\\tests\\dialogs.spec.ts:18:43`;

/** dialogs.spec.ts, test "save", after the message is read: the alert said something else. */
export const saveCouldNot = `Error: expect(received).toBe(expected) // Object.is equality

Expected: "Saved"
Received: "Could not save"

  16 |   });
  17 |   await page.getByRole('button', { name: 'Save' }).click();
> 18 |   expect(message).toBe('Saved');
     |                   ^
  19 | });
  20 |
  21 | test('rename the list', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\dialogs.spec.ts:18:19`;

/** downloads.spec.ts, second test: the file has the header and one row. */
export const rowsMissing = `Error: expect(received).toEqual(expected) // deep equality

- Expected  - 1
+ Received  + 0

  Array [
    "name,total",
    "Priya,4200",
-   "Ravi,3100",
  ]

  28 |   const download = await downloadPromise;
  29 |   const lines = readFileSync(await download.path(), 'utf8').trim().split('\\n');
> 30 |   expect(lines).toEqual(['name,total', 'Priya,4200', 'Ravi,3100']);
     |                 ^
  31 | });
  32 |
    at C:\\Users\\you\\playwright-practice\\tests\\downloads.spec.ts:30:17`;

/** banner-task.spec.ts, test "sign in", with the handler removed: a cookie banner covers the Sign in button. */
export const bannerBlocked = `TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Sign in' })
    - locator resolved to <button disabled>Sign in</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 500ms
    7 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="cookies">…</div> intercepts pointer events
    - retrying click action
      - waiting 500ms
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed


  29 |
  30 | test('sign in', async ({ page }) => {
> 31 |   await page.getByRole('button', { name: 'Sign in' }).click();
     |                                                       ^
  32 |   await expect(page.getByRole('status')).toHaveText('Signed in');
  33 | });
  34 |
    at C:\\Users\\you\\playwright-practice\\tests\\banner-task.spec.ts:31:55`;

/** consent.spec.ts: the handler ran, and the banner is still there. */
export const consentStuck = `TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Sign in' })
    - locator resolved to <button disabled>Sign in</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    - waiting for element to be visible, enabled and stable
    - element is not enabled
  - retrying click action
    - waiting 500ms
    - found getByRole('dialog', { name: 'Cookies' }), intercepting action to run the handler
    - locator handler has finished, waiting for getByRole('dialog', { name: 'Cookies' }) to be hidden
    12 × locator resolved to visible <div role="dialog" aria-label="Cookies">…</div>


  33 |   });
  34 |   await page.setContent(loginPage);
> 35 |   await page.getByRole('button', { name: 'Sign in' }).click();
     |                                                       ^
  36 |   await expect(page.getByRole('status')).toHaveText('Signed in');
  37 | });
  38 |
    at C:\\Users\\you\\playwright-practice\\tests\\consent.spec.ts:35:55`;

/** banner-task.spec.ts, third test: reads such as isVisible() do not run the handler. */
export const readsDontRun = `Error: expect(received).toBe(expected) // Object.is equality

Expected: false
Received: true

  42 | test('the banner is gone after a second', async ({ page }) => {
  43 |   await page.waitForTimeout(1000);
> 44 |   expect(await page.getByRole('dialog', { name: 'Cookies' }).isVisible()).toBe(false);
     |                                                                           ^
  45 | });
  46 |
    at C:\\Users\\you\\playwright-practice\\tests\\banner-task.spec.ts:44:75`;
