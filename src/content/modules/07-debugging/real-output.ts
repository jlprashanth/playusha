/**
 * Real Playwright output for Module 7. Generated from captured runs: do not
 * retype by hand.
 *
 * Every block was produced by running a spec from specs.ts with Playwright
 * 1.65.2 (`npx playwright test <file> --project=chromium --reporter=list`, in
 * a project made by `npm init playwright@latest`), or by running one of the
 * `npx playwright trace …` commands on the trace that run left behind, and
 * copying the result from the terminal. The Codegen blocks were written by
 * Playwright's own recorder while a browser was driven with the mouse and
 * keyboard. A few things differ from the raw output, and nothing else:
 *  - the reporter's 4-space block indent is removed (the caret still lines up)
 *  - the path in the last `at …` line is shown as C:\Users\you\playwright-practice
 *  - the `Error Context: …` line, which is a path on the machine that ran it, is dropped
 *  - where a run's error text is left out, a line holds `…`
 *  - promoHang: one run, and a lucky one: it printed a call log after the browser logs. Most 30-second hangs print only the first line (selectHang). The very long `<launching> …` command line is cut to `<launching> …`
 *  - checkoutClick: only the title and the Error part of `trace action 12` are shown
 *  - colour codes are removed
 *
 * Action numbers, times and the `N ×` counts in a call log depend on the
 * machine, so she may see different numbers. Specs that wait on an action set
 * `actionTimeout: 5000`, except promoSpec, which leaves it out on purpose.
 * If Playwright's output format changes, re-run the spec and replace the block.
 *
 * Blocks that no lesson imports are the ones whose messages a Predict reveal
 * quotes. They are kept so that the quotes can be checked against the capture.
 */

/** cart.spec.ts, run with retries at 0: one try, so no retry and no trace. The error text is left out (…). */
export const cartRun = `Running 1 test using 1 worker

  ✘  1 [chromium] › tests\\cart.spec.ts:3:1 › cart total (5.1s)

  …

  1 failed
    [chromium] › tests\\cart.spec.ts:3:1 › cart total`;

/** The test-results folder after that run: no trace.zip anywhere. */
export const cartFolder = `cart-cart-total-chromium
.last-run.json
cart-cart-total-chromium\\error-context.md`;

/** basket.spec.ts with retries: 2: where trace.zip files appear. */
export const basketTraces = `basket-B-fails-once-then-passes-chromium-retry1\\trace.zip
basket-C-fails-every-time-chromium-retry1\\trace.zip`;

/** orders.spec.ts with --retries=1: two tries, both stop. */
export const ordersRun = `Running 1 test using 1 worker

  ✘  1 [chromium] › tests\\orders.spec.ts:35:1 › place an order (5.1s)
  ✘  2 [chromium] › tests\\orders.spec.ts:35:1 › place an order (retry #1) (5.1s)

  …

  1 failed
    [chromium] › tests\\orders.spec.ts:35:1 › place an order`;

/** orders.spec.ts with --retries=1: the one trace.zip. */
export const ordersTraces = `orders-place-an-order-chromium-retry1\\trace.zip`;

/** orders.spec.ts: the message the terminal shows, which names the symptom only. */
export const ordersError = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('status')
Expected: "Order confirmed"
Received: "Placing order"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('status') with timeout 5000ms
  - waiting for getByRole('status')
    14 × locator resolved to <p role="status">Placing order</p>
       - unexpected value "Placing order"


  36 |   await page.goto('http://localhost:4310/');
  37 |   await page.getByRole('button', { name: 'Place order' }).click();
> 38 |   await expect(page.getByRole('status')).toHaveText('Order confirmed');
     |                                          ^
  39 | });
  40 |
    at C:\\Users\\you\\playwright-practice\\tests\\orders.spec.ts:38:42`;

/** npx playwright trace open, on the orders trace. */
export const ordersOpen = `  Browser:      unknown
  Platform:     win32
  Playwright:   1.65.2
  Title:        orders.spec.ts:35 › place an order
  Duration:     5.3s
  Start time:   2026-12-09T12:24:13.874Z
  Viewport:     default
  Actions:      39
  Pages:        1
  Network:      2 requests
  Errors:       1
  Attachments:  2
  Console:      2 messages`;

/** npx playwright trace actions --grep "Navigate|Click|Expect", on the orders trace. */
export const ordersActions = `     # Time       Action                                                  Duration
  ──── ─────────  ─────────────────────────────────────────────────────── ────────
    9. 0:00.133  Navigate                                                    20ms
                 localhost:4310/
   10. 0:00.155  Click                                                       48ms
                 getByRole('button', { name: 'Place order' })
   11. 0:00.205  Expect "toHaveText"                                         5.0s  ✗
                 getByRole('status')`;

/** npx playwright trace requests, on the orders trace. */
export const ordersRequests = `     # Start     Method   Status   Name                                            Duration     Size Route     
  ──── ───────── ──────── ──────── ───────────────────────────────────────────── ────────── ──────── ──────────
    1. 0:00.138  GET      200      localhost:4310                                       5ms      650           
    2. 0:00.202  POST     500      orders                                               1ms      230           `;

/** npx playwright trace console, on the orders trace. */
export const ordersConsole = `  0:00.212  [browser]  error    Failed to load resource: the server responded with a status of 500 (Internal Server Error)  orders:0
  0:00.213  [browser]  error    POST /api/orders failed with 500  :10`;

/** checkout.spec.ts trace: npx playwright trace actions --grep "Navigate|Fill|Click|Expect". */
export const checkoutActions = `     # Time       Action                                                  Duration
  ──── ─────────  ─────────────────────────────────────────────────────── ────────
   10. 0:00.131  Navigate                                                    20ms
                 localhost:4311/
   11. 0:00.152  Fill "12 Park Road"                                         25ms
                 getByLabel('Address')
   12. 0:00.178  Click                                                       5.0s  ✗
                 getByRole('button', { name: 'Pay now' })`;

/** checkout.spec.ts trace: npx playwright trace action 12, the title and the Error part only (Time, Parameters, the timed Log and Source are left out). */
export const checkoutClick = `Click getByRole('button', { name: 'Pay now' })

TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Pay now' })
    - locator resolved to <button id="pay" disabled>Pay now</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    9 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 500ms`;

/** checkout.spec.ts trace: npx playwright trace requests. */
export const checkoutRequests = `     # Start     Method   Status   Name                                            Duration     Size Route     
  ──── ───────── ──────── ──────── ───────────────────────────────────────────── ────────── ──────── ──────────
    1. 0:00.135  GET      200      localhost:4311                                       6ms      670           
    2. 0:00.142  GET      200      offers                                               1ms      175           
    3. 0:00.176  GET      500      address-check                                        1ms      232           `;

/** promo.spec.ts, no actionTimeout: the click waits for the whole 30 seconds. The long <launching> line is cut (…). */
export const promoHang = `Test timeout of 30000ms exceeded.

Error: locator.click: Test timeout of 30000ms exceeded.
Browser logs:

<launching> …
<launched> pid=18112
[pid=18112][err] [1209/174910.799:INFO:CONSOLE:3] "--playwright--set--content--818527b12ab49457ad7b440221709e23--", source:  (3)
[pid=18112] <gracefully close start>
Call log:
  - waiting for getByRole('button', { name: 'Buy ticket' })
    - locator resolved to <button onclick="document.querySelector('[role=status]').textContent = 'Ticket booked'">Buy ticket</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="newsletter-overlay">…</div> intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="newsletter-overlay">…</div> intercepts pointer events
    - retrying click action
      - waiting 100ms
    57 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div class="newsletter-overlay">…</div> intercepts pointer events
     - retrying click action
       - waiting 500ms
    - waiting for element to be visible, enabled and stable


  12 | test('buy a ticket', async ({ page }) => {
  13 |   await page.setContent(ticketPage);
> 14 |   await page.getByRole('button', { name: 'Buy ticket' }).click();
     |                                                          ^
  15 |   await expect(page.getByRole('status')).toHaveText('Ticket booked');
  16 | });
  17 |
    at C:\\Users\\you\\playwright-practice\\tests\\promo.spec.ts:14:58`;

/** promo.spec.ts with the actionTimeout line added: the same click gives up after 5 seconds. */
export const promoQuick = `TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Buy ticket' })
    - locator resolved to <button onclick="document.querySelector('[role=status]').textContent = 'Ticket booked'">Buy ticket</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="newsletter-overlay">…</div> intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="newsletter-overlay">…</div> intercepts pointer events
    - retrying click action
      - waiting 100ms
    9 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="newsletter-overlay">…</div> intercepts pointer events
    - retrying click action
      - waiting 500ms


  14 | test('buy a ticket', async ({ page }) => {
  15 |   await page.setContent(ticketPage);
> 16 |   await page.getByRole('button', { name: 'Buy ticket' }).click();
     |                                                          ^
  17 |   await expect(page.getByRole('status')).toHaveText('Ticket booked');
  18 | });
  19 |
    at C:\\Users\\you\\playwright-practice\\tests\\promo.spec.ts:16:58`;

/** sel.spec.ts, no actionTimeout: selectOption cannot find the option, and the test timeout stops it. Nothing but the one line was printed, in every run of five. */
export const selectHang = `Test timeout of 30000ms exceeded.`;

/** promo.spec.ts after the Close click is added. */
export const promoPassed = `Running 1 test using 1 worker

  ✓  1 [chromium] › tests\\promo.spec.ts:14:1 › buy a ticket (139ms)

  1 passed (580ms)`;

/** discount.spec.ts: the click waits on a disabled button. */
export const discountDisabled = `TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Apply code' })
    - locator resolved to <button disabled id="apply">Apply code</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not enabled
    - retrying click action
      - waiting 100ms
    10 × waiting for element to be visible, enabled and stable
       - element is not enabled
     - retrying click action
       - waiting 500ms


  19 | test('apply a discount code', async ({ page }) => {
  20 |   await page.setContent(basketPage);
> 21 |   await page.getByRole('button', { name: 'Apply code' }).click();
     |                                                          ^
  22 |   await expect(page.getByRole('status')).toHaveText('Total: 36');
  23 | });
  24 |
    at C:\\Users\\you\\playwright-practice\\tests\\discount.spec.ts:21:58`;

/** pause.spec.ts, run normally: page.pause() does nothing in a headless run, and the guard is false anyway. */
export const pausePlain = `Running 1 test using 1 worker

  ✓  1 [chromium] › tests\\pause.spec.ts:19:1 › apply a discount code (122ms)

  1 passed (552ms)`;

/** pause.spec.ts with SLOW_MO=800 (launchOptions.slowMo in the config). */
export const pauseSlow = `Running 1 test using 1 worker

  ✓  1 [chromium] › tests\\pause.spec.ts:19:1 › apply a discount code (1.7s)

  1 passed (2.1s)`;

/** Codegen, recorded on a playlist page: type a title, press +, click Favourite, click the small share icon. */
export const codegenPlaylist = `import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:4321/');
  await page.getByRole('textbox', { name: 'Song title' }).click();
  await page.getByRole('textbox', { name: 'Song title' }).fill('Jai Ho');
  await page.getByRole('button', { name: 'Add song' }).click();
  await page.getByText('Favourite').click();
  await page.locator('span').click();
});`;

/** Codegen, recorded on a join form: name, email, tick the box, press Join now. */
export const codegenJoin = `import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('http://localhost:4320/');
  await page.getByRole('textbox', { name: 'Full name' }).click();
  await page.getByRole('textbox', { name: 'Full name' }).fill('Priya Rao');
  await page.getByRole('textbox', { name: 'Email' }).click();
  await page.getByRole('textbox', { name: 'Email' }).fill('priya@example.com');
  await page.getByRole('checkbox', { name: 'I agree to the terms' }).check();
  await page.getByRole('button', { name: 'Join now' }).click();
});`;

/** Codegen on https://demo.playwright.dev/todomvc: add two todos, tick the first, open Active. */
export const codegenTodo = `import { test, expect } from '@playwright/test';

test('test', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc/#/');
  await page.getByRole('textbox', { name: 'What needs to be done?' }).click();
  await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('buy milk');
  await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');
  await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('book tickets');
  await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');
  await page.getByRole('listitem').filter({ hasText: 'buy milk' }).getByLabel('Toggle Todo').check();
  await page.getByRole('link', { name: 'Active' }).click();
});`;
