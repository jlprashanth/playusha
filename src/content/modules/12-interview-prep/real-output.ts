/**
 * Real output for Module 12. Generated from captured runs: do not retype by hand.
 *
 * Every block below was produced on Windows with Playwright 1.65.2, in a copy
 * of the `ci-practice` project from Module 11 (its config and `basics.spec.ts`,
 * from ../11-ci-basics/specs.ts). These differ from the raw output, and
 * nothing else does:
 *  - Node's `NO_COLOR` warning lines, which come from the capture machine's
 *    environment and not from Playwright, are removed
 *  - where a block says `…`, the lines in between are cut: the `line`
 *    reporter prints one `[n/60]` line per run
 *  - in `browsersResult` the browsers folder is shown as
 *    C:\Users\you\AppData\Local\ms-playwright, and the `References:` part,
 *    which lists project folders on the capture machine, is left out
 *
 * Timings (`7.0s`) change from run to run, and the number of workers depends
 * on the machine.
 */

/** `npx playwright test --list` in ci-practice. */
export const listResult = `Listing tests:
  [chromium] › basics.spec.ts:3:1 › the heading is shown
  [chromium] › basics.spec.ts:8:1 › a click adds one to the counter
  [chromium] › basics.spec.ts:16:1 › an empty name shows an error
Total: 3 tests in 1 file`;

/** `npx playwright test` in ci-practice. */
export const runResult = `Running 3 tests using 3 workers

  ✓  2 [chromium] › tests\\basics.spec.ts:3:1 › the heading is shown (1.5s)
  ✓  3 [chromium] › tests\\basics.spec.ts:16:1 › an empty name shows an error (1.7s)
  ✓  1 [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter (1.8s)

  3 passed (7.0s)`;

/** `npx playwright test --repeat-each=20 --reporter=line`. */
export const repeatResult = `Running 60 tests using 6 workers

[1/60] [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter
[2/60] [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter
…
[59/60] [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter
[60/60] [chromium] › tests\\basics.spec.ts:16:1 › an empty name shows an error
  60 passed (10.0s)`;

/** The same, with `CI` set and `--repeat-each=5`. */
export const ciRepeatResult = `Running 15 tests using 6 workers

[1/15] [chromium] › tests\\basics.spec.ts:3:1 › the heading is shown
[2/15] [chromium] › tests\\basics.spec.ts:16:1 › an empty name shows an error
…
[14/15] [chromium] › tests\\basics.spec.ts:8:1 › a click adds one to the counter
[15/15] [chromium] › tests\\basics.spec.ts:16:1 › an empty name shows an error
  15 passed (2.5s)`;

/** `npx playwright install --list`, the browsers part. */
export const browsersResult = `Playwright version: 1.65.2
  Browsers:
    C:\\Users\\you\\AppData\\Local\\ms-playwright\\chromium-1255
    C:\\Users\\you\\AppData\\Local\\ms-playwright\\chromium_headless_shell-1255
    C:\\Users\\you\\AppData\\Local\\ms-playwright\\ffmpeg-1013
    C:\\Users\\you\\AppData\\Local\\ms-playwright\\firefox-1572
    C:\\Users\\you\\AppData\\Local\\ms-playwright\\webkit-2388
    C:\\Users\\you\\AppData\\Local\\ms-playwright\\winldd-1007`;

/** The two searches from lesson 5, in a project where tests/flagged.spec.ts has the habits. In a clean project they print nothing. */
export const searchFlagged = `tests\\flagged.spec.ts:5:  await page.waitForTimeout(3000);
tests\\flagged.spec.ts:9:test.only('only one', async ({ page }) => {
tests\\flagged.spec.ts:6:  await page.locator('//h1').click();`;
