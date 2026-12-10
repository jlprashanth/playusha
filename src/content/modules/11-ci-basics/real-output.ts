/**
 * Real Playwright output for Module 11. Generated from captured runs: do not
 * retype by hand.
 *
 * Every block below, except the last two, was produced by running files from
 * specs.ts with Playwright 1.65.2 on Windows, in a project made with
 * `npm init -y` and `npm install -D @playwright/test`, and copying the result
 * from the terminal. `npm` output comes from npm 11. These differ from the raw
 * output, and nothing else does:
 *  - the reporter's block indent is removed from error blocks, as in Module 10
 *  - the path in `at …` lines is shown as C:\Users\you\ci-practice
 *  - the `Error Context: …` line is dropped
 *  - where a block says `…`, the error blocks between the list and the summary are cut
 *  - `npm ci` prints about 80 lines of usage text after its error; they are cut
 *  - in `noBrowsersResult` the browsers folder is shown as C:\Users\you\AppData\Local\ms-playwright
 *
 * Timings (`212ms`) change from run to run.
 *
 * A GitHub runner is Linux, and this machine is not, so paths on the runner
 * start with `/home/runner/…` and use `/` where these blocks use `\`. The
 * words are the same.
 *
 * NOT CAPTURED FROM A RUN: `hostDepsMessage` and `dockerMismatchMessage` (the
 * last two). Both only appear on Linux, and this machine has no Linux, no
 * WSL and no Docker. They are the message text from Playwright 1.65.2's own
 * source (`coreBundle.js`), put through the same `wrapInASCIIBox` function,
 * with the version numbers filled in. tests/ci-lessons.test.ts checks that
 * every line of text still appears in the installed Playwright source.
 * Replace them with real output the first time someone runs them on Linux.
 */

/** The three tests of the practice project, run on her laptop. */
export const localPassed = `Running 3 tests using 3 workers

  ✓  2 [chromium] › tests\\basics.spec.ts:3:1 › the heading is shown (212ms)
  ✓  1 [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter (800ms)
  ✓  3 [chromium] › tests\\basics.spec.ts:16:1 › an empty name shows an error (799ms)

  3 passed (7.5s)`;

/** basics.spec.ts with one expectation changed from '1' to '2', run with `trace: 'retain-on-failure'`. The reporter prints where the trace went. */
export const brokenResult = `Running 3 tests using 3 workers

  ✓  1 [chromium] › tests\\basics.spec.ts:3:1 › the heading is shown (168ms)
  ✓  3 [chromium] › tests\\basics.spec.ts:16:1 › an empty name shows an error (189ms)
  ✘  2 [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter (5.2s)


1) [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter ───────────────────────

Error: expect(locator).toHaveText(expected) failed

Locator:  locator('#n')
Expected: "2"
Received: "1"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" locator('#n') with timeout 5000ms
  - waiting for locator('#n')
    14 × locator resolved to <span id="n">1</span>
       - unexpected value "1"


  11 |     <p>Count: <span id="n">0</span></p>\`);
  12 |   await page.getByRole('button', { name: 'Add' }).click();
> 13 |   await expect(page.locator('#n')).toHaveText('2');
     |                                    ^
  14 | });
  15 |
  16 | test('an empty name shows an error', async ({ page }) => {
    at C:\\Users\\you\\ci-practice\\tests\\basics.spec.ts:13:36

attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
test-results\\basics-a-click-adds-one-to-the-counter-chromium\\trace.zip
Usage:

    npx playwright show-trace test-results\\basics-a-click-adds-one-to-the-counter-chromium\\trace.zip

────────────────────────────────────────────────────────────────────────────────────────────────

  1 failed
    [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter ────────────────────────
  2 passed (5.8s)`;

/** `Get-ChildItem test-results -Recurse -Name` after that run. */
export const resultsListing = `basics-a-click-adds-one-to-the-counter-chromium
.last-run.json
basics-a-click-adds-one-to-the-counter-chromium\\error-context.md
basics-a-click-adds-one-to-the-counter-chromium\\trace.zip`;

/** `Get-ChildItem playwright-report -Name` after that run. */
export const reportListing = `data
trace
index.html`;

/** The first test of a run on a machine where no browsers were ever installed (PLAYWRIGHT_BROWSERS_PATH points at an empty folder). A fresh CI runner is in this state until the install step runs. The runner prints the same box, with a Linux path. */
export const noBrowsersResult = `Running 3 tests using 1 worker

  ✘  1 [chromium] › tests\\basics.spec.ts:3:1 › the heading is shown (1ms)
  ✘  2 [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter (1ms)
  ✘  3 [chromium] › tests\\basics.spec.ts:16:1 › an empty name shows an error (1ms)

1) [chromium] › tests\\basics.spec.ts:3:1 › the heading is shown ──────────────────────────────────

Error: browserType.launch: Executable doesn't exist at C:\\Users\\you\\AppData\\Local\\ms-playwright\\chromium_headless_shell-1255\\chrome-headless-shell-win64\\chrome-headless-shell.exe
╔════════════════════════════════════════════════════════════╗
║ Looks like Playwright was just installed or updated.       ║
║ Please run the following command to download new browsers: ║
║                                                            ║
║     npx playwright install                                 ║
║                                                            ║
║ <3 Playwright Team                                         ║
╚════════════════════════════════════════════════════════════╝

attachment #2: trace (application/zip) ─────────────────────────────────────────────────────────
test-results\\basics-the-heading-is-shown-chromium\\trace.zip
Usage:

    npx playwright show-trace test-results\\basics-the-heading-is-shown-chromium\\trace.zip

────────────────────────────────────────────────────────────────────────────────────────────────

  …

  3 failed
    [chromium] › tests\\basics.spec.ts:3:1 › the heading is shown ───────────────────────────────────
    [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter ────────────────────────
    [chromium] › tests\\basics.spec.ts:16:1 › an empty name shows an error ──────────────────────────`;

/** `npm ci` after package.json was changed to ^1.65.0 and the lock file still says 1.60.0. The usage text npm prints after the error is left out. */
export const npmCiMismatch = `npm error code EUSAGE
npm error
npm error \`npm ci\` can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with \`npm install\` before continuing.
npm error
npm error Invalid: lock file's @playwright/test@1.60.0 does not satisfy @playwright/test@1.65.2
npm error Invalid: lock file's playwright@1.60.0 does not satisfy playwright@1.65.2
npm error Invalid: lock file's playwright-core@1.60.0 does not satisfy playwright-core@1.65.2
… (npm then prints its usage text)`;

/** `npm install` in a copy of the same folder, then `npm ls`. It changes the lock file and says nothing about it. */
export const npmInstallResult = `added 3 packages, and audited 4 packages in 1s

found 0 vulnerabilities

> npm ls @playwright/test
ci-practice@1.0.0 C:\\Users\\you\\ci-practice
└── @playwright/test@1.65.2`;

/** `npm ls @playwright/test` on the laptop that made the lock file. */
export const lockLs = `ci-practice@1.0.0 C:\\Users\\you\\ci-practice
└── @playwright/test@1.60.0`;

/** A leftover `test.only`, with `CI` set and `forbidOnly: inCI`. Nothing runs and the exit code is 1. */
export const onlyCIResult = `Error: item focused with '.only' is not allowed due to the 'forbidOnly' option in '..\\playwright.config.ts': "basics.spec.ts a click adds one to the counter"

   at basics.spec.ts:8

   6 | });
   7 |
>  8 | test.only('a click adds one to the counter', async ({ page }) => {
     |      ^
   9 |   await page.setContent(\`
  10 |     <button onclick="document.getElementById('n').textContent++">Add</button>
  11 |     <p>Count: <span id="n">0</span></p>\`);`;

/** The same file with `CI` not set. Only the `.only` test runs. */
export const onlyLocalResult = `Running 1 test using 1 worker

  ✓  1 [chromium] › tests\\basics.spec.ts:8:6 › a click adds one to the counter (135ms)

  1 passed (522ms)`;

/** A test that stays red, with `retries: 2` because `CI` is set. The error blocks are cut: each of the three attempts prints the same one. */
export const retriesResult = `Running 3 tests using 3 workers

  ✓  2 [chromium] › tests\\basics.spec.ts:3:1 › the heading is shown (127ms)
  ✓  1 [chromium] › tests\\basics.spec.ts:16:1 › an empty name shows an error (186ms)
  ✘  3 [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter (5.2s)
  ✘  4 [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter (retry #1) (5.2s)
  ✘  5 [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter (retry #2) (5.1s)

  …

  1 failed
    [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter ────────────────────────
  2 passed (16.7s)`;

/** `Get-ChildItem test-results -Recurse -Name` after that run. Only the first retry has a trace. */
export const retriesListing = `basics-a-click-adds-one-to-the-counter-chromium
basics-a-click-adds-one-to-the-counter-chromium-retry1
basics-a-click-adds-one-to-the-counter-chromium-retry2
.last-run.json
basics-a-click-adds-one-to-the-counter-chromium\\error-context.md
basics-a-click-adds-one-to-the-counter-chromium-retry1\\error-context.md
basics-a-click-adds-one-to-the-counter-chromium-retry1\\trace.zip
basics-a-click-adds-one-to-the-counter-chromium-retry2\\error-context.md`;

/** Eight tests against a server nobody started, with `CI` set: `maxFailures: 5`, `retries: 2`, `--workers=1`. The error blocks are cut. */
export const deadResult = `Running 8 tests using 1 worker

  ✘  1 [chromium] › tests\\basics.spec.ts:4:3 › home page loads (1.1s)
  ✘  2 [chromium] › tests\\basics.spec.ts:4:3 › home page loads (retry #1) (128ms)
  ✘  3 [chromium] › tests\\basics.spec.ts:4:3 › home page loads (retry #2) (1.1s)
  ✘  4 [chromium] › tests\\basics.spec.ts:4:3 › orders page loads (1.1s)
  ✘  5 [chromium] › tests\\basics.spec.ts:4:3 › orders page loads (retry #1) (127ms)
  ✘  6 [chromium] › tests\\basics.spec.ts:4:3 › orders page loads (retry #2) (1.1s)
  ✘  7 [chromium] › tests\\basics.spec.ts:4:3 › profile page loads (1.1s)
  ✘  8 [chromium] › tests\\basics.spec.ts:4:3 › profile page loads (retry #1) (127ms)
  ✘  9 [chromium] › tests\\basics.spec.ts:4:3 › profile page loads (retry #2) (1.1s)
  ✘  10 [chromium] › tests\\basics.spec.ts:4:3 › cart page loads (1.1s)
  ✘  11 [chromium] › tests\\basics.spec.ts:4:3 › cart page loads (retry #1) (125ms)
  ✘  12 [chromium] › tests\\basics.spec.ts:4:3 › cart page loads (retry #2) (1.1s)
  ✘  13 [chromium] › tests\\basics.spec.ts:4:3 › search page loads (1.1s)
  ✘  14 [chromium] › tests\\basics.spec.ts:4:3 › search page loads (retry #1) (126ms)
  ✘  15 [chromium] › tests\\basics.spec.ts:4:3 › search page loads (retry #2) (1.1s)
Testing stopped early after 5 maximum allowed failures.

  …

  5 failed
    [chromium] › tests\\basics.spec.ts:4:3 › home page loads ────────────────────────────────────────
    [chromium] › tests\\basics.spec.ts:4:3 › orders page loads ──────────────────────────────────────
    [chromium] › tests\\basics.spec.ts:4:3 › profile page loads ─────────────────────────────────────
    [chromium] › tests\\basics.spec.ts:4:3 › cart page loads ────────────────────────────────────────
    [chromium] › tests\\basics.spec.ts:4:3 › search page loads ──────────────────────────────────────
  3 did not run
  1 error was not a part of any test, see above for details`;

/** `npx playwright test --grep @smoke`. */
export const smokeResult = `Running 2 tests using 2 workers

  ✓  2 [chromium] › tests\\basics.spec.ts:3:1 › the heading is shown @smoke (115ms)
  ✓  1 [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter @smoke (164ms)

  2 passed (609ms)`;

/** `npx playwright test --shard=1/3`. */
export const shardOneResult = `Running 1 test using 1 worker, shard 1 of 3

  ✓  1 [chromium] › tests\\basics.spec.ts:3:1 › the heading is shown @smoke (84ms)

  1 passed (459ms)`;

/** `npx playwright test --shard=2/3`. */
export const shardTwoResult = `Running 1 test using 1 worker, shard 2 of 3

  ✓  1 [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter @smoke (116ms)

  1 passed (495ms)`;

/** `npm ci` after the range in package.json was changed to ~1.64.0 and the lock file says 1.65.2. The usage text npm prints after the error is left out. */
export const npmCiTilde = `npm error code EUSAGE
npm error
npm error \`npm ci\` can only install packages when your package.json and package-lock.json or npm-shrinkwrap.json are in sync. Please update your lock file with \`npm install\` before continuing.
npm error
npm error Invalid: lock file's @playwright/test@1.65.2 does not satisfy @playwright/test@1.64.1
npm error Invalid: lock file's playwright@1.65.2 does not satisfy playwright@1.64.1
npm error Invalid: lock file's playwright-core@1.65.2 does not satisfy playwright-core@1.64.1
… (npm then prints its usage text)`;

/** `npx playwright test --shard=1/3` when the config does not have `fullyParallel: true`. The three tests are in one file, so shard 1 gets all of them. Shards 2 and 3 print nothing. */
export const shardNoParallelResult = `Running 3 tests using 1 worker, shard 1 of 3

  ✓  1 [chromium] › tests\\basics.spec.ts:3:1 › the heading is shown @smoke (94ms)
  ✓  2 [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter @smoke (96ms)
  ✓  3 [chromium] › tests\\basics.spec.ts:16:1 › an empty name shows an error (105ms)

  3 passed (690ms)`;

/** Playwright 1.65.2's message when a Linux machine lacks the libraries Chromium needs. NOT captured from a run: see the note above. The package list is shortened to three; a real run lists every missing package. */
export const hostDepsMessage = `Error: browserType.launch:
╔══════════════════════════════════════════════════════╗
║ Host system is missing dependencies to run browsers. ║
║ Please install them with the following command:      ║
║                                                      ║
║     sudo npx playwright install-deps                 ║
║                                                      ║
║ Alternatively, use apt:                              ║
║     sudo apt-get install libasound2t64\\              ║
║         libnspr4\\                                    ║
║         libnss3                                      ║
║                                                      ║
║ <3 Playwright Team                                   ║
╚══════════════════════════════════════════════════════╝`;

/** Playwright 1.65.2's message when the Docker image is older than the installed Playwright. NOT captured from a run: see the note above. */
export const dockerMismatchMessage = `Error: browserType.launch: Executable doesn't exist at /ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell
╔════════════════════════════════════════════════════════╗
║ Looks like Playwright was just updated to 1.65.2.      ║
║ Please update docker image as well.                    ║
║ -  current: mcr.microsoft.com/playwright:v1.60.0-noble ║
║ - required: mcr.microsoft.com/playwright:v1.65.2-noble ║
║                                                        ║
║ <3 Playwright Team                                     ║
╚════════════════════════════════════════════════════════╝`;

