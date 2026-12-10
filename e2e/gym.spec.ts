import { test, expect, type Page } from '@playwright/test';

/**
 * The locator gym in the app, on both viewports. (What the gym MATCHES is
 * checked against real Playwright in gym-parity.spec.ts; this file checks
 * what she sees.)
 */

async function expectNoWrong(page: Page) {
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\bwrong\b/i);
  expect(text).not.toMatch(/\btappu\b/i);
  expect(text).not.toMatch(/\d+\s*%/);
}

/** Collects uncaught page errors, so a crash anywhere fails the test. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  return errors;
}

async function tryLocator(page: Page, src: string) {
  const input = page.getByTestId('gym-input');
  await input.fill(src);
  await input.press('Enter');
}

const highlights = (page: Page) => page.getByTestId('gym-highlight');
const verdict = (page: Page) => page.getByTestId('gym-verdict');

test('the home card opens Practice; the honesty line and a sensible input are there', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./');
  await page.getByTestId('practice-card').click();
  await expect(page).toHaveURL(/#\/practice$/);
  await expect(page.getByTestId('practice-item')).toHaveCount(11);
  await page.getByTestId('practice-item').first().click();

  await expect(page.getByTestId('gym-honesty')).toBeVisible();
  await expect(page.getByTestId('gym-honesty')).toContainText('Practice approximation');
  const input = page.getByTestId('gym-input');
  await expect(input).toHaveAttribute('autocapitalize', 'off');
  await expect(input).toHaveAttribute('autocorrect', 'off');
  await expect(input).toHaveAttribute('spellcheck', 'false');
  await expect(input).toHaveAttribute('enterkeyhint', 'go');

  // The mock page is rendered (Playwright pierces the open shadow root)
  await expect(page.getByTestId('gym-stage').getByRole('heading', { name: 'Welcome back' })).toBeVisible();
  await expectNoWrong(page);
  expect(errors).toEqual([]);
});

test('strict mode: every match is listed, numbered and outlined, and she is told which one is hers', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./#/practice/add-headphones');
  await tryLocator(page, "page.getByRole('button', { name: 'Add to cart' })");

  const strict = page.getByTestId('gym-strict');
  await expect(strict).toContainText(
    "strict mode violation: getByRole('button', { name: 'Add to cart' }) resolved to 5 elements:",
  );
  for (let n = 1; n <= 5; n++) await expect(strict).toContainText(`${n}) <button`);
  await expect(strict).not.toContainText('6)');
  await expect(strict).toContainText('aka');
  await expect(highlights(page)).toHaveCount(5);
  await expect(verdict(page)).toContainText('it is number 1');

  // Each outline sits on the element it numbers
  const stage = page.getByTestId('gym-stage');
  const buttons = stage.getByRole('button', { name: 'Add to cart' });
  await highlights(page).nth(2).scrollIntoViewIfNeeded();
  const box = await highlights(page).nth(2).boundingBox();
  const el = await buttons.nth(2).boundingBox();
  expect(box && el).toBeTruthy();
  for (const k of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(box![k] - el![k])).toBeLessThan(2);

  // Tapping a line flashes that element
  await strict.getByRole('button', { name: /^3\)/ }).click();
  await expect(highlights(page).nth(2)).toHaveClass(/is-flashing/);

  await expectNoWrong(page);
  expect(errors).toEqual([]);
});

test('malformed input: a caret and a "what and where" message, no highlights, no crash', async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto('./#/practice/sign-in');
  await tryLocator(page, "page.getByRole('button'");

  await expect(page.getByTestId('gym-caret')).toBeVisible();
  await expect(page.getByTestId('gym-caret')).toContainText('^');
  await expect(page.getByRole('status')).toContainText('( after getByRole never closes');
  await expect(highlights(page)).toHaveCount(0);
  await expect(page.getByText(/at .*\.(js|ts):\d+/)).toHaveCount(0); // no stack trace
  await expectNoWrong(page);

  // She fixes it and carries on: nothing got stuck
  await tryLocator(page, "page.getByRole('button', { name: 'Sign in' })");
  await expect(page.getByTestId('gym-caret')).toHaveCount(0);
  await expect(highlights(page)).toHaveCount(1);
  await expect(verdict(page)).toContainText('matched the Sign in button');
  expect(errors).toEqual([]);
});

test('judged on what it matched: two quite different locators both pass the same challenge', async ({ page }) => {
  for (const src of [
    "page.getByTestId('product-card').filter({ hasText: 'Wireless Headphones' }).getByRole('button')",
    "page.locator('li:first-child button')",
  ]) {
    await page.goto('./#/practice/add-headphones');
    await tryLocator(page, src);
    await expect(verdict(page)).toContainText('Exactly one button, on the Wireless Headphones card');
    await expect(highlights(page)).toHaveCount(1);
    await expect(page.getByTestId('practice-next')).toBeVisible();
  }
  // .first() passes too, and gets a fact about the page alongside
  await page.goto('./#/practice/add-headphones');
  await tryLocator(page, "page.getByRole('button', { name: 'Add to cart' }).first()");
  await expect(verdict(page)).toContainText('Exactly one button');
  await expect(verdict(page)).toContainText('order');
  await expectNoWrong(page);
});

test('zero matches: says so, names the step that found nothing, and opens the hints', async ({ page }) => {
  await page.goto('./#/practice/cancel-1042');
  await expect(page.getByRole('button', { name: 'Need a hint?' })).toBeVisible();
  await tryLocator(page, "page.getByRole('row', { name: '#1042' }).getByRole('button', { name: 'Cancle' })");

  await expect(verdict(page)).toContainText('No elements matched');
  await expect(verdict(page)).toContainText("getByRole('row', { name: '#1042' })");
  await expect(verdict(page)).toContainText('found nothing inside');
  await expect(highlights(page)).toHaveCount(0);
  // The ladder opened at the nudge; the next rung is still hers to ask for
  await expect(page.getByText('There is a Cancel button on every row')).toBeVisible();
  await expect(page.getByRole('button', { name: 'A bigger hint' })).toBeVisible();
  await expectNoWrong(page);
});

test('count challenges: extras are called out, and many matches are fine when counting', async ({ page }) => {
  await page.goto('./#/practice/product-names');
  await expect(page.getByText('toHaveCount(6)')).toBeVisible();
  await tryLocator(page, "page.getByRole('heading')");
  await expect(verdict(page)).toContainText('matched all 6, plus 1 more');
  await expect(page.getByTestId('gym-strict')).toHaveCount(0);
  await expect(highlights(page)).toHaveCount(7);
  await expect(page.locator('.stage__box--extra')).toHaveCount(1);

  await tryLocator(page, "page.getByRole('heading', { level: 2 })");
  await expect(verdict(page)).toContainText('All six names');
  await expect(highlights(page)).toHaveCount(6);
  await expectNoWrong(page);
});

test('things not in the gym yet are refused plainly, not approximated', async ({ page }) => {
  await page.goto('./#/practice/sign-in');
  await tryLocator(page, "page.getByRole('button', { name: /sign/i })");
  await expect(page.getByRole('status')).toContainText('not in the gym yet');
  await expect(highlights(page)).toHaveCount(0);
  await expectNoWrong(page);
});

test('home Practice card is styled on a cold load, before any lazy chunk is fetched', async ({ browser }) => {
  // Fresh context, no service worker, so nothing is precached or warmed.
  const context = await browser.newContext({ serviceWorkers: 'block', storageState: 'e2e/state/welcomed.json' });
  const page = await context.newPage();
  const lazyJs: string[] = [];
  const lazyCss: string[] = [];
  page.on('request', (r) => {
    const u = new URL(r.url());
    if (/\/assets\/(LocateTask|PracticeScreen|LessonPlayer|DoStep)-.*\.js$/.test(u.pathname)) lazyJs.push(u.pathname);
    if (/\/assets\/.*\.css$/.test(u.pathname) && !/\/assets\/index-/.test(u.pathname)) lazyCss.push(u.pathname);
  });
  await page.goto('./', { waitUntil: 'networkidle' });
  const card = page.getByTestId('practice-card');
  await expect(card).toBeVisible();
  const style = await card.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { display: cs.display, deco: cs.textDecorationLine, bg: cs.backgroundColor };
  });
  expect(style.display).toBe('flex');
  expect(style.deco).toBe('none');
  expect(style.bg).not.toBe('rgba(0, 0, 0, 0)');
  expect(lazyJs, 'a lazy chunk loaded before the assertion').toEqual([]);
  expect(lazyCss, 'a non-main stylesheet loaded before the assertion').toEqual([]);
  await context.close();
});
