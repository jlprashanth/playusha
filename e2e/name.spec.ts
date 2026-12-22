import { test, expect, type Locator, type Page } from '@playwright/test';

// The name in the share link (`?for=`). Every test starts as a first run, with nothing stored.
test.use({ storageState: { cookies: [], origins: [] } });

const TELUGU = 'ప్రత్యూష';
const hello = (page: Page, name: string) => page.getByRole('heading', { name: `Hi ${name}`, exact: true, level: 1 });
const telugu = (page: Page) => page.locator('.welcome__name-te');
const english = (page: Page) => page.locator('.welcome__name-en');
const opacity = (l: Locator) => l.evaluate((el) => Number(getComputedStyle(el).opacity));

test('the personal link greets by name, cleans the URL, and the name survives a reload and reaches home', async ({ page }) => {
  await page.goto('./?for=yusha');
  await expect(hello(page, 'Prathyusha')).toBeVisible();
  expect(new URL(page.url()).search).toBe('');

  await page.reload();
  await expect(hello(page, 'Prathyusha')).toBeVisible();

  await page.getByTestId('welcome-start').click();
  await expect(page.getByTestId('module-card')).toHaveCount(12);
  await expect(hello(page, 'Prathyusha')).toBeVisible();
  // Home stays in English letters.
  await expect(page.getByText(TELUGU)).toHaveCount(0);
});

test('only `for` is removed: other params and the route hash stay', async ({ page }) => {
  await page.goto('./?a=1&for=keerthi&b=2#/l/m01-l01-why-playwright');
  await expect(page.getByText('Step 1 of 5')).toBeVisible();
  const url = new URL(page.url());
  expect(url.search).toBe('?a=1&b=2');
  expect(url.hash).toBe('#/l/m01-l01-why-playwright');
});

test('a later link changes the name of someone already welcomed; an unusable one does not', async ({ page }) => {
  await page.goto('./');
  await page.getByTestId('welcome-start').click();
  await expect(hello(page, 'Tester')).toBeVisible();

  await page.goto('./?for=keerthi');
  await expect(page.getByTestId('module-card')).toHaveCount(12);
  await expect(hello(page, 'Keerthi')).toBeVisible();

  await page.goto('./?for=!!!');
  await expect(hello(page, 'Keerthi')).toBeVisible();
  expect(new URL(page.url()).search).toBe('');
});

test('the name starts in English and crossfades once to Telugu', async ({ page }) => {
  await page.goto('./?for=yusha');
  await expect(telugu(page)).toHaveText(TELUGU);
  await expect(telugu(page)).toHaveAttribute('lang', 'te');
  await expect(telugu(page)).toHaveAttribute('aria-hidden', 'true');

  // Drive the real animations by hand, so a slow machine cannot miss a moment.
  const seek = (ms: number) =>
    page.locator('.welcome__name').evaluate((el, t) => {
      const all = el.getAnimations({ subtree: true });
      for (const a of all) {
        a.pause();
        a.currentTime = t;
      }
      return all.map((a) => a.effect!.getComputedTiming().iterations);
    }, ms);
  const hi = page.locator('.welcome__hello > span').first();
  const hiBox = await hi.boundingBox();

  expect(await seek(0)).toEqual([1, 1]); // two spellings, each played once
  for (const ms of [0, 1450]) {
    await seek(ms);
    expect(await opacity(english(page)), `English at ${ms}ms`).toBe(1);
    expect(await opacity(telugu(page)), `Telugu at ${ms}ms`).toBe(0);
  }
  await seek(1850);
  for (const l of [english(page), telugu(page)]) {
    expect(await opacity(l)).toBeGreaterThan(0.2);
    expect(await opacity(l)).toBeLessThan(0.8);
  }
  expect(await hi.boundingBox()).toEqual(hiBox);

  // Let it run out: it stays on Telugu, and the heading still reads the same.
  await page.locator('.welcome__name').evaluate((el) => el.getAnimations({ subtree: true }).forEach((a) => a.play()));
  await expect(telugu(page)).toHaveCSS('opacity', '1');
  await expect(english(page)).toHaveCSS('opacity', '0');
  await expect(hello(page, 'Prathyusha')).toBeVisible();
  expect(await hi.boundingBox()).toEqual(hiBox);
});

test('with reduced motion the Telugu name is there straight away', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('./?for=yusha');
  await expect(telugu(page)).toBeVisible();
  expect(await page.locator('.welcome__name').evaluate((el) => el.getAnimations({ subtree: true }).length)).toBe(0);
  expect(await opacity(telugu(page))).toBe(1);
  expect(await opacity(english(page))).toBe(0);
  await expect(hello(page, 'Prathyusha')).toBeVisible();
});

test('the generic link greets Tester, with no Telugu name', async ({ page }) => {
  await page.goto('./');
  await expect(hello(page, 'Tester')).toBeVisible();
  await expect(telugu(page)).toHaveCount(0);
  await expect(page.locator('[lang="te"]')).toHaveCount(0);
});

/** The text is on one line, inside the screen, and nothing scrolls sideways. */
async function expectOneLine(page: Page, text: Locator) {
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() =>
      text.evaluate((el) => {
        const range = document.createRange();
        range.selectNodeContents(el);
        const rects = [...range.getClientRects()];
        return {
          lines: new Set(rects.map((r) => Math.round(r.top))).size,
          inside: rects.every((r) => r.left >= 0 && r.right <= window.innerWidth),
          sideways: document.documentElement.scrollWidth > window.innerWidth,
          cut: getComputedStyle(el).textOverflow === 'ellipsis' || el.scrollWidth > el.clientWidth + 1,
        };
      }),
    )
    .toEqual({ lines: 1, inside: true, sideways: false, cut: false });
}

test.describe('at 320px', () => {
  test.use({ viewport: { width: 320, height: 568 } });

  // The last one is the widest name the resolver lets through.
  for (const name of ['Tester', 'Prathyusha', 'Satyanarayana', 'Venkata Satyanarayan', 'W'.repeat(20)]) {
    test(`"${name}" fits on one line, on the welcome and on home`, async ({ page }) => {
      await page.goto(`./?for=${encodeURIComponent(name)}`);
      await expect(hello(page, name)).toBeVisible();
      const line = page.locator('.welcome__name');
      await expectOneLine(page, name === 'Prathyusha' ? english(page) : line);
      // 16.5vw is the full size: names up to the length of "Prathyusha" must not shrink.
      const size = await line.evaluate((el) => parseFloat(getComputedStyle(el).fontSize));
      if (name.length <= 10) expect(size).toBeCloseTo(52.8, 1);
      else expect(size).toBeLessThan(52.8);

      await page.getByTestId('welcome-start').click();
      await expect(hello(page, name)).toBeVisible();
      await expectOneLine(page, page.locator('h1 .fit-line'));
    });
  }

  test('the Telugu name fits on one line, with room for the marks above and below', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('./?for=yusha');
    await expectOneLine(page, telugu(page));
    const { ink, box } = await telugu(page).evaluate((el) => {
      const cs = getComputedStyle(el);
      const ctx = document.createElement('canvas').getContext('2d')!;
      ctx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = ctx.measureText(el.textContent!);
      return { ink: m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, box: el.getBoundingClientRect().height };
    });
    expect(ink).toBeGreaterThan(0);
    expect(ink).toBeLessThanOrEqual(box);
  });
});

test('the personal link installs with its own manifest, which differs only in start_url and id', async ({ page, request }) => {
  const manifestUrl = () => page.locator('link[rel="manifest"]').evaluate((el) => (el as HTMLLinkElement).href);

  await page.goto('./');
  await expect(hello(page, 'Tester')).toBeVisible();
  const generic = await manifestUrl();
  expect(new URL(generic).pathname).toBe('/playusha/manifest.webmanifest');

  await page.goto('./?for=keerthi');
  await expect(hello(page, 'Keerthi')).toBeVisible();
  expect(await manifestUrl()).toBe(generic);

  let personal = '';
  for (const name of ['yusha', 'Prathyusha']) {
    await page.goto(`./?for=${name}`);
    await expect(hello(page, 'Prathyusha')).toBeVisible();
    personal = await manifestUrl();
    expect(new URL(personal).pathname).toBe('/playusha/manifest-yusha.webmanifest');
  }

  const { start_url: genericStart, id: genericId, ...genericRest } = await (await request.get(generic)).json();
  const { start_url, id, ...rest } = await (await request.get(personal)).json();
  expect(rest).toEqual(genericRest);
  expect(start_url).toBe('/playusha/?for=yusha');
  expect(id).toBe('/playusha/');
  // The same app to the browser: a manifest without an id is identified by its start_url.
  expect(genericId ?? genericStart).toBe(id);

  for (const icon of rest.icons as { src: string }[]) {
    const res = await request.get(new URL(icon.src, personal).href);
    expect(res.headers()['content-type'], icon.src).toBe('image/png');
  }
});
