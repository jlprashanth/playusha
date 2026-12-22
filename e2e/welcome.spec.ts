import { test, expect } from '@playwright/test';

// The first run: nothing is stored yet. (Every other spec starts already welcomed; see playwright.config.ts.)
test.use({ storageState: { cookies: [], origins: [] } });

const welcome = (page: import('@playwright/test').Page) => page.getByTestId('welcome');

test('first load shows the welcome, Start dismisses it for good, and the home card reopens it', async ({ page }) => {
  await page.goto('./');
  await expect(welcome(page)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Hi Tester', level: 1 })).toBeVisible();
  await expect(page.getByTestId('module-card')).toHaveCount(0);

  await page.getByTestId('welcome-start').click();
  await expect(welcome(page)).toHaveCount(0);
  await expect(page.getByTestId('module-card')).toHaveCount(12);

  // Reload: straight to home.
  await page.reload();
  await expect(page.getByTestId('module-card')).toHaveCount(12);
  await expect(welcome(page)).toHaveCount(0);

  // The card reopens it, any time; Start goes back home.
  await page.getByTestId('how-card').click();
  await expect(welcome(page)).toBeVisible();
  await expect(page.getByRole('heading', { name: 'How the app works' })).toBeAttached();
  await page.getByTestId('welcome-start').click();
  await expect(page.getByTestId('module-card')).toHaveCount(12);
});

test('the welcome covers the five steps, no scoring, and what she needs (information, not a gate)', async ({ page }) => {
  await page.goto('./?for=yusha');
  for (const step of ['Show', 'Predict', 'Do', 'Say it back', 'Real task']) {
    await expect(welcome(page).getByRole('heading', { name: new RegExp(`${step}$`) })).toBeAttached();
  }
  await expect(welcome(page)).toContainText('Nothing is marked or counted');
  await expect(welcome(page)).toContainText('node -v');
  // Start is available without doing anything else.
  await expect(page.getByTestId('welcome-start')).toBeEnabled();
  for (const lang of ['EN', 'Tenglish']) {
    if (lang === 'Tenglish') await page.getByRole('radio', { name: 'Tenglish' }).click();
    const text = await welcome(page).innerText();
    expect(text).not.toMatch(/\bwrong\b|\btappu\b|\bgalat\b|\bincorrect\b|\bfail/i);
    expect(text).not.toMatch(/\d+\s*%|!/);
  }
});

test('picking Tenglish on the welcome re-renders at once, persists, and home is Tenglish', async ({ page }) => {
  await page.goto('./?for=yusha');
  await expect(welcome(page)).toContainText('Every lesson is the same five steps');
  await page.getByRole('radio', { name: 'Tenglish' }).click();
  await expect(welcome(page)).toContainText('Prathi lesson lo ide five steps');
  await expect(page.locator('html')).toHaveAttribute('lang', 'te-Latn');
  await page.getByTestId('welcome-start').click();
  await expect(page.getByRole('radio', { name: 'Tenglish' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByTestId('module-card').first()).toContainText('Module 1');
  await expect(page.getByTestId('how-card')).toContainText('App ela work avthundi');
  await page.reload();
  await expect(page.getByTestId('how-card')).toContainText('App ela work avthundi');
});

test('a deep link to a lesson is not interrupted; the welcome waits for the next home visit', async ({ page }) => {
  await page.goto('./#/l/m01-l01-why-playwright');
  await expect(page.getByText('Step 1 of 5')).toBeVisible();
  await expect(welcome(page)).toHaveCount(0);
  await page.goto('./#/');
  await expect(welcome(page)).toBeVisible();
});

test('the greeting leaves the next section peeking, and the name stays on one line at 320px', async ({ page }, info) => {
  await page.goto('./');
  await expect(welcome(page)).toBeVisible();
  const viewport = page.viewportSize()!;

  // The greeting does not fill the viewport: the top of "How the app works" is on screen, with the scroll cue.
  const heading = await page.getByRole('heading', { name: 'How the app works' }).boundingBox();
  expect(heading!.y).toBeLessThan(viewport.height - 20);
  await expect(page.getByTestId('welcome-cue')).toBeInViewport();
  await page.screenshot({ path: info.outputPath(`greeting-${info.project.name}.png`) });

  // Narrowest supported phone.
  await page.setViewportSize({ width: 320, height: 568 });
  const name = page.locator('.welcome__name');
  const box = (await name.boundingBox())!;
  const lineHeight = await name.evaluate((el) => parseFloat(getComputedStyle(el).lineHeight));
  expect(box.height).toBeLessThanOrEqual(lineHeight + 1); // one line
  expect(box.x + box.width).toBeLessThanOrEqual(320);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  const h = await page.getByRole('heading', { level: 1 }).boundingBox();
  expect(h!.y + h!.height).toBeLessThan(568); // and the next section is still reachable below
  await page.screenshot({ path: info.outputPath('greeting-320.png') });
});

test('home "How the app works" card is styled on a cold load, before any lazy chunk is fetched', async ({ browser }) => {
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
  const card = page.getByTestId('how-card');
  await expect(card).toBeVisible();
  const style = await card.evaluate((el) => {
    const cs = getComputedStyle(el);
    return { display: cs.display, deco: cs.textDecorationLine, bg: cs.backgroundColor, radius: cs.borderTopLeftRadius };
  });
  expect(style.display).toBe('flex');
  expect(style.deco).toBe('none');
  expect(style.bg).not.toBe('rgba(0, 0, 0, 0)');
  expect(style.radius).not.toBe('0px');
  expect(lazyJs, 'a lazy chunk loaded before the assertion').toEqual([]);
  expect(lazyCss, 'a non-main stylesheet loaded before the assertion').toEqual([]);
  await context.close();
});

test('home tiles sit side by side, and stack at 320px without truncating', async ({ page }) => {
  await page.goto('./');
  await page.getByTestId('welcome-start').click();
  const a = (await page.getByTestId('practice-card').boundingBox())!;
  const b = (await page.getByTestId('how-card').boundingBox())!;
  const wide = page.viewportSize()!.width > 380;
  if (wide) expect(Math.abs(a.y - b.y)).toBeLessThan(2);
  await page.setViewportSize({ width: 320, height: 568 });
  const a2 = (await page.getByTestId('practice-card').boundingBox())!;
  const b2 = (await page.getByTestId('how-card').boundingBox())!;
  expect(b2.y).toBeGreaterThan(a2.y + a2.height - 1);
  for (const id of ['practice-card', 'how-card']) {
    expect(await page.getByTestId(id).evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
  }
});
