/**
 * The test files used in Module 9: the ones she runs in her real tasks, and
 * the ones whose captured output appears inside lessons. They live here as
 * plain strings so the lessons and the capture read the same text.
 * Each one is a complete spec (or a complete set of files): it runs as it stands.
 *
 * Every one of these was run with Playwright 1.65.2; see real-output.ts for
 * what they printed. Every page is built with `page.setContent`, or answered
 * by `page.route` on a made-up `.test` address, so no website is needed.
 * They run in a project made by `npm init playwright@latest`, whose config
 * has `fullyParallel: true`. Several of them depend on that.
 */

/* ---------- Lesson 1: describe blocks and hooks ---------- */

/** Predict and real task: a beforeAll that says which worker it ran in, and four tests that each open a page. */
export const hooksSpec = `import { test, expect } from '@playwright/test';

test.beforeAll(async ({}, workerInfo) => {
  console.log(\`beforeAll ran in worker \${workerInfo.workerIndex}\`);
});

test('one', async ({ page }) => {
  await page.setContent('<h1>One</h1>');
  await expect(page.getByRole('heading')).toHaveText('One');
});

test('two', async ({ page }) => {
  await page.setContent('<h1>Two</h1>');
  await expect(page.getByRole('heading')).toHaveText('Two');
});

test('three', async ({ page }) => {
  await page.setContent('<h1>Three</h1>');
  await expect(page.getByRole('heading')).toHaveText('Three');
});

test('four', async ({ page }) => {
  await page.setContent('<h1>Four</h1>');
  await expect(page.getByRole('heading')).toHaveText('Four');
});`;

/** Do: a beforeAll that creates a user, where the app refuses a second user with the same email. */
export const usersSpec = `import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

// A stand-in for "create a user in the app": it refuses a second user with the same email.
function createUser(email: string) {
  mkdirSync('.users', { recursive: true });
  try {
    writeFileSync(\`.users/\${email}.json\`, '{}', { flag: 'wx' });
  } catch {
    throw new Error(\`user \${email} already exists\`);
  }
}

test.beforeAll(async () => {
  createUser('qa@example.com');
});

test('profile', async ({ page }) => {
  await page.setContent('<h1>Profile</h1>');
  await expect(page.getByRole('heading')).toHaveText('Profile');
});

test('orders', async ({ page }) => {
  await page.setContent('<h1>Orders</h1>');
  await expect(page.getByRole('heading')).toHaveText('Orders');
});

test('settings', async ({ page }) => {
  await page.setContent('<h1>Settings</h1>');
  await expect(page.getByRole('heading')).toHaveText('Settings');
});

test('help', async ({ page }) => {
  await page.setContent('<h1>Help</h1>');
  await expect(page.getByRole('heading')).toHaveText('Help');
});`;

/* ---------- Lesson 2: the built-in fixtures ---------- */

/** Predict and real task: four tests that ask for different fixtures. A and C pass; B and D stop. */
export const askingSpec = `import { test, expect } from '@playwright/test';

test('A: asks for page', async ({ page }) => {
  await page.setContent('<h1>Hello</h1>');
  await expect(page.getByRole('heading')).toHaveText('Hello');
});

test('B: asks for request, uses page', async ({ request }) => {
  await page.setContent('<h1>Hello</h1>');
});

test('C: asks for browser only', async ({ browser }) => {
  expect(browser.contexts().length).toBe(0);
});

test('D: asks for browser and page', async ({ browser, page }) => {
  expect(browser.contexts().length).toBe(0);
});`;

/** Real task: the same four tests, corrected, and an API test that asks for request only. */
export const requestSpec = `import { test, expect } from '@playwright/test';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';

let server: Server;
let url = '';

// A tiny API on a free port, so there is something for \`request\` to call.
test.beforeAll(async () => {
  server = createServer((req, res) => {
    res.setHeader('content-type', 'application/json');
    res.end(JSON.stringify({ status: 'ok' }));
  });
  await new Promise<void>((done) => server.listen(0, done));
  url = \`http://localhost:\${(server.address() as AddressInfo).port}\`;
});

test.afterAll(() => {
  server.close();
});

test('api: asks for request only', async ({ request }) => {
  const response = await request.get(\`\${url}/health\`);
  expect(await response.json()).toEqual({ status: 'ok' });
});

test('browser: asks for browser only', async ({ browser }) => {
  expect(browser.contexts().length).toBe(0);
});

test('browser: asks for browser and page', async ({ browser, page }) => {
  expect(browser.contexts().length).toBe(1);
});`;

/* ---------- Lesson 3: your first fixture, and the use() call ---------- */

/** Predict and real task: a fixture that logs on each side of use(), and two tests that both ask for it. */
export const wrapSpec = `import { test as base } from '@playwright/test';

const test = base.extend<{ greeting: string }>({
  greeting: async ({}, use) => {
    console.log('fixture: start');
    await use('hello');
    console.log('fixture: finished');
  },
});

test('A: says the greeting', async ({ greeting }) => {
  console.log(\`test A says \${greeting}\`);
});

test('B: says it too', async ({ greeting }) => {
  console.log(\`test B says \${greeting}\`);
});`;

/** Real task, step 3: the same file with the first log moved to just after use(). */
export const wrapMovedSpec = `import { test as base } from '@playwright/test';

const test = base.extend<{ greeting: string }>({
  greeting: async ({}, use) => {
    await use('hello');
    console.log('fixture: start');
    console.log('fixture: finished');
  },
});

test('A: says the greeting', async ({ greeting }) => {
  console.log(\`test A says \${greeting}\`);
});

test('B: says it too', async ({ greeting }) => {
  console.log(\`test B says \${greeting}\`);
});`;

/** Do: the fill happens after use(), so the test sees an empty cart. The failure it makes is in real-output.ts. */
export const cartSpec = `import { test as base, expect } from '@playwright/test';

const test = base.extend<{ cart: string[] }>({
  cart: async ({}, use) => {
    const items: string[] = [];
    await use(items);
    items.push('pen');
  },
});

test('the cart has the pen', async ({ cart }) => {
  expect(cart).toEqual(['pen']);
});`;

/* ---------- Lesson 4: teardown, and a fixture that creates an account ---------- */

/** Predict: one fixture with a log on each side of use(). A asks, B does not, C asks and then stops. */
export const extendSpec = `import { test as base, expect } from '@playwright/test';

const test = base.extend<{ account: string }>({
  account: async ({}, use) => {
    console.log('setup: account created');
    await use('qa@example.com');
    console.log('teardown: account deleted');
  },
});

test('A: asks for account', async ({ account }) => {
  console.log(\`test A is using \${account}\`);
});

test('B: does not ask', async ({ page }) => {
  console.log('test B is running');
});

test('C: asks, then stops', async ({ account }) => {
  console.log('test C is running');
  expect(account).toBe('nobody@example.com');
});`;

/** Real task: a second fixture that asks for the first, one test that asks for nothing, and one that stops. */
export const composeSpec = `import { test as base, expect, type Page } from '@playwright/test';

const test = base.extend<{ account: string; signedIn: Page }>({
  account: async ({}, use) => {
    console.log('account: created');
    await use('qa@example.com');
    console.log('account: deleted');
  },
  signedIn: async ({ page, account }, use) => {
    console.log(\`signedIn: page opened for \${account}\`);
    await page.setContent(\`<h1>Signed in as \${account}</h1>\`);
    await use(page);
  },
});

test('uses signedIn', async ({ signedIn, account }) => {
  await expect(signedIn.getByRole('heading')).toHaveText(\`Signed in as \${account}\`);
});

test('asks for nothing', async () => {
  console.log('this test asks for nothing');
});

test('stops, and the teardown still runs', async ({ account }) => {
  expect(account).toBe('nobody@example.com');
});`;

/* ---------- Lesson 4: fixture scope ---------- */

/** Predict: a worker-scoped counter that three tests each increase, and each expects to be the first. */
export const scopeSpec = `import { test as base, expect } from '@playwright/test';

const test = base.extend<{}, { visits: { count: number } }>({
  visits: [
    async ({}, use) => {
      await use({ count: 0 });
    },
    { scope: 'worker' },
  ],
});

test('first visit', async ({ visits }) => {
  visits.count += 1;
  expect(visits.count).toBe(1);
});

test('second visit', async ({ visits }) => {
  visits.count += 1;
  expect(visits.count).toBe(1);
});

test('third visit', async ({ visits }) => {
  visits.count += 1;
  expect(visits.count).toBe(1);
});`;

/* ---------- Lesson 5: parallelism, projects and retries ---------- */

/** Predict: three tests in serial mode, the first of which stops. */
export const serialSpec = `import { test, expect } from '@playwright/test';

test.describe.configure({ mode: 'serial' });

const orderPage = \`<p role="status">Order pending</p>\`;

test('create the order', async ({ page }) => {
  await page.setContent(orderPage);
  await expect(page.getByRole('status')).toHaveText('Order created', { timeout: 2000 });
});

test('pay for the order', async ({ page }) => {
  await page.setContent('<p role="status">Paid</p>');
  await expect(page.getByRole('status')).toHaveText('Paid');
});

test('see the receipt', async ({ page }) => {
  await page.setContent('<p role="status">Receipt</p>');
  await expect(page.getByRole('status')).toHaveText('Receipt');
});`;

/** Real task: a test that stops on its first attempt and passes on a retry. */
export const flakySpec = `import { test, expect } from '@playwright/test';

test('the status settles', async ({ page }, testInfo) => {
  // Attempt 0 sees a page that has not settled. Later attempts see one that has.
  const status = testInfo.retry === 0 ? 'Loading' : 'Ready';
  await page.setContent(\`<p role="status">\${status}</p>\`);
  await expect(page.getByRole('status')).toHaveText('Ready', { timeout: 1000 });
});

test('a steady test', async ({ page }) => {
  await page.setContent('<p role="status">Ready</p>');
  await expect(page.getByRole('status')).toHaveText('Ready');
});`;

/* ---------- Lesson 6: storageState ---------- */

/** A made-up app on https://app.test: a sign-in form that sets a cookie after a short wait, and a dashboard that reads it. */
export const fakeAppFile = `import type { Page } from '@playwright/test';

const signInPage = \`
  <h1>Sign in</h1>
  <label>Email <input></label>
  <button onclick="setTimeout(() => {
    document.cookie = 'session=abc123; path=/';
    document.querySelector('h1').textContent = 'Welcome back';
  }, 300)">Sign in</button>\`;

const dashboardPage = \`
  <h1></h1>
  <script>
    document.querySelector('h1').textContent =
      document.cookie.includes('session=abc123') ? 'Welcome back' : 'Please sign in';
  </script>\`;

// Answers https://app.test with the two pages above, so no website is needed.
export async function routeApp(page: Page) {
  await page.route('https://app.test/**', (route) =>
    route.fulfill({
      contentType: 'text/html',
      body: route.request().url().endsWith('/sign-in') ? signInPage : dashboardPage,
    }),
  );
}`;

/** The setup project: sign in once, wait until it has finished, then save the cookies to a file. */
export const authSetupFile = `import { test as setup, expect } from '@playwright/test';
import { routeApp } from './fake-app';

const authFile = 'playwright/.auth/user.json';

setup('sign in', async ({ page }) => {
  await routeApp(page);
  await page.goto('https://app.test/sign-in');
  await page.getByLabel('Email').fill('qa@example.com');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await page.context().storageState({ path: authFile });
});`;

/** The same setup, saving the file straight after the click, before the sign-in has finished. */
export const authSetupTooEarly = `import { test as setup, expect } from '@playwright/test';
import { routeApp } from './fake-app';

const authFile = 'playwright/.auth/user.json';

setup('sign in', async ({ page }) => {
  await routeApp(page);
  await page.goto('https://app.test/sign-in');
  await page.getByLabel('Email').fill('qa@example.com');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.context().storageState({ path: authFile });
});`;

/** A test that never signs in: it relies on the saved file. */
export const dashboardFile = `import { test, expect } from '@playwright/test';
import { routeApp } from './fake-app';

test('the dashboard starts signed in', async ({ page }) => {
  await routeApp(page);
  await page.goto('https://app.test/dashboard');
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});`;

/** The config: a setup project, and a chromium project that waits for it and starts from the saved file. */
export const authConfigFile = `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './auth-tests',
  projects: [
    { name: 'setup', testMatch: /.*\\.setup\\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/user.json' },
      dependencies: ['setup'],
    },
  ],
});`;

/** The same config with the \`dependencies\` line missing. */
export const authConfigNoDependency = `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './auth-tests',
  projects: [
    { name: 'setup', testMatch: /.*\\.setup\\.ts/ },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: 'playwright/.auth/user.json' },
    },
  ],
});`;
