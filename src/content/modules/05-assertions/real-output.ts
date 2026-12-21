/**
 * Real Playwright output for Module 5. Generated from captured runs: do not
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

/** cart.spec.ts, test D: the total never changes, and the assertion that says what it should be. */
export const cartTotal = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('total')
Expected: "Total: $20.00"
Received: "Total: $0.00"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByTestId('total') with timeout 5000ms
  - waiting for getByTestId('total')
    14 × locator resolved to <p data-testid="total">Total: $0.00</p>
       - unexpected value "Total: $0.00"


  36 |   await page.getByRole('button', { name: 'Add notebook' }).click();
  37 |   await page.getByRole('button', { name: 'Add notebook' }).click();
> 38 |   await expect(page.getByTestId('total')).toHaveText('Total: $20.00');
     |                                           ^
  39 | });
  40 |
    at C:\\Users\\you\\playwright-practice\\tests\\cart.spec.ts:38:43`;

/** dead-app.spec.ts: an assertion that needs the app to have started, with its JavaScript blocked. */
export const deadAppHeading = `Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'todos' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'todos' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'todos' })


  11 |   await page.route('**/js/bundle.js', (route) => route.abort());
  12 |   await page.goto('https://demo.playwright.dev/todomvc');
> 13 |   await expect(page.getByRole('heading', { name: 'todos' })).toBeVisible();
     |                                                              ^
  14 | });
  15 |
    at C:\\Users\\you\\playwright-practice\\tests\\dead-app.spec.ts:13:62`;

/** choosing.spec.ts, test A: a whole-text match against "2 items left". */
export const totalText = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('todo-count')
Expected: "2"
Received: "2 items left"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByTestId('todo-count') with timeout 5000ms
  - waiting for getByTestId('todo-count')
    14 × locator resolved to <span class="todo-count" data-testid="todo-count">…</span>
       - unexpected value "2 items left"


  12 |
  13 | test('A: toHaveText on the footer', async ({ page }) => {
> 14 |   await expect(page.getByTestId('todo-count')).toHaveText('2');
     |                                                ^
  15 | });
  16 |
  17 | test('B: toContainText on the footer', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\choosing.spec.ts:14:48`;

/** choosing.spec.ts, test C: an element that is in the page but not shown. */
export const editHidden = `Error: expect(locator).toBeVisible() failed

Locator:  getByLabel('Edit').first()
Expected: visible
Received: hidden
Timeout:  5000ms

Call log:
  - Expect "toBeVisible" getByLabel('Edit').first() with timeout 5000ms
  - waiting for getByLabel('Edit').first()
    14 × locator resolved to <input class="edit" value="buy milk" aria-label="Edit"/>
       - unexpected value "hidden"


  20 |
  21 | test('C: toBeVisible on the edit box', async ({ page }) => {
> 22 |   await expect(page.getByLabel('Edit').first()).toBeVisible();
     |                                                 ^
  23 | });
  24 |
  25 | test('D: toBeAttached on the edit box', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\choosing.spec.ts:22:49`;

/** choosing.spec.ts, test E: reading the text of an input. */
export const inputText = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByPlaceholder('What needs to be done?')
Expected: "draft"
Received: ""
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByPlaceholder('What needs to be done?') with timeout 5000ms
  - waiting for getByPlaceholder('What needs to be done?')
    14 × locator resolved to <input class="new-todo" placeholder="What needs to be done?"/>
       - unexpected value ""


  30 |   const input = page.getByPlaceholder('What needs to be done?');
  31 |   await input.fill('draft');
> 32 |   await expect(input).toHaveText('draft');
     |                       ^
  33 | });
  34 |
  35 | test('F: toHaveValue on an input', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\choosing.spec.ts:32:23`;

/** classes.spec.ts: one class asked of an element that has two. */
export const classEditing = `Error: expect(locator).toHaveClass(expected) failed

Locator:  getByTestId('todo-item').first()
Expected: "editing"
Received: "completed editing"
Timeout:  5000ms

Call log:
  - Expect "toHaveClass" getByTestId('todo-item').first() with timeout 5000ms
  - waiting for getByTestId('todo-item').first()
    14 × locator resolved to <li data-testid="todo-item" class="completed editing">…</li>
       - unexpected value "completed editing"


  10 |   await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().check();
  11 |   await page.getByTestId('todo-title').first().dblclick();
> 12 |   await expect(page.getByTestId('todo-item').first()).toHaveClass('editing');
     |                                                       ^
  13 | });
  14 |
    at C:\\Users\\you\\playwright-practice\\tests\\classes.spec.ts:12:55`;

/** tasks.spec.ts, test 3: the right texts in the wrong order. */
export const arrayOrder = `Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('listitem')
Timeout: 5000ms
- Expected  - 1
+ Received  + 1

  Array [
-   "Call Anu",
    "Pay rent",
+   "Call Anu",
    "Book tickets",
  ]

Call log:
  - Expect "toHaveText" getByRole('listitem') with timeout 5000ms
  - waiting for getByRole('listitem')
    5 × locator resolved to 0 elements
    9 × locator resolved to 3 elements


  27 | test('3: the same texts, a different order', async ({ page }) => {
  28 |   await page.setContent(tasksPage);
> 29 |   await expect(page.getByRole('listitem')).toHaveText(['Call Anu', 'Pay rent', 'Book tickets']);
     |                                            ^
  30 | });
  31 |
  32 | test('4: one text missing from the list', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\tasks.spec.ts:29:44`;

/** tasks.spec.ts, test 4: an array one item shorter than the list. */
export const arrayMissing = `Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('listitem')
Timeout: 5000ms
- Expected  - 0
+ Received  + 1

  Array [
    "Pay rent",
    "Call Anu",
+   "Book tickets",
  ]

Call log:
  - Expect "toHaveText" getByRole('listitem') with timeout 5000ms
  - waiting for getByRole('listitem')
    5 × locator resolved to 0 elements
    9 × locator resolved to 3 elements


  32 | test('4: one text missing from the list', async ({ page }) => {
  33 |   await page.setContent(tasksPage);
> 34 |   await expect(page.getByRole('listitem')).toHaveText(['Pay rent', 'Call Anu']);
     |                                            ^
  35 | });
  36 |
  37 | test('5: a count that does not match', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\tasks.spec.ts:34:44`;

/** tasks.spec.ts, test 5: toHaveCount with the wrong number. */
export const countWrong = `Error: expect(locator).toHaveCount(expected) failed

Locator:  getByRole('listitem')
Expected: 2
Received: 3
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" getByRole('listitem') with timeout 5000ms
  - waiting for getByRole('listitem')
    5 × locator resolved to 0 elements
      - unexpected value "0"
    9 × locator resolved to 3 elements
      - unexpected value "3"


  37 | test('5: a count that does not match', async ({ page }) => {
  38 |   await page.setContent(tasksPage);
> 39 |   await expect(page.getByRole('listitem')).toHaveCount(2);
     |                                            ^
  40 | });
  41 |
    at C:\\Users\\you\\playwright-practice\\tests\\tasks.spec.ts:39:44`;

/** toast.spec.ts, test D: .not.toHaveText on an element that is not there. */
export const toastNotHaveText = `Error: expect(locator).not.toHaveText(expected) failed

Locator: getByTestId('toats')
Expected: not "Saved"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "not toHaveText" getByTestId('toats') with timeout 5000ms
  - waiting for getByTestId('toats')


  33 |   await page.setContent(toastPage(false));
  34 |   await page.getByRole('button', { name: 'Save' }).click();
> 35 |   await expect(page.getByTestId('toats')).not.toHaveText('Saved');
     |                                               ^
  36 | });
  37 |
  38 | test('E: still there, not.toBeVisible', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\toast.spec.ts:35:47`;

/** negation.spec.ts: .not.toHaveText on a banner that is not in the page. */
export const bannerNotHaveText = `Error: expect(locator).not.toHaveText(expected) failed

Locator: getByTestId('error-banner')
Expected: not "Something broke"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "not toHaveText" getByTestId('error-banner') with timeout 5000ms
  - waiting for getByTestId('error-banner')


  22 |
  23 | test('not.toHaveText on something that is not there', async ({ page }) => {
> 24 |   await expect(page.getByTestId('error-banner')).not.toHaveText('Something broke');
     |                                                      ^
  25 | });
  26 |
    at C:\\Users\\you\\playwright-practice\\tests\\negation.spec.ts:24:54`;

/** beyond-dom.spec.ts: expect.poll on what TodoMVC saves, asking for 4 when there are 3. */
export const savedPollTimeout = `Error: expect(received).toBe(expected) // Object.is equality

Expected: 4
Received: 3

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate

  14 |
  15 | test('poll: how many todos are saved', async ({ page }) => {
> 16 |   await expect.poll(() => savedCount(page)).toBe(4);
     |                                             ^
  17 | });
  18 |
  19 | test('poll with a short timeout', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\beyond-dom.spec.ts:16:45`;

/** toast.spec.ts, test E: .not.toBeVisible on a toast that never leaves. */
export const toastStaysNot = `Error: expect(locator).not.toBeVisible() failed

Locator:  getByTestId('toast')
Expected: not visible
Received: visible
Timeout:  5000ms

Call log:
  - Expect "not toBeVisible" getByTestId('toast') with timeout 5000ms
  - waiting for getByTestId('toast')
    14 × locator resolved to <p data-testid="toast">Saved</p>
       - unexpected value "visible"


  39 |   await page.setContent(toastPage(true));
  40 |   await page.getByRole('button', { name: 'Save' }).click();
> 41 |   await expect(page.getByTestId('toast')).not.toBeVisible();
     |                                               ^
  42 | });
  43 |
  44 | test('F: still there, toBeHidden', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\toast.spec.ts:41:47`;

/** toast.spec.ts, test F: toBeHidden on the same toast. */
export const toastStaysHidden = `Error: expect(locator).toBeHidden() failed

Locator:  getByTestId('toast')
Expected: hidden
Received: visible
Timeout:  5000ms

Call log:
  - Expect "toBeHidden" getByTestId('toast') with timeout 5000ms
  - waiting for getByTestId('toast')
    14 × locator resolved to <p data-testid="toast">Saved</p>
       - unexpected value "visible"


  45 |   await page.setContent(toastPage(true));
  46 |   await page.getByRole('button', { name: 'Save' }).click();
> 47 |   await expect(page.getByTestId('toast')).toBeHidden();
     |                                           ^
  48 | });
  49 |
  50 | test('G: three matches, not.toBeVisible', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\toast.spec.ts:47:43`;

/** toast.spec.ts, test G: a locator that matches three elements. */
export const toastStrict = `Error: expect(locator).not.toBeVisible() failed

Locator: getByTestId('toast')
Expected: not visible
Error: strict mode violation: getByTestId('toast') resolved to 3 elements:
    1) <p data-testid="toast">Saved</p> aka getByText('Saved')
    2) <p data-testid="toast">Sent</p> aka getByText('Sent')
    3) <p data-testid="toast">Shared</p> aka getByText('Shared')

Call log:
  - Expect "not toBeVisible" getByTestId('toast') with timeout 5000ms
  - waiting for getByTestId('toast')


  50 | test('G: three matches, not.toBeVisible', async ({ page }) => {
  51 |   await page.setContent('<p data-testid="toast">Saved</p><p data-testid="toast">Sent</p><p data-testid="toast">Shared</p>');
> 52 |   await expect(page.getByTestId('toast')).not.toBeVisible();
     |                                               ^
  53 | });
  54 |
  55 | test('H: three matches, toBeHidden', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\toast.spec.ts:52:47`;

/** profile.spec.ts: plain expect, two mismatches, one message. */
export const profileHard = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('plan')
Expected: "Pro"
Received: "Free"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByTestId('plan') with timeout 5000ms
  - waiting for getByTestId('plan')
    14 × locator resolved to <span data-testid="plan">Free</span>
       - unexpected value "Free"


  11 |   await page.setContent(profilePage);
  12 |   await expect(page.getByTestId('name')).toHaveText('Anu Rao');
> 13 |   await expect(page.getByTestId('plan')).toHaveText('Pro');
     |                                          ^
  14 |   await expect(page.getByTestId('city')).toHaveText('Pune');
  15 |   await expect(page.getByTestId('email')).toHaveText('anu@example.com');
  16 | });
    at C:\\Users\\you\\playwright-practice\\tests\\profile.spec.ts:13:42`;

/** profile.spec.ts: expect.soft, two mismatches, two messages. */
export const profileSoft = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('plan')
Expected: "Pro"
Received: "Free"
Timeout:  5000ms

Call log:
  - Expect "soft toHaveText" getByTestId('plan') with timeout 5000ms
  - waiting for getByTestId('plan')
    14 × locator resolved to <span data-testid="plan">Free</span>
       - unexpected value "Free"


  19 |   await page.setContent(profilePage);
  20 |   await expect.soft(page.getByTestId('name')).toHaveText('Anu Rao');
> 21 |   await expect.soft(page.getByTestId('plan')).toHaveText('Pro');
     |                                               ^
  22 |   await expect.soft(page.getByTestId('city')).toHaveText('Pune');
  23 |   await expect.soft(page.getByTestId('email')).toHaveText('anu@example.com');
  24 | });
    at C:\\Users\\you\\playwright-practice\\tests\\profile.spec.ts:21:47

Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('city')
Expected: "Pune"
Received: "Hyderabad"
Timeout:  5000ms

Call log:
  - Expect "soft toHaveText" getByTestId('city') with timeout 5000ms
  - waiting for getByTestId('city')
    14 × locator resolved to <span data-testid="city">Hyderabad</span>
       - unexpected value "Hyderabad"


  20 |   await expect.soft(page.getByTestId('name')).toHaveText('Anu Rao');
  21 |   await expect.soft(page.getByTestId('plan')).toHaveText('Pro');
> 22 |   await expect.soft(page.getByTestId('city')).toHaveText('Pune');
     |                                               ^
  23 |   await expect.soft(page.getByTestId('email')).toHaveText('anu@example.com');
  24 | });
  25 |
    at C:\\Users\\you\\playwright-practice\\tests\\profile.spec.ts:22:47`;

/** login.spec.ts: the sign-in check written as expect.soft. */
export const loginSoft = `Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Welcome, Anu' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "soft toBeVisible" getByRole('heading', { name: 'Welcome, Anu' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Welcome, Anu' })


  20 |   await page.getByLabel('Password').fill('guess');
  21 |   await page.getByRole('button', { name: 'Sign in' }).click();
> 22 |   await expect.soft(page.getByRole('heading', { name: 'Welcome, Anu' })).toBeVisible();
     |                                                                          ^
  23 |   await expect.soft(page.getByTestId('balance')).toHaveText('$120.00');
  24 |   await expect.soft(page.getByTestId('plan')).toHaveText('Pro');
  25 | });
    at C:\\Users\\you\\playwright-practice\\tests\\login.spec.ts:22:74

Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('balance')
Expected: "$120.00"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "soft toHaveText" getByTestId('balance') with timeout 5000ms
  - waiting for getByTestId('balance')


  21 |   await page.getByRole('button', { name: 'Sign in' }).click();
  22 |   await expect.soft(page.getByRole('heading', { name: 'Welcome, Anu' })).toBeVisible();
> 23 |   await expect.soft(page.getByTestId('balance')).toHaveText('$120.00');
     |                                                  ^
  24 |   await expect.soft(page.getByTestId('plan')).toHaveText('Pro');
  25 | });
  26 |
    at C:\\Users\\you\\playwright-practice\\tests\\login.spec.ts:23:50

Error: expect(locator).toHaveText(expected) failed

Locator: getByTestId('plan')
Expected: "Pro"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "soft toHaveText" getByTestId('plan') with timeout 5000ms
  - waiting for getByTestId('plan')


  22 |   await expect.soft(page.getByRole('heading', { name: 'Welcome, Anu' })).toBeVisible();
  23 |   await expect.soft(page.getByTestId('balance')).toHaveText('$120.00');
> 24 |   await expect.soft(page.getByTestId('plan')).toHaveText('Pro');
     |                                               ^
  25 | });
  26 |
    at C:\\Users\\you\\playwright-practice\\tests\\login.spec.ts:24:47`;

/** login-hard.spec.ts: the sign-in check as a plain expect. */
export const loginHard = `Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Welcome, Anu' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'Welcome, Anu' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Welcome, Anu' })


  19 |   await page.getByLabel('Password').fill('guess');
  20 |   await page.getByRole('button', { name: 'Sign in' }).click();
> 21 |   await expect(page.getByRole('heading', { name: 'Welcome, Anu' })).toBeVisible();
     |                                                                     ^
  22 |   await expect.soft(page.getByTestId('balance')).toHaveText('$120.00');
  23 |   await expect.soft(page.getByTestId('plan')).toHaveText('Pro');
  24 | });
    at C:\\Users\\you\\playwright-practice\\tests\\login-hard.spec.ts:21:69`;

/** jobs.spec.ts, test A: one reading of a value that is still changing. */
export const jobsSnapshot = `Error: expect(received).toBe(expected) // Object.is equality

Expected: 0
Received: 3

  15 | test('A: read once', async ({ page }) => {
  16 |   await startJobs(page, 300);
> 17 |   expect(await pending(page)).toBe(0);
     |                               ^
  18 | });
  19 |
  20 | test('B: poll, jobs take 1 second', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\jobs.spec.ts:17:31`;

/** jobs.spec.ts, test C: expect.poll with its default 5 seconds. */
export const jobsPollTimeout = `Error: expect(received).toBe(expected) // Object.is equality

Expected: 0
Received: 2

Call Log:
- Timeout 5000ms exceeded while waiting on the predicate

  25 | test('C: poll, jobs take 7.5 seconds', async ({ page }) => {
  26 |   await startJobs(page, 2500);
> 27 |   await expect.poll(() => pending(page)).toBe(0);
     |                                          ^
  28 | });
  29 |
  30 | test('D: poll with its own timeout', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\jobs.spec.ts:27:42`;

/** refresh.spec.ts: one click, then an assertion that keeps waiting for a change that needs another click. */
export const refreshPending = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('status')
Expected: "Done"
Received: "Pending"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByTestId('status') with timeout 5000ms
  - waiting for getByTestId('status')
    14 × locator resolved to <p data-testid="status">Pending</p>
       - unexpected value "Pending"


  15 |   await page.setContent(reportPage);
  16 |   await page.getByRole('button', { name: 'Refresh' }).click();
> 17 |   await expect(page.getByTestId('status')).toHaveText('Done');
     |                                            ^
  18 | });
  19 |
    at C:\\Users\\you\\playwright-practice\\tests\\refresh.spec.ts:17:44`;

/** refresh-giveup.spec.ts: a toPass block that gives up after 3 seconds. */
export const refreshGiveUp = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('status')
Expected: "Archived"
Received: "Done"
Timeout:  500ms

Call log:
  - Expect "toHaveText" getByTestId('status') with timeout 500ms
  - waiting for getByTestId('status')
    6 × locator resolved to <p data-testid="status">Done</p>
      - unexpected value "Done"


Call Log:
- Timeout 3000ms exceeded while waiting on the predicate

  16 |     await page.getByRole('button', { name: 'Refresh' }).click();
  17 |     await expect(page.getByTestId('status')).toHaveText('Archived', { timeout: 500 });
> 18 |   }).toPass({ timeout: 3000 });
     |      ^
  19 | });
  20 |
    at C:\\Users\\you\\playwright-practice\\tests\\refresh-giveup.spec.ts:18:6`;

/** checkout.spec.ts: green on an app that ignores the discount code. */
export const checkoutPassed = `Total: $50.00

  1 passed (591ms)`;

/** team.spec.ts: a loop over a list that had not arrived yet. */
export const teamLoopPassed = `checking 0 members

  1 passed (527ms)`;

/** save.spec.ts: green on a save that never finishes. */
export const savePassed = `Save

Saving...

  1 passed (576ms)`;
