/**
 * Real Playwright output for Module 2. Generated from captured runs: do not
 * retype by hand.
 *
 * Every block was produced by running a deliberately broken test with
 * Playwright 1.65.2 (`npx playwright test <file> --project=chromium`, in a
 * project made by `npm init playwright@latest` with its default config) and
 * copying the error from the terminal. Two things differ from the raw output,
 * and nothing else:
 *  - the reporter's 4-space block indent is removed (the caret still lines up)
 *  - the path in the last `at …` line is shown as C:\Users\you\playwright-practice
 *
 * getStartdNotFound and buttonNotLink are 30-second test timeouts that did print a call log. A missing
 * locator usually does (5 of 5 runs on 1.65.2), but whether it prints is a race: see tests/timeout-output.test.ts.
 *
 * The `N ×` counts in call logs depend on machine speed, so she may see 12
 * or 15. If Playwright's output format changes, re-run the break and replace
 * the block.
 */

/** first.spec.ts with `/TodoMVC/` changed to `/Selenium/` (Module 1, Lesson 5). */
export const titleSelenium = `Error: expect(page).toHaveTitle(expected) failed

Expected pattern: /Selenium/
Received string:  "React • TodoMVC"
Timeout: 5000ms

Call log:
  - Expect "toHaveTitle" with timeout 5000ms
    14 × locator resolved to <html lang="en" data-framework="typescript">…</html>
       - unexpected value "React • TodoMVC"


  3 | test('todo app has the right title', async ({ page }) => {
  4 |   await page.goto('https://demo.playwright.dev/todomvc');
> 5 |   await expect(page).toHaveTitle(/Selenium/);
    |                      ^
  6 | });
  7 |
    at C:\\Users\\you\\playwright-practice\\tests\\first.spec.ts:5:22`;

/** A test that checks the Installation heading but never clicks Get started. */
export const installationHeading = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('heading', { level: 1 })
Expected: "Installation"
Received: "Playwright enables reliable web automation for testing, scripting, and AI agents."
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('heading', { level: 1 }) with timeout 5000ms
  - waiting for getByRole('heading', { level: 1 })
    14 × locator resolved to <h1 class="hero__title heroTitle_ohkl">…</h1>
       - unexpected value "Playwright enables reliable web automation for testing, scripting, and AI agents."


  3 | test('installation page heading', async ({ page }) => {
  4 |   await page.goto('https://playwright.dev/');
> 5 |   await expect(page.getByRole('heading', { level: 1 })).toHaveText('Installation');
    |                                                         ^
  6 | });
  7 |
    at C:\\Users\\you\\playwright-practice\\tests\\installation.spec.ts:5:57`;

/** example.spec.ts with 'Get started' misspelled as 'Get startd'. */
export const getStartdNotFound = `Test timeout of 30000ms exceeded.

Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('link', { name: 'Get startd' })


  12 |
  13 |   // Click the get started link.
> 14 |   await page.getByRole('link', { name: 'Get startd' }).click();
     |                                                        ^
  15 |
  16 |   // Expects page to have a heading with the name of Installation.
  17 |   await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
    at C:\\Users\\you\\playwright-practice\\tests\\example.spec.ts:14:56`;

/** example.spec.ts with getByRole('link', …) changed to getByRole('button', …). */
export const buttonNotLink = `Test timeout of 30000ms exceeded.

Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Get started' })


  12 |
  13 |   // Click the get started link.
> 14 |   await page.getByRole('button', { name: 'Get started' }).click();
     |                                                           ^
  15 |
  16 |   // Expects page to have a heading with the name of Installation.
  17 |   await expect(page.getByRole('heading', { name: 'Installation' })).toBeVisible();
    at C:\\Users\\you\\playwright-practice\\tests\\example.spec.ts:14:59`;

/** The gym's Shopwise page (data-gym anchors removed, as the gym does), clicking getByRole('button', { name: 'Add to cart' }).
 * Cut before the code frame, which only shows the setContent line used to load the page. */
export const shopwiseStrict = `Error: locator.click: Error: strict mode violation: getByRole('button', { name: 'Add to cart' }) resolved to 5 elements:
    1) <button class="btn" type="button">Add to cart</button> aka getByRole('listitem').filter({ hasText: 'Wireless Headphones ₹2,499' }).getByRole('button')
    2) <button class="btn" type="button">Add to cart</button> aka getByRole('listitem').filter({ hasText: 'Studio Headphones ₹4,999 Add' }).getByRole('button')
    3) <button class="btn" type="button">Add to cart</button> aka getByRole('listitem').filter({ hasText: 'Bluetooth Speaker ₹1,799 Add' }).getByRole('button')
    4) <button class="btn" type="button">Add to cart</button> aka getByRole('listitem').filter({ hasText: 'Wireless Earbuds ₹1,999 Add' }).getByRole('button')
    5) <button disabled class="btn" type="button">Add to cart</button> aka getByRole('listitem').filter({ hasText: 'Soundbar ₹8,999 Sold out Add' }).getByRole('button')

Call log:
  - waiting for getByRole('button', { name: 'Add to cart' })`;

/** playwright.dev/docs/intro, clicking getByRole('link', { name: 'Playwright' }). */
export const logoStrict = `Error: locator.click: Error: strict mode violation: getByRole('link', { name: 'Playwright' }) resolved to 9 elements:
    1) <a href="/" class="navbar__brand">…</a> aka getByRole('link', { name: 'Playwright logo Playwright' })
    2) <a class="" href="/docs/intro#installing-playwright">How to install Playwright</a> aka getByRole('link', { name: 'How to install Playwright' })
    3) <a translate="no" class="hash-link" href="#installing-playwright" title="Direct link to Installing Playwright" aria-label="Direct link to Installing Playwright">​</a> aka getByRole('link', { name: 'Direct link to Installing' })
    4) <a class="" href="/docs/test-configuration">playwright.config</a> aka getByRole('link', { name: 'playwright.config' }).first()
    5) <a class="" href="/docs/test-configuration">playwright.config</a> aka getByRole('link', { name: 'playwright.config' }).nth(1)
    6) <a translate="no" class="hash-link" href="#updating-playwright" title="Direct link to Updating Playwright" aria-label="Direct link to Updating Playwright">​</a> aka getByRole('link', { name: 'Direct link to Updating' })
    7) <a href="#installing-playwright" class="table-of-contents__link toc-highlight">Installing Playwright</a> aka getByRole('link', { name: 'Installing Playwright', exact: true })
    8) <a href="#updating-playwright" class="table-of-contents__link toc-highlight">Updating Playwright</a> aka getByRole('link', { name: 'Updating Playwright', exact: true })
    9) <a target="_blank" rel="noopener noreferrer" class="footer__link-item" href="https://learn.microsoft.com/en-us/training/modules/build-with-playwright/">…</a> aka getByRole('link', { name: 'Playwright Training(opens in' })

Call log:
  - waiting for getByRole('link', { name: 'Playwright' })


  3 | test('logo goes home', async ({ page }) => {
  4 |   await page.goto('https://playwright.dev/docs/intro');
> 5 |   await page.getByRole('link', { name: 'Playwright' }).click();
    |                                                        ^
  6 |   await expect(page).toHaveURL('https://playwright.dev/');
  7 | });
  8 |
    at C:\\Users\\you\\playwright-practice\\tests\\logo.spec.ts:5:56`;

/** TodoMVC with two todos, expecting the count to read '2 item left'. */
export const todoCountMismatch = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('todo-count')
Expected: "2 item left"
Received: "2 items left"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByTestId('todo-count') with timeout 5000ms
  - waiting for getByTestId('todo-count')
    14 × locator resolved to <span class="todo-count" data-testid="todo-count">…</span>
       - unexpected value "2 items left"


   8 |   await newTodo.fill('call mum');
   9 |   await newTodo.press('Enter');
> 10 |   await expect(page.getByTestId('todo-count')).toHaveText('2 item left');
     |                                                ^
  11 | });
  12 |
    at C:\\Users\\you\\playwright-practice\\tests\\todos.spec.ts:10:48`;

/** covered.spec.ts: a cookie banner lies over the Sign in button. */
export const cookieBannerCovered = `TimeoutError: locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Sign in' })
    - locator resolved to <button onclick="document.querySelector('h1').textContent = 'Signed in'">Sign in</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="cookie-banner">…</div> intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div class="cookie-banner">…</div> intercepts pointer events
    - retrying click action
      - waiting 100ms
    19 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div class="cookie-banner">…</div> intercepts pointer events
     - retrying click action
       - waiting 500ms


  10 |     </div>
  11 |   \`);
> 12 |   await page.getByRole('button', { name: 'Sign in' }).click({ timeout: 10000 });
     |                                                       ^
  13 |   await expect(page.getByRole('heading')).toHaveText('Signed in');
  14 | });
  15 |
    at C:\\Users\\you\\playwright-practice\\tests\\covered.spec.ts:12:55`;

/** A newsletter dialog lies over the Add to cart button. */
export const newsletterCovered = `TimeoutError: locator.click: Timeout 10000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Add to cart' })
    - locator resolved to <button>Add to cart</button>
  - attempting click action
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div role="dialog" class="newsletter">…</div> intercepts pointer events
    - retrying click action
    - waiting 20ms
    2 × waiting for element to be visible, enabled and stable
      - element is visible, enabled and stable
      - scrolling into view if needed
      - done scrolling
      - <div role="dialog" class="newsletter">…</div> intercepts pointer events
    - retrying click action
      - waiting 100ms
    19 × waiting for element to be visible, enabled and stable
       - element is visible, enabled and stable
       - scrolling into view if needed
       - done scrolling
       - <div role="dialog" class="newsletter">…</div> intercepts pointer events
     - retrying click action
       - waiting 500ms


  11 |     </div>
  12 |   \`);
> 13 |   await page.getByRole('button', { name: 'Add to cart' }).click({ timeout: 10000 });
     |                                                           ^
  14 | });
  15 |
    at C:\\Users\\you\\playwright-practice\\tests\\cart.spec.ts:13:59`;
