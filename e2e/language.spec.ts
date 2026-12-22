import { test, expect, type Page } from '@playwright/test';

// Who gets Tenglish: only a name with a Telugu form. Every test starts as a first run, with nothing stored.
test.use({ storageState: { cookies: [], origins: [] } });

/** English, with no switch and nothing that mentions one. Call it once the screen's own content is showing. */
async function expectEnglishOnly(page: Page) {
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.getByRole('radiogroup', { name: 'Language' })).toHaveCount(0);
  await expect(page.getByRole('radio', { name: 'EN', exact: true })).toHaveCount(0);
  // textContent, unlike innerText, includes text that is on the page but hidden.
  const text = await page.locator('#root').evaluate((el) => el.textContent);
  expect(text).not.toMatch(/tenglish|language switch/i);
}

/** Goes through every kind of screen, starting on the first-run welcome. */
async function expectEnglishOnlyEverywhere(page: Page) {
  await expect(page.getByTestId('welcome')).toContainText('Every lesson is the same five steps');
  await expect(page.getByRole('heading', { name: "What you'll need" })).toBeAttached();
  await expect(page.getByRole('heading', { name: 'Language' })).toHaveCount(0);
  await expectEnglishOnly(page);

  await page.getByTestId('welcome-start').click();
  await expect(page.getByTestId('how-card')).toContainText('The five steps and what you need. Open any time.');
  await expectEnglishOnly(page);

  await page.goto('./#/m/m01-setup');
  await expect(page.getByTestId('lesson-item').first()).toBeVisible();
  await expectEnglishOnly(page);

  await page.goto('./#/l/m01-l01-why-playwright');
  await expect(page.getByText('Step 1 of 5')).toBeVisible();
  await expectEnglishOnly(page);

  await page.goto('./#/practice');
  await expect(page.getByTestId('practice-item')).toHaveCount(11);
  await expectEnglishOnly(page);

  await page.goto('./#/practice/add-headphones');
  await expect(page.getByLabel('Your locator')).toBeVisible();
  await expectEnglishOnly(page);
}

test('the generic link is English only on every screen', async ({ page }) => {
  await page.goto('./');
  await expect(page.getByRole('heading', { name: 'Hi Tester', level: 1 })).toBeVisible();
  await expectEnglishOnlyEverywhere(page);
});

test('a name with no Telugu form is English only on every screen', async ({ page }) => {
  await page.goto('./?for=keerthi');
  await expect(page.getByRole('heading', { name: 'Hi Keerthi', level: 1 })).toBeVisible();
  await expectEnglishOnlyEverywhere(page);
});

test('the personal link starts in English, with the switch on every screen', async ({ page }) => {
  const toggle = page.getByRole('radiogroup', { name: 'Language' });
  const expectSwitch = async () => {
    await expect(toggle).toHaveCount(1);
    await expect(toggle.getByRole('radio', { name: 'EN', exact: true })).toHaveAttribute('aria-checked', 'true');
    await expect(toggle.getByRole('radio', { name: 'Tenglish' })).toBeVisible();
  };
  await page.goto('./?for=yusha');
  await expect(page.getByRole('heading', { name: 'Language' })).toBeAttached();
  await expect(page.locator('.welcome__sample')).toHaveCount(2);
  await expectSwitch();

  await page.getByTestId('welcome-start').click();
  await expect(page.getByTestId('how-card')).toContainText('The five steps, the language switch and what you need.');
  await expectSwitch();
  for (const [route, ready] of [
    ['m/m01-setup', page.getByTestId('lesson-item').first()],
    ['l/m01-l01-why-playwright', page.getByText('Step 1 of 5')],
    ['practice', page.getByTestId('practice-item').first()],
    ['practice/add-headphones', page.getByLabel('Your locator')],
  ] as const) {
    await page.goto(`./#/${route}`);
    await expect(ready).toBeVisible();
    await expectSwitch();
  }
});

test('a saved Tenglish choice is not used under another name, and is back with the personal link', async ({ page }) => {
  // Every <html lang> and every title of the "how" card since the load, to catch a flash of the other language.
  await page.addInitScript(() => {
    const seen = new Set<string>();
    Object.assign(window, { seen });
    new MutationObserver(() => {
      seen.add(`lang ${document.documentElement.lang}`);
      const card = document.querySelector('[data-testid="how-card"] .t-title');
      if (card) seen.add(`card ${card.textContent}`);
    }).observe(document, { subtree: true, childList: true, characterData: true, attributes: true });
  });
  const seen = () => page.evaluate(() => [...(window as unknown as { seen: Set<string> }).seen]);
  const card = page.getByTestId('how-card');

  await page.goto('./?for=yusha');
  await page.getByRole('radio', { name: 'Tenglish' }).click();
  await page.getByTestId('welcome-start').click();
  await expect(card).toContainText('App ela work avthundi');

  await page.goto('./?for=keerthi');
  await expect(page.getByRole('heading', { name: 'Hi Keerthi', level: 1 })).toBeVisible();
  await expect(card).toContainText('How the app works');
  await expectEnglishOnly(page);
  expect(await seen()).not.toContain('lang te-Latn');
  expect((await seen()).filter((s) => s.startsWith('card'))).toEqual(['card How the app works']);
  // Also on a later visit, when the name comes from storage.
  await page.reload();
  await expect(card).toContainText('How the app works');
  await expectEnglishOnly(page);

  await page.goto('./?for=yusha');
  await expect(card).toContainText('App ela work avthundi');
  await expect(page.getByRole('radio', { name: 'Tenglish' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('html')).toHaveAttribute('lang', 'te-Latn');
  expect((await seen()).filter((s) => s.startsWith('card'))).toEqual(['card App ela work avthundi']);
});
