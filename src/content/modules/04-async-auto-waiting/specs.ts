/**
 * The test files used in Module 4: the ones she runs in her real tasks, and
 * the ones whose captured output appears inside lessons. They live here as
 * plain strings so the lessons and the capture script read the same text.
 *
 * Every one of these was run with Playwright 1.65.2; see real-output.ts for
 * what they printed. The pages are built with `page.setContent` or a route,
 * so no website is needed and nothing depends on the network, except the
 * placeholder spec, which uses the same TodoMVC demo as Modules 1 to 3.
 */

/* ---------- Lesson 1 ---------- */

/** Real task: what `page.goto(...)` hands back before you `await` it. */
export const placeholderSpec = `import { test } from '@playwright/test';

test('placeholder', async ({ page }) => {
  console.log('1 before the call');
  const nav = page.goto('https://demo.playwright.dev/todomvc');
  console.log('2 after the call, is nav a Promise?', nav instanceof Promise);
  await nav;
  console.log('3 after the await, the title is', await page.title());
});`;

/** Captured for the Do step: a Promise printed where a value was wanted. */
export const titleSpec = `import { test } from '@playwright/test';

test('title', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const title = page.title();
  console.log('Title is', title);
});`;

/* ---------- Lesson 2 ---------- */

/** Captured for the Do step: listening for the popup after the click that opens it. */
export const termsSpec = `import { test, expect } from '@playwright/test';

test('terms opens in a new tab', async ({ page }) => {
  await page.setContent(\`<a href="#" onclick="window.open('about:blank#terms'); return false">Terms</a>\`);
  await page.getByRole('link', { name: 'Terms' }).click();
  const popup = await page.waitForEvent('popup');
  await expect(popup).toHaveURL(/terms/);
});`;

/** Real task: the same idea three ways. The first one times out after 3 seconds. */
export const popupSpec = `import { test, expect } from '@playwright/test';

const helpPage = \`<a href="#" onclick="window.open('about:blank#help'); return false">Help</a>\`;

test('listen after the click', async ({ page }) => {
  await page.setContent(helpPage);
  await page.getByRole('link', { name: 'Help' }).click();
  const popup = await page.waitForEvent('popup', { timeout: 3000 });
  await expect(popup).toHaveURL(/help/);
});

test('listen before the click', async ({ page }) => {
  await page.setContent(helpPage);
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Help' }).click();
  const popup = await popupPromise;
  await expect(popup).toHaveURL(/help/);
});

test('start both together', async ({ page }) => {
  await page.setContent(helpPage);
  const [popup] = await Promise.all([
    page.waitForEvent('popup'),
    page.getByRole('link', { name: 'Help' }).click(),
  ]);
  await expect(popup).toHaveURL(/help/);
});`;

/* ---------- Lesson 3 ---------- */

/** Captured for the Do step: a slow dashboard, a missing await on goto. */
export const dashboardSpec = `import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  // The dashboard takes 6 seconds to answer, like a busy CI machine.
  await page.route('**/app', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 6000));
    await route.fulfill({ contentType: 'text/html', body: '<h1>Dashboard</h1><button>Refresh</button>' });
  });
});

test('refresh the dashboard', async ({ page }) => {
  page.goto('http://example.test/app');
  const heading = page.getByRole('heading', { name: 'Dashboard' });
  await expect(heading).toBeVisible();
  const refresh = page.getByRole('button', { name: 'Refresh' });
  refresh.click();
});`;

/** Real task, part 1: the teardown. */
export const teardownSpec = `import { test, expect } from '@playwright/test';

const savePage = \`
  <button onclick="setTimeout(() => document.querySelector('p').textContent = 'Saved', 1000)">Save</button>
  <p></p>\`;

test('save', async ({ page }) => {
  await page.setContent(savePage);
  page.getByRole('button', { name: 'Save' }).click();
});`;

/** Real task, part 2: the racing, with a dial (DELAY) that stands in for a slow machine. */
export const racingSpec = `import { test, expect } from '@playwright/test';

const DELAY = 200; // how long the app takes to answer, in milliseconds

test('open the dashboard', async ({ page }) => {
  await page.route('**/app', async (route) => {
    await new Promise((resolve) => setTimeout(resolve, DELAY));
    await route.fulfill({ contentType: 'text/html', body: '<h1>Dashboard</h1>' });
  });
  page.goto('http://example.test/app');
  await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
});`;

/* ---------- Lesson 4 ---------- */

/** Captured for the Do step: a button that never stops moving. */
export const movingSpec = `import { test } from '@playwright/test';

test('click the pulsing button', async ({ page }) => {
  await page.setContent(\`
    <style>
      button { position: absolute; left: 0; animation: slide 1s infinite alternate; }
      @keyframes slide { to { left: 300px; } }
    </style>
    <button onclick="document.title = 'clicked'">Go</button>\`);
  await page.getByRole('button', { name: 'Go' }).click({ timeout: 2000 });
});`;

/** Real task: three pages that are not ready yet, then one that never is. */
export const actionabilitySpec = `import { test, expect } from '@playwright/test';

test('a button that slides in', async ({ page }) => {
  await page.setContent(\`
    <style>
      button { position: absolute; left: 0; animation: slide 1s forwards; }
      @keyframes slide { to { left: 300px; } }
    </style>
    <button onclick="document.title = 'clicked'">Go</button>\`);
  const start = Date.now();
  await page.getByRole('button', { name: 'Go' }).click({ timeout: 5000 });
  console.log('the click took', Date.now() - start, 'ms');
  await expect(page).toHaveTitle('clicked');
});

test('a button that is disabled for a while', async ({ page }) => {
  await page.setContent(\`
    <button disabled onclick="document.title = 'clicked'">Go</button>
    <script>setTimeout(() => document.querySelector('button').disabled = false, 1500)</script>\`);
  await page.getByRole('button', { name: 'Go' }).click();
  await expect(page).toHaveTitle('clicked');
});

test('a button with opacity 0', async ({ page }) => {
  await page.setContent(\`<button style="opacity: 0" onclick="document.title = 'clicked'">Go</button>\`);
  await page.getByRole('button', { name: 'Go' }).click({ timeout: 2000 });
  await expect(page).toHaveTitle('clicked');
});`;

/* ---------- Lesson 5 ---------- */

const ordersPage = `
    <button>Search</button>
    <p>Searching...</p>
    <table><tr><th>Order</th></tr></table>
    <script>
      document.querySelector('button').onclick = () => setTimeout(() => {
        document.querySelector('p').textContent = '3 orders';
        document.querySelector('table').innerHTML += '<tr><td>#1</td></tr><tr><td>#2</td></tr><tr><td>#3</td></tr>';
      }, 800);
    </script>`;

/** Captured for the Do step: a snapshot count inside expect. */
export const rowsSpec = `import { test, expect } from '@playwright/test';

test('search finds three orders', async ({ page }) => {
  await page.setContent(\`${ordersPage}\`);
  await page.getByRole('button', { name: 'Search' }).click();
  const rows = page.getByRole('row');
  expect(await rows.count()).toBe(4);
});`;

/** Real task: two snapshot reads and one retrying check, side by side. */
export const snapshotSpec = `import { test, expect } from '@playwright/test';

const ordersPage = \`${ordersPage}\`;

test('A: read the text once', async ({ page }) => {
  await page.setContent(ordersPage);
  await page.getByRole('button', { name: 'Search' }).click();
  expect(await page.locator('p').textContent()).toBe('3 orders');
});

test('B: count once', async ({ page }) => {
  await page.setContent(ordersPage);
  await page.getByRole('button', { name: 'Search' }).click();
  expect(await page.getByRole('row').count()).toBe(4);
});

test('C: keep checking', async ({ page }) => {
  await page.setContent(ordersPage);
  await page.getByRole('button', { name: 'Search' }).click();
  await expect(page.locator('p')).toHaveText('3 orders');
  await expect(page.getByRole('row')).toHaveCount(4);
});`;
