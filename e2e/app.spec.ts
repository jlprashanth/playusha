import { test, expect, type Page } from '@playwright/test';

/** The tone rule: this word must never appear anywhere in the UI. */
async function expectNoWrong(page: Page) {
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\bwrong\b/i);
  expect(text).not.toMatch(/\btappu\b/i);
  expect(text).not.toMatch(/\d+\s*%/);
}

const next = (page: Page) => page.getByTestId('next');

test('home shows 12 modules; Module 1 is open and the rest are locked', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Hi Prathyusha' })).toBeVisible();
  const cards = page.getByTestId('module-card');
  await expect(cards).toHaveCount(12);
  await expect(cards.nth(0)).toHaveAttribute('data-state', 'open');
  for (let i = 1; i < 12; i++) await expect(cards.nth(i)).toHaveAttribute('data-state', 'locked');
  await expect(cards.nth(1)).toContainText('Opens after Module 1');
  await expectNoWrong(page);
});

test('lesson 1.1 runs the full 5-step loop with gating', async ({ page }, info) => {
  await page.goto('./#/l/m01-l01-why-playwright');

  // 1. Show
  await expect(page.getByText('Step 1 of 5')).toBeVisible();
  await expect(next(page)).toBeEnabled();
  await next(page).click();

  // 2. Predict: reveal hidden until she commits; Next locked
  await expect(page.getByText('Step 2 of 5')).toBeVisible();
  await expect(page.getByTestId('predict-reveal')).toHaveCount(0);
  await expect(next(page)).toBeDisabled();
  await page.getByRole('button', { name: 'Lock in my guess' }).click();
  await expect(page.getByText('Any guess counts')).toBeVisible();
  await page.getByLabel('Your prediction').fill('It opens the site and clicks Docs, then checks the URL.');
  await page.getByRole('button', { name: 'Lock in my guess' }).click();
  await expect(page.getByTestId('predict-reveal')).toBeVisible();
  await expect(page.getByTestId('predict-reveal')).toContainText('It opens the site and clicks Docs');
  await expect(next(page)).toBeEnabled();
  await next(page).click();

  // 3. Do (choose): a near-miss gets "Almost", the hint ladder climbs to the answer
  await expect(page.getByText('Step 3 of 5')).toBeVisible();
  await expect(next(page)).toBeDisabled();
  await page.getByRole('radio', { name: /A: setting up the driver/ }).click();
  await expect(page.getByRole('status')).toContainText('Almost — look at this part again');
  await expectNoWrong(page);
  await page.getByRole('button', { name: 'Need a hint?' }).click();
  await page.getByRole('button', { name: 'A bigger hint' }).click();
  await page.getByRole('button', { name: 'Show me the answer' }).click();
  await expect(page.getByTestId('hint-answer')).toContainText('C: clicking the Docs link');
  await page.getByRole('radio', { name: /C: clicking the Docs link/ }).click();
  await expect(next(page)).toBeEnabled();
  await next(page).click();

  // 4. Say it back: model answer only after she submits
  await expect(page.getByText('Step 4 of 5')).toBeVisible();
  await expect(page.getByTestId('model-answer')).toHaveCount(0);
  await expect(next(page)).toBeDisabled();
  await page.getByTestId('say-editor').fill('Playwright downloads its own browsers so nothing has to match.');
  await page.getByRole('button', { name: 'Submit' }).click();
  await expect(page.getByTestId('model-answer')).toBeVisible();
  await expect(next(page)).toBeEnabled();
  await next(page).click();

  // 5. Real task: commands have copy buttons; finish with coming-back (phone: "Save for laptop")
  await expect(page.getByText('Step 5 of 5')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Copy' }).first()).toBeVisible();
  const comingBack = info.project.name === 'iphone' ? 'Save for laptop' : 'Coming back to this';
  if (info.project.name === 'iphone') await expect(page.getByText('This one is for your laptop')).toBeVisible();
  await page.getByRole('button', { name: comingBack }).click();
  await expect(page.getByTestId('finished')).toContainText('Coming back is normal');
  await expectNoWrong(page);

  // Progress shows on the module screen, and survives a reload
  await page.getByTestId('finished').getByRole('button', { name: 'Lessons' }).click();
  await expect(page.getByTestId('lesson-item').first()).toContainText('Coming back to this');
  await page.reload();
  await expect(page.getByTestId('lesson-item').first()).toContainText('Coming back to this');

  // Coming back to it is framed as normal, and her old answer is there
  await page.getByTestId('lesson-item').first().click();
  await expect(page.getByText('Back for another pass')).toBeVisible();
  await next(page).click();
  const predictStep = page.getByRole('region', { name: 'Predict' });
  await predictStep.getByText('Last time you wrote').click();
  await expect(predictStep.getByText('It opens the site and clicks Docs, then checks the URL.')).toBeVisible();
});

test('language toggle switches to Tenglish and persists across reloads', async ({ page }) => {
  await page.goto('./#/l/m01-l01-why-playwright');
  await expect(page.getByText('Step 1 of 5')).toBeVisible();
  await page.getByRole('radio', { name: 'Tenglish' }).click();
  await expect(page.getByText('Step 1 / 5')).toBeVisible();
  await expect(page.getByText(/Selenium lo first browser driver download cheyyali/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Tenglish' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText(/Selenium lo first browser driver download cheyyali/)).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', 'te-Latn');
  await page.getByRole('radio', { name: 'EN', exact: true }).click();
  await expect(page.getByText('Step 1 of 5')).toBeVisible();
});

test('lesson 1.4 Do: composing flags gets specific near-miss pointers', async ({ page }) => {
  await page.goto('./#/l/m01-l04-running-tests');
  await next(page).click();
  await page.getByLabel('Your prediction').fill('2 tests, maybe 6?');
  await page.getByRole('button', { name: 'Lock in my guess' }).click();
  await next(page).click();

  const editor = page.getByTestId('do-editor');
  const check = page.getByRole('button', { name: 'Check' });

  await editor.fill('npx playwright test --project=firefox');
  await check.click();
  await expect(page.getByRole('status')).toContainText('runs are headless by default');

  await editor.fill('npx playwright test --project=chromium --headed');
  await check.click();
  await expect(page.getByRole('status')).toContainText('which browser did the task ask for');

  // iOS turns "--" into an em dash; that must still pass
  await editor.fill('npx playwright test —project=firefox —headed');
  await check.click();
  await expect(page.getByRole('status')).toContainText('You combined two flags');
  await expect(next(page)).toBeEnabled();
  await expectNoWrong(page);
});

test('works offline once loaded (service worker)', async ({ page, context }, info) => {
  test.skip(info.project.name !== 'desktop', 'service worker check runs once, in Chromium');
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Hi Prathyusha' })).toBeVisible();
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  // Let the precache finish
  await expect
    .poll(async () => page.evaluate(async () => (await caches.keys()).length), { timeout: 15_000 })
    .toBeGreaterThan(0);
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { name: 'Hi Prathyusha' })).toBeVisible();
  await page.goto('./#/l/m01-l05-first-test');
  await expect(page.getByRole('heading', { name: 'Your first test, written by you' })).toBeVisible();
});
