/**
 * Real Playwright output for Module 4. Generated from captured runs: do not
 * retype by hand.
 *
 * Every block was produced by running a spec from specs.ts with Playwright
 * 1.65.2 (`npx playwright test <file> --project=chromium`, in a project made
 * by `npm init playwright@latest` with its default config) and copying the
 * result from the terminal. Three things differ from the raw output, and
 * nothing else:
 *  - the reporter's 4-space block indent is removed (the caret still lines up)
 *  - the path in the last `at …` line is shown as C:\Users\you\playwright-practice
 *  - the `Error Context: …` line, which is a path on the machine that ran it, is dropped
 *
 * The `N ×` counts in a call log depend on machine speed, so she may see
 * different numbers. If Playwright's output format changes, re-run the spec
 * and replace the block.
 */

/** title.spec.ts: a Promise printed where a value was wanted. */
export const titlePromise = `Title is Promise { <pending> }

  1 passed (974ms)`;

/** terms.spec.ts: waitForEvent started after the click that opens the popup. */
export const termsTimeout = `Test timeout of 30000ms exceeded.

Error: page.waitForEvent: Test timeout of 30000ms exceeded.
=========================== logs ===========================
waiting for event "popup"
============================================================

  4 |   await page.setContent(\`<a href="#" onclick="window.open('about:blank#terms'); return false">Terms</a>\`);
  5 |   await page.getByRole('link', { name: 'Terms' }).click();
> 6 |   const popup = await page.waitForEvent('popup');
    |                            ^
  7 |   await expect(popup).toHaveURL(/terms/);
  8 | });
    at C:\\Users\\you\\playwright-practice\\tests\\terms.spec.ts:6:28`;

/** dashboard.spec.ts: page.goto without await, then an expect on a slow app. */
export const dashboardRacing = `Error: expect(locator).toBeVisible() failed

Locator:  getByRole('heading', { name: 'Dashboard' })
Expected: visible
Received: undefined
Timeout:  5000ms

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'Dashboard' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Dashboard' })


  12 |   page.goto('http://example.test/app');
  13 |   const heading = page.getByRole('heading', { name: 'Dashboard' });
> 14 |   await expect(heading).toBeVisible();
     |                         ^
  15 |   const refresh = page.getByRole('button', { name: 'Refresh' });
  16 |   refresh.click();
  17 | });
    at C:\\Users\\you\\playwright-practice\\tests\\dashboard.spec.ts:14:25`;

/** moving.spec.ts: a button that never stops moving. */
export const movingNotStable = `TimeoutError: locator.click: Timeout 2000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Go' })
    - locator resolved to <button onclick="document.title = 'clicked'">Go</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is not stable
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is not stable
    - retrying click action
      - waiting 100ms
    4 × waiting for element to be visible, enabled and stable
      - element is not stable
    - retrying click action
      - waiting 500ms


   8 |     </style>
   9 |     <button onclick="document.title = 'clicked'">Go</button>\`);
> 10 |   await page.getByRole('button', { name: 'Go' }).click({ timeout: 2000 });
     |                                                  ^
  11 | });
    at C:\\Users\\you\\playwright-practice\\tests\\moving.spec.ts:10:50`;

/** rows.spec.ts: a one-time count inside a plain expect. */
export const rowsSnapshot = `Error: expect(received).toBe(expected) // Object.is equality

Expected: 4
Received: 1

  14 |   await page.getByRole('button', { name: 'Search' }).click();
  15 |   const rows = page.getByRole('row');
> 16 |   expect(await rows.count()).toBe(4);
     |                              ^
  17 | });
    at C:\\Users\\you\\playwright-practice\\tests\\rows.spec.ts:16:30`;
