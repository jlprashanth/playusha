/**
 * Real Playwright output for Module 10. Generated from captured runs: do not
 * retype by hand.
 *
 * Every block was produced by running files from specs.ts with Playwright
 * 1.65.2 (`npx playwright test --config=playwright.pom.config.ts --reporter=list`,
 * in a project made by `npm init playwright@latest`, with the shop from
 * `shopServer` started by the config) and copying the result from the terminal.
 * These differ from the raw output, and nothing else does:
 *  - the reporter's 4-space block indent is removed from error blocks
 *  - the path in `at …` lines is shown as C:\Users\you\playwright-practice
 *  - the `Error Context: …` line, which is a path on the machine that ran it, is dropped
 *
 * Timings (`82ms`) change from run to run. The config sets `actionTimeout` and
 * the `expect` timeout to 3000ms, so every wait ends in an error that carries
 * its own call log. If Playwright's output format changes, re-run the specs
 * and replace the blocks.
 */

/** lazy.spec.ts: two locators built on a blank page. The one for the Orders heading is found after goto, and the Export button does not exist anywhere. */
export const lazyResult = `Running 1 test using 1 worker

both locators built
heading found
  ✘  1 [chromium] › pom-tests\\lazy.spec.ts:3:1 › locators are recipes, not searches (3.1s)


1) [chromium] › pom-tests\\lazy.spec.ts:3:1 › locators are recipes, not searches ──────────────────

TimeoutError: locator.click: Timeout 3000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Export' })


  11 |   console.log('heading found');
  12 |
> 13 |   await exportButton.click();
     |                      ^
  14 |   console.log('export clicked');
  15 | });
    at C:\\Users\\you\\playwright-practice\\pom-tests\\lazy.spec.ts:13:22

  1 failed
    [chromium] › pom-tests\\lazy.spec.ts:3:1 › locators are recipes, not searches ───────────────────`;

/** missing.spec.ts: openOrders builds an OrdersPage and forgets to return it. */
export const missingReturnResult = `Running 1 test using 1 worker

  ✘  1 [chromium] › pom-tests\\missing.spec.ts:24:1 › opens the orders page from the dashboard (126ms)


1) [chromium] › pom-tests\\missing.spec.ts:24:1 › opens the orders page from the dashboard ────────

TypeError: Cannot read properties of undefined (reading 'heading')

  26 |   const dashboard = new DashboardPage(page);
  27 |   const orders = await dashboard.openOrders();
> 28 |   await expect(orders.heading).toBeVisible();
     |                       ^
  29 | });
    at C:\\Users\\you\\playwright-practice\\pom-tests\\missing.spec.ts:28:23

  1 failed
    [chromium] › pom-tests\\missing.spec.ts:24:1 › opens the orders page from the dashboard ─────────`;

/** signin.spec.ts with the pages from pages.ts. */
export const signInPassed = `Running 1 test using 1 worker

  ✓  1 [chromium] › pom-tests\\signin.spec.ts:4:1 › signs in, then opens the orders page (207ms)

  1 passed (861ms)`;

/** signin.spec.ts after the shop renames its button to Log in. The page object is the only file that names the button. */
export const renamedResult = `Running 1 test using 1 worker

  ✘  1 [chromium] › pom-tests\\signin.spec.ts:4:1 › signs in, then opens the orders page (3.1s)


1) [chromium] › pom-tests\\signin.spec.ts:4:1 › signs in, then opens the orders page ──────────────

TimeoutError: locator.click: Timeout 3000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Sign in' })


   at pages.ts:21

  19 |     await this.email.fill(email);
  20 |     await this.password.fill(password);
> 21 |     await this.submit.click();
     |                       ^
  22 |     return new DashboardPage(this.page);
  23 |   }
  24 | }
    at LoginPage.signIn (C:\\Users\\you\\playwright-practice\\pom-tests\\pages.ts:21:23)
    at C:\\Users\\you\\playwright-practice\\pom-tests\\signin.spec.ts:7:21

  1 failed
    [chromium] › pom-tests\\signin.spec.ts:4:1 › signs in, then opens the orders page ───────────────`;

/** orders.spec.ts with components.ts and the second pages.ts. */
export const ordersPassed = `Running 3 tests using 1 worker

  ✓  1 [chromium] › pom-tests\\orders.spec.ts:4:1 › the nav bar works from two pages (187ms)
  ✓  2 [chromium] › pom-tests\\orders.spec.ts:12:1 › each grid counts its own rows (65ms)
  ✓  3 [chromium] › pom-tests\\orders.spec.ts:19:1 › deletes an order through the confirm dialog (177ms)

  3 passed (1.1s)`;

/** wiring.spec.ts: both grids are given the same root, so each one counts every table's rows. */
export const wiringResult = `Running 1 test using 1 worker

  ✘  1 [chromium] › pom-tests\\wiring.spec.ts:21:1 › each grid counts its own rows (3.1s)


1) [chromium] › pom-tests\\wiring.spec.ts:21:1 › each grid counts its own rows ────────────────────

Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('table').getByRole('row')
Expected: 3
Received: 5
Timeout:  3000ms

Call log:
  - Expect "toHaveCount" getByRole('table').getByRole('row') with timeout 3000ms
  - waiting for getByRole('table').getByRole('row')
    10 × locator resolved to 5 elements
       - unexpected value "5"


  22 |   await page.goto('/orders');
  23 |   const orders = new OrdersPage(page);
> 24 |   await expect(orders.openOrders.rows).toHaveCount(3);
     |                                        ^
  25 |   await expect(orders.shippedOrders.rows).toHaveCount(2);
  26 | });
    at C:\\Users\\you\\playwright-practice\\pom-tests\\wiring.spec.ts:24:40

  1 failed
    [chromium] › pom-tests\\wiring.spec.ts:21:1 › each grid counts its own rows ─────────────────────`;

/** orders.spec.ts after the shop renames its nav from Main to Primary. The test that goes through the nav stops, the others pass. */
export const navRenamedResult = `Running 3 tests using 1 worker

  ✘  1 [chromium] › pom-tests\\orders.spec.ts:4:1 › the nav bar works from two pages (3.1s)
  ✓  2 [chromium] › pom-tests\\orders.spec.ts:12:1 › each grid counts its own rows (86ms)
  ✓  3 [chromium] › pom-tests\\orders.spec.ts:19:1 › deletes an order through the confirm dialog (171ms)


1) [chromium] › pom-tests\\orders.spec.ts:4:1 › the nav bar works from two pages ──────────────────

TimeoutError: locator.click: Timeout 3000ms exceeded.
Call log:
  - waiting for getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Orders' })


   at components.ts:12

  10 |
  11 |   async goTo(name: string) {
> 12 |     await this.root.getByRole('link', { name }).click();
     |                                                 ^
  13 |   }
  14 | }
  15 |
    at NavBar.goTo (C:\\Users\\you\\playwright-practice\\pom-tests\\components.ts:12:49)
    at DashboardPage.openOrders (C:\\Users\\you\\playwright-practice\\pom-tests\\pages.ts:37:20)
    at C:\\Users\\you\\playwright-practice\\pom-tests\\orders.spec.ts:6:48

  1 failed
    [chromium] › pom-tests\\orders.spec.ts:4:1 › the nav bar works from two pages ───────────────────
  2 passed (4.3s)`;

/** buried.spec.ts: signIn ends with an expect, and the second test wants the refusal. */
export const buriedResult = `Running 2 tests using 1 worker

  ✓  1 [chromium] › pom-tests\\buried.spec.ts:30:1 › signs in (176ms)
  ✘  2 [chromium] › pom-tests\\buried.spec.ts:36:1 › a refused password shows an error (3.1s)


1) [chromium] › pom-tests\\buried.spec.ts:36:1 › a refused password shows an error ────────────────

Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Welcome back' })
Expected: visible
Timeout: 3000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'Welcome back' }) with timeout 3000ms
  - waiting for getByRole('heading', { name: 'Welcome back' })


  24 |     await this.password.fill(password);
  25 |     await this.submit.click();
> 26 |     await expect(this.welcome).toBeVisible();
     |                                ^
  27 |   }
  28 | }
  29 |
    at LoginPage.signIn (C:\\Users\\you\\playwright-practice\\pom-tests\\buried.spec.ts:26:32)
    at C:\\Users\\you\\playwright-practice\\pom-tests\\buried.spec.ts:39:3

  1 failed
    [chromium] › pom-tests\\buried.spec.ts:36:1 › a refused password shows an error ─────────────────
  1 passed (3.9s)`;

/** buried.spec.ts with the expect moved out of signIn and into the first test. */
export const buriedFixed = `Running 2 tests using 1 worker

  ✓  1 [chromium] › pom-tests\\buried.spec.ts:29:1 › signs in (179ms)
  ✓  2 [chromium] › pom-tests\\buried.spec.ts:36:1 › a refused password shows an error (144ms)

  2 passed (979ms)`;

/** order-of.spec.ts: the same two fixtures, asked for in two orders. */
export const orderOfResult = `Running 2 tests using 1 worker

  ✘  1 [chromium] › pom-tests\\order-of.spec.ts:17:1 › A: asks for ordersPage, then order (1.1s)
  ✓  2 [chromium] › pom-tests\\order-of.spec.ts:21:1 › B: asks for order, then ordersPage (77ms)


1) [chromium] › pom-tests\\order-of.spec.ts:17:1 › A: asks for ordersPage, then order ─────────────

Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('listitem')
Expected: "Meena"
Timeout: 1000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByRole('listitem') with timeout 1000ms
  - waiting for getByRole('listitem')


  16 |
  17 | test('A: asks for ordersPage, then order', async ({ ordersPage, order }) => {
> 18 |   await expect(ordersPage.getByRole('listitem')).toHaveText(order, { timeout: 1000 });
     |                                                  ^
  19 | });
  20 |
  21 | test('B: asks for order, then ordersPage', async ({ order, ordersPage }) => {
    at C:\\Users\\you\\playwright-practice\\pom-tests\\order-of.spec.ts:18:50

  1 failed
    [chromium] › pom-tests\\order-of.spec.ts:17:1 › A: asks for ordersPage, then order ──────────────
  1 passed (2.2s)`;

/** fixtures.spec.ts with fixtures.ts as written. */
export const fixturesPassed = `Running 3 tests using 1 worker

  ✓  1 [chromium] › pom-tests\\fixtures.spec.ts:3:1 › the new order is in the open grid (105ms)
  ✓  2 [chromium] › pom-tests\\fixtures.spec.ts:7:1 › signs in from a ready login page (151ms)
  ✓  3 [chromium] › pom-tests\\fixtures.spec.ts:12:1 › no order is left behind (7ms)

  3 passed (936ms)`;

/** fixtures.spec.ts after ordersPage stops asking for order. */
export const noDependencyResult = `Running 3 tests using 1 worker

  ✘  1 [chromium] › pom-tests\\fixtures.spec.ts:3:1 › the new order is in the open grid (3.1s)
  ✓  2 [chromium] › pom-tests\\fixtures.spec.ts:7:1 › signs in from a ready login page (176ms)
  ✓  3 [chromium] › pom-tests\\fixtures.spec.ts:12:1 › no order is left behind (14ms)


1) [chromium] › pom-tests\\fixtures.spec.ts:3:1 › the new order is in the open grid ───────────────

Error: expect(locator).toBeVisible() failed

Locator: getByRole('table', { name: 'Open orders' }).getByRole('row').filter({ hasText: 'Meena' })
Expected: visible
Timeout: 3000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('table', { name: 'Open orders' }).getByRole('row').filter({ hasText: 'Meena' }) with timeout 3000ms
  - waiting for getByRole('table', { name: 'Open orders' }).getByRole('row').filter({ hasText: 'Meena' })


  2 |
  3 | test('the new order is in the open grid', async ({ ordersPage, order }) => {
> 4 |   await expect(ordersPage.openOrders.rowFor(order.customer)).toBeVisible();
    |                                                              ^
  5 | });
  6 |
  7 | test('signs in from a ready login page', async ({ loginPage }) => {
    at C:\\Users\\you\\playwright-practice\\pom-tests\\fixtures.spec.ts:4:62

  1 failed
    [chromium] › pom-tests\\fixtures.spec.ts:3:1 › the new order is in the open grid ────────────────
  2 passed (4.4s)`;
