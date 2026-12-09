/**
 * Real Playwright output for Module 9. Generated from captured runs: do not
 * retype by hand.
 *
 * Every block was produced by running a spec from specs.ts with Playwright
 * 1.65.2 (`npx playwright test <file> --project=chromium --reporter=list`, in a
 * project made by `npm init playwright@latest`) and copying the result from
 * the terminal. These differ from the raw output, and nothing else does:
 *  - the reporter's 4-space block indent is removed from error blocks
 *  - the path in `at …` lines is shown as C:\Users\you\playwright-practice
 *  - the `Error Context: …` line, which is a path on the machine that ran it, is dropped
 *  - when several tests stop with the same message, only the first block is kept
 *
 * Timings (`82ms`) and the order of lines from parallel workers change from
 * run to run. If Playwright's output format changes, re-run the spec and
 * replace the block.
 */

/** hooks.spec.ts, --workers=1: beforeAll runs once. */
export const hooksOneWorker = `Running 4 tests using 1 worker

beforeAll ran in worker 0
  ✓  1 [chromium] › tests\\hooks.spec.ts:7:1 › one (80ms)
  ✓  2 [chromium] › tests\\hooks.spec.ts:12:1 › two (56ms)
  ✓  3 [chromium] › tests\\hooks.spec.ts:17:1 › three (57ms)
  ✓  4 [chromium] › tests\\hooks.spec.ts:22:1 › four (52ms)

  4 passed (674ms)`;

/** hooks.spec.ts, --workers=4: beforeAll runs in every worker. The order of the lines changes from run to run. */
export const hooksFourWorkers = `Running 4 tests using 4 workers

beforeAll ran in worker 1
beforeAll ran in worker 0
beforeAll ran in worker 2
beforeAll ran in worker 3
  ✓  3 [chromium] › tests\\hooks.spec.ts:17:1 › three (168ms)
  ✓  2 [chromium] › tests\\hooks.spec.ts:12:1 › two (178ms)
  ✓  1 [chromium] › tests\\hooks.spec.ts:7:1 › one (187ms)
  ✓  4 [chromium] › tests\\hooks.spec.ts:22:1 › four (180ms)

  4 passed (680ms)`;

/** users.spec.ts, --workers=4: the beforeAll that creates one user runs in each worker. Three tests stop with the same message, so only the first is kept. */
export const usersTaken = `Running 4 tests using 4 workers

  ✘  2 [chromium] › tests\\users.spec.ts:28:1 › settings (0ms)
  ✘  4 [chromium] › tests\\users.spec.ts:18:1 › profile (0ms)
  ✘  3 [chromium] › tests\\users.spec.ts:33:1 › help (0ms)
  ✓  1 [chromium] › tests\\users.spec.ts:23:1 › orders (81ms)


1) [chromium] › tests\\users.spec.ts:18:1 › profile ───────────────────────────────────────────────

Error: user qa@example.com already exists

   8 |     writeFileSync(\`.users/\${email}.json\`, '{}', { flag: 'wx' });
   9 |   } catch {
> 10 |     throw new Error(\`user \${email} already exists\`);
     |           ^
  11 |   }
  12 | }
  13 |
    at createUser (C:\\Users\\you\\playwright-practice\\tests\\users.spec.ts:10:11)
    at C:\\Users\\you\\playwright-practice\\tests\\users.spec.ts:15:3

  3 failed
    [chromium] › tests\\users.spec.ts:18:1 › profile ────────────────────────────────────────────────
    [chromium] › tests\\users.spec.ts:28:1 › settings ───────────────────────────────────────────────
    [chromium] › tests\\users.spec.ts:33:1 › help ───────────────────────────────────────────────────
  1 passed (526ms)`;

/** asking.spec.ts: B asks for request and uses page, D asks for page and expects no context. */
export const askingResult = `Running 4 tests using 1 worker

  ✓  1 [chromium] › tests\\asking.spec.ts:3:1 › A: asks for page (94ms)
  ✘  2 [chromium] › tests\\asking.spec.ts:8:1 › B: asks for request, uses page (2ms)
  ✓  3 [chromium] › tests\\asking.spec.ts:12:1 › C: asks for browser only (5ms)
  ✘  4 [chromium] › tests\\asking.spec.ts:16:1 › D: asks for browser and page (69ms)


1) [chromium] › tests\\asking.spec.ts:8:1 › B: asks for request, uses page ────────────────────────

ReferenceError: page is not defined

   7 |
   8 | test('B: asks for request, uses page', async ({ request }) => {
>  9 |   await page.setContent('<h1>Hello</h1>');
     |   ^
  10 | });
  11 |
  12 | test('C: asks for browser only', async ({ browser }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\asking.spec.ts:9:3

2) [chromium] › tests\\asking.spec.ts:16:1 › D: asks for browser and page ─────────────────────────

Error: expect(received).toBe(expected) // Object.is equality

Expected: 0
Received: 1

  15 |
  16 | test('D: asks for browser and page', async ({ browser, page }) => {
> 17 |   expect(browser.contexts().length).toBe(0);
     |                                     ^
  18 | });
  19 |
    at C:\\Users\\you\\playwright-practice\\tests\\asking.spec.ts:17:37

  2 failed
    [chromium] › tests\\asking.spec.ts:8:1 › B: asks for request, uses page ─────────────────────────
    [chromium] › tests\\asking.spec.ts:16:1 › D: asks for browser and page ──────────────────────────
  2 passed (937ms)`;

/** wrap.spec.ts, --workers=1: the fixture's two log lines wrap each test that asks for it. */
export const wrapResult = `Running 2 tests using 1 worker

fixture: start
test A says hello
fixture: finished
  ✓  1 [chromium] › tests\\wrap.spec.ts:11:1 › A: says the greeting (1ms)
fixture: start
test B says hello
fixture: finished
  ✓  2 [chromium] › tests\\wrap.spec.ts:15:1 › B: says it too (0ms)

  2 passed (398ms)`;

/** wrap.spec.ts after the first log is moved to just below use(): the test now runs before both lines. */
export const wrapMovedResult = `Running 2 tests using 1 worker

test A says hello
fixture: start
fixture: finished
  ✓  1 [chromium] › tests\\wrap.spec.ts:11:1 › A: says the greeting (1ms)
test B says hello
fixture: start
fixture: finished
  ✓  2 [chromium] › tests\\wrap.spec.ts:15:1 › B: says it too (0ms)

  2 passed (383ms)`;

/** cart.spec.ts: the fill is written after use(), so the test looks at an empty cart. */
export const cartResult = `Running 1 test using 1 worker

  ✘  1 [chromium] › tests\\cart.spec.ts:11:1 › the cart has the pen (6ms)


1) [chromium] › tests\\cart.spec.ts:11:1 › the cart has the pen ───────────────────────────────────

Error: expect(received).toEqual(expected) // deep equality

- Expected  - 3
+ Received  + 1

- Array [
-   "pen",
- ]
+ Array []

  10 |
  11 | test('the cart has the pen', async ({ cart }) => {
> 12 |   expect(cart).toEqual(['pen']);
     |                ^
  13 | });
  14 |
    at C:\\Users\\you\\playwright-practice\\tests\\cart.spec.ts:12:16

  1 failed
    [chromium] › tests\\cart.spec.ts:11:1 › the cart has the pen ────────────────────────────────────`;

/** extend.spec.ts: the log lines show when the fixture sets up and tears down. */
export const extendOrder = `Running 3 tests using 1 worker

setup: account created
test A is using qa@example.com
teardown: account deleted
  ✓  1 [chromium] › tests\\extend.spec.ts:11:1 › A: asks for account (1ms)
test B is running
  ✓  2 [chromium] › tests\\extend.spec.ts:15:1 › B: does not ask (51ms)
setup: account created
test C is running
teardown: account deleted
  ✘  3 [chromium] › tests\\extend.spec.ts:19:1 › C: asks, then stops (4ms)


1) [chromium] › tests\\extend.spec.ts:19:1 › C: asks, then stops ──────────────────────────────────

Error: expect(received).toBe(expected) // Object.is equality

Expected: "nobody@example.com"
Received: "qa@example.com"

  19 | test('C: asks, then stops', async ({ account }) => {
  20 |   console.log('test C is running');
> 21 |   expect(account).toBe('nobody@example.com');
     |                   ^
  22 | });
  23 |
    at C:\\Users\\you\\playwright-practice\\tests\\extend.spec.ts:21:19

  1 failed
    [chromium] › tests\\extend.spec.ts:19:1 › C: asks, then stops ───────────────────────────────────
  2 passed (450ms)`;

/** compose.spec.ts: a fixture that asks for another, and a test that asks for nothing. */
export const composeOrder = `Running 3 tests using 1 worker

account: created
signedIn: page opened for qa@example.com
account: deleted
  ✓  1 [chromium] › tests\\compose.spec.ts:16:1 › uses signedIn (79ms)
this test asks for nothing
  ✓  2 [chromium] › tests\\compose.spec.ts:20:1 › asks for nothing (0ms)
account: created
account: deleted
  ✘  3 [chromium] › tests\\compose.spec.ts:24:1 › stops, and the teardown still runs (2ms)


1) [chromium] › tests\\compose.spec.ts:24:1 › stops, and the teardown still runs ──────────────────

Error: expect(received).toBe(expected) // Object.is equality

Expected: "nobody@example.com"
Received: "qa@example.com"

  23 |
  24 | test('stops, and the teardown still runs', async ({ account }) => {
> 25 |   expect(account).toBe('nobody@example.com');
     |                   ^
  26 | });
  27 |
    at C:\\Users\\you\\playwright-practice\\tests\\compose.spec.ts:25:19

  1 failed
    [chromium] › tests\\compose.spec.ts:24:1 › stops, and the teardown still runs ───────────────────
  2 passed (475ms)`;

/** scope.spec.ts, --workers=1: a worker-scoped counter that three tests each increase. */
export const scopeResult = `Running 3 tests using 1 worker

  ✓  1 [chromium] › tests\\scope.spec.ts:12:1 › first visit (3ms)
  ✘  2 [chromium] › tests\\scope.spec.ts:17:1 › second visit (2ms)
  ✓  3 [chromium] › tests\\scope.spec.ts:22:1 › third visit (3ms)


1) [chromium] › tests\\scope.spec.ts:17:1 › second visit ──────────────────────────────────────────

Error: expect(received).toBe(expected) // Object.is equality

Expected: 1
Received: 2

  17 | test('second visit', async ({ visits }) => {
  18 |   visits.count += 1;
> 19 |   expect(visits.count).toBe(1);
     |                        ^
  20 | });
  21 |
  22 | test('third visit', async ({ visits }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\scope.spec.ts:19:24

  1 failed
    [chromium] › tests\\scope.spec.ts:17:1 › second visit ───────────────────────────────────────────
  2 passed (595ms)`;

/** serial.spec.ts: the first test in a serial group stops. */
export const serialResult = `Running 3 tests using 1 worker

  ✘  1 [chromium] › tests\\serial.spec.ts:7:1 › create the order (2.1s)
  -  2 [chromium] › tests\\serial.spec.ts:12:1 › pay for the order
  -  3 [chromium] › tests\\serial.spec.ts:17:1 › see the receipt


1) [chromium] › tests\\serial.spec.ts:7:1 › create the order ──────────────────────────────────────

Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('status')
Expected: "Order created"
Received: "Order pending"
Timeout:  2000ms

Call log:
  - Expect "toHaveText" getByRole('status') with timeout 2000ms
  - waiting for getByRole('status')
    20 × locator resolved to <p role="status">Order pending</p>
       - unexpected value "Order pending"


   7 | test('create the order', async ({ page }) => {
   8 |   await page.setContent(orderPage);
>  9 |   await expect(page.getByRole('status')).toHaveText('Order created', { timeout: 2000 });
     |                                          ^
  10 | });
  11 |
  12 | test('pay for the order', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\serial.spec.ts:9:42

  1 failed
    [chromium] › tests\\serial.spec.ts:7:1 › create the order ───────────────────────────────────────
  2 did not run`;

/** flaky.spec.ts, --retries=2: the first attempt stops and the retry passes. */
export const flakyResult = `Running 2 tests using 2 workers

  ✓  1 [chromium] › tests\\flaky.spec.ts:10:1 › a steady test (101ms)
  ✘  2 [chromium] › tests\\flaky.spec.ts:3:1 › the status settles (1.1s)
  ✓  3 [chromium] › tests\\flaky.spec.ts:3:1 › the status settles (retry #1) (99ms)


1) [chromium] › tests\\flaky.spec.ts:3:1 › the status settles ─────────────────────────────────────

Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('status')
Expected: "Ready"
Received: "Loading"
Timeout:  1000ms

Call log:
  - Expect "toHaveText" getByRole('status') with timeout 1000ms
  - waiting for getByRole('status')
    11 × locator resolved to <p role="status">Loading</p>
       - unexpected value "Loading"


   5 |   const status = testInfo.retry === 0 ? 'Loading' : 'Ready';
   6 |   await page.setContent(\`<p role="status">\${status}</p>\`);
>  7 |   await expect(page.getByRole('status')).toHaveText('Ready', { timeout: 1000 });
     |                                          ^
   8 | });
   9 |
  10 | test('a steady test', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\flaky.spec.ts:7:42

  1 flaky
    [chromium] › tests\\flaky.spec.ts:3:1 › the status settles ──────────────────────────────────────
  1 passed (2.0s)`;

/** auth-tests with the chromium project that has no `dependencies` line, on a folder with no user.json yet. */
export const authNoDependency = `Running 1 test using 1 worker

  ✘  1 [chromium] › auth-tests\\dashboard.spec.ts:4:1 › the dashboard starts signed in (2ms)


1) [chromium] › auth-tests\\dashboard.spec.ts:4:1 › the dashboard starts signed in ────────────────

Error: Error reading storage state from playwright/.auth/user.json:
ENOENT: no such file or directory, open 'C:\\Users\\you\\playwright-practice\\playwright\\.auth\\user.json'

  1 failed
    [chromium] › auth-tests\\dashboard.spec.ts:4:1 › the dashboard starts signed in ─────────────────`;

/** auth-tests where the setup saves the file straight after the click. */
export const authTooEarly = `Running 2 tests using 1 worker

  ✓  1 [setup] › auth-tests\\auth.setup.ts:6:1 › sign in (133ms)
  ✘  2 [chromium] › auth-tests\\dashboard.spec.ts:4:1 › the dashboard starts signed in (5.1s)


1) [chromium] › auth-tests\\dashboard.spec.ts:4:1 › the dashboard starts signed in ────────────────

Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Welcome back' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'Welcome back' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Welcome back' })


  5 |   await routeApp(page);
  6 |   await page.goto('https://app.test/dashboard');
> 7 |   await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
    |                                                                     ^
  8 | });
  9 |
    at C:\\Users\\you\\playwright-practice\\auth-tests\\dashboard.spec.ts:7:69

  1 failed
    [chromium] › auth-tests\\dashboard.spec.ts:4:1 › the dashboard starts signed in ─────────────────
  1 passed (6.0s)`;

/** auth-tests, the whole run: setup first, then the dashboard test. */
export const authPassed = `Running 2 tests using 1 worker

  ✓  1 [setup] › auth-tests\\auth.setup.ts:6:1 › sign in (455ms)
  ✓  2 [chromium] › auth-tests\\dashboard.spec.ts:4:1 › the dashboard starts signed in (105ms)

  2 passed (1.3s)`;
