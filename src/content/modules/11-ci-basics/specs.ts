/**
 * The files used in Module 11: the ones she pastes in her real tasks, and the
 * ones whose captured output appears inside lessons. They live here as plain
 * strings so the lessons and the capture read the same text.
 *
 * She builds one small project all module long, `ci-practice`, and pushes it
 * to a public GitHub repository. Its tests need no website: each one builds
 * its own page with `page.setContent`, so a run depends on nothing outside
 * the repo. See real-output.ts for what these files printed.
 */

/* ---------- Lesson 1: the project she pushes ---------- */

export const gitignoreFile = `node_modules/
test-results/
playwright-report/
`;

export const configV1 = `import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { trace: 'retain-on-failure' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
`;

export const basicsSpec = `import { test, expect } from '@playwright/test';

test('the heading is shown', async ({ page }) => {
  await page.setContent('<h1>Hello, CI</h1>');
  await expect(page.getByRole('heading', { name: 'Hello, CI' })).toBeVisible();
});

test('a click adds one to the counter', async ({ page }) => {
  await page.setContent(\`
    <button onclick="document.getElementById('n').textContent++">Add</button>
    <p>Count: <span id="n">0</span></p>\`);
  await page.getByRole('button', { name: 'Add' }).click();
  await expect(page.locator('#n')).toHaveText('1');
});

test('an empty name shows an error', async ({ page }) => {
  await page.setContent(\`
    <label>Name <input id="name"></label>
    <button onclick="if (!document.getElementById('name').value) document.getElementById('msg').textContent = 'Name is required'">Save</button>
    <p id="msg" role="alert"></p>\`);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByRole('alert')).toHaveText('Name is required');
});
`;

/* ---------- Lesson 2: the first workflow ---------- */

/** What she writes in her real task: the same steps as the lesson, with comments. */
export const workflowV1 = `name: Playwright tests

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7

      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
          cache: npm

      - run: npm ci

      - run: npx playwright install --with-deps chromium

      - run: npx playwright test
`;

/** The same workflow with the install line taken out, to see a fresh machine without browsers. */
export const workflowNoInstall = workflowV1.replace('      - run: npx playwright install --with-deps chromium\n\n', '');

/* ---------- Lesson 3: npm ci against npm install ---------- */

/** package.json as a teammate leaves it: the range was raised, the lock file was not. */
export const packageRangeRaised = `{
  "name": "ci-practice",
  "version": "1.0.0",
  "devDependencies": {
    "@playwright/test": "^1.65.0"
  }
}
`;

/** The same file with a range the lock file still satisfies. */
export const packageRangeMatching = `{
  "name": "ci-practice",
  "version": "1.0.0",
  "devDependencies": {
    "@playwright/test": "^1.60.0"
  }
}
`;

/* ---------- Lesson 4: getting evidence out ---------- */

export const workflowV2 = `name: Playwright tests

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7

      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
          cache: npm

      - run: npm ci

      - run: npx playwright install --with-deps chromium

      - run: npx playwright test

      - uses: actions/upload-artifact@v7
        if: \${{ !cancelled() }}
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 14

      - uses: actions/upload-artifact@v7
        if: \${{ !cancelled() }}
        with:
          name: test-results
          path: test-results/
          retention-days: 14
`;

/** The upload step as a first draft: nothing says it should run after a red test step. */
export const uploadNoIf = `      - run: npx playwright test

      - uses: actions/upload-artifact@v7
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 14
`;

/** basicsSpec with one expectation changed, so one test goes red. */
export const brokenSpec = basicsSpec.replace("toHaveText('1')", "toHaveText('2')");

/* ---------- Lesson 5: settings that only apply in CI ---------- */

export const configV2 = `import { defineConfig } from '@playwright/test';

const inCI = !!process.env.CI;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: inCI,
  retries: inCI ? 2 : 0,
  maxFailures: inCI ? 5 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: { trace: 'on-first-retry' },
  projects: [{ name: 'chromium', use: { browserName: 'chromium' } }],
});
`;

/** basicsSpec with a leftover \`.only\`. */
export const onlySpec = basicsSpec.replace("test('a click adds one", "test.only('a click adds one");

/** Eight tests that all need a server nobody started: a dead environment. */
export const deadSpec = `import { test, expect } from '@playwright/test';

for (const name of ['home', 'orders', 'profile', 'cart', 'search', 'help', 'login', 'logout']) {
  test(\`\${name} page loads\`, async ({ page }) => {
    await page.goto('http://localhost:4999/' + name);
    await expect(page.getByRole('heading')).toBeVisible();
  });
}
`;

/** Lesson 5's Do step: both settings are the other way round. */
export const configInverted = `const inCI = !!process.env.CI;

export default defineConfig({
  forbidOnly: !inCI,
  retries: inCI ? 0 : 2,
  use: { trace: 'on-first-retry' },
});
`;

/* ---------- Lesson 6: Docker ---------- */

export const workflowDocker = `name: Playwright in Docker

on:
  push:
    branches: [main]
  pull_request:

jobs:
  test:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    container:
      image: mcr.microsoft.com/playwright:v1.65.2-noble
      options: --ipc=host
    steps:
      - uses: actions/checkout@v7
      - run: npm ci
      - run: npx playwright test
`;

/** The same job with an image from an older Playwright: it refuses to run. */
export const workflowDockerOld = workflowDocker.replace('v1.65.2-noble', 'v1.60.0-noble');

/* ---------- Lesson 7: tiers and sharding ---------- */

/** basicsSpec with two tests tagged as the smoke set. */
export const taggedSpec = basicsSpec
  .replace("test('the heading is shown', async", "test('the heading is shown', { tag: '@smoke' }, async")
  .replace("test('a click adds one to the counter', async", "test('a click adds one to the counter', { tag: '@smoke' }, async");

export const workflowSmoke = `name: Smoke on every push

on:
  push:
  pull_request:

jobs:
  smoke:
    runs-on: ubuntu-latest
    timeout-minutes: 10
    steps:
      - uses: actions/checkout@v7

      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
          cache: npm

      - run: npm ci

      - run: npx playwright install --with-deps chromium

      - run: npx playwright test --grep "@smoke"

      - uses: actions/upload-artifact@v7
        if: \${{ !cancelled() }}
        with:
          name: test-results
          path: test-results/
          retention-days: 14
`;

export const workflowNightly = `name: Full suite, nightly

on:
  schedule:
    - cron: '0 21 * * *'
  workflow_dispatch:

jobs:
  full:
    runs-on: ubuntu-latest
    timeout-minutes: 30
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2, 3]
    steps:
      - uses: actions/checkout@v7

      - uses: actions/setup-node@v7
        with:
          node-version: lts/*
          cache: npm

      - run: npm ci

      - run: npx playwright install --with-deps chromium

      - run: npx playwright test --shard=\${{ matrix.shard }}/3

      - uses: actions/upload-artifact@v7
        if: \${{ !cancelled() }}
        with:
          name: test-results-shard-\${{ matrix.shard }}
          path: test-results/
          retention-days: 14
`;
