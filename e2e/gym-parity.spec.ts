import { test, expect, type Locator, type Page } from '@playwright/test';
import { buildSync } from 'esbuild';
import { fileURLToPath } from 'node:url';
import { mockPages } from '../src/content/gym/pages';
import { alsoWorks, practice } from '../src/content/gym/practice';
import type { MockPageId } from '../src/content/types';
import { buildLocator, type Step } from '../src/gym/engine/build';
import { lessonLocates } from '../tests/lessonLocates';

/**
 * PARITY: the locator gym against real Playwright.
 *
 * For each mock page, a page holds exactly that mock page in its <body>
 * (mounted by the gym's own mountMockPage). The gym engine runs in the page;
 * real Playwright runs the same locator through its real API. Both must
 * match the same elements, in the same order; and for multi-matches, the
 * gym's strict-mode text must equal Playwright's (minus the " aka …"
 * suggestions, which the gym does not compute and says so).
 *
 * The corpus is generated from each page's DOM (every role, name, text,
 * label, attribute, tag, class, id) plus hand-written chains below, plus
 * every practice challenge's answer, and every locate step in the lessons
 * (the answer plus its `alsoWorks`). If this test passes, the gym agrees
 * with Playwright on everything she can do on these pages that the corpus
 * covers.
 */

const bundle = buildSync({
  entryPoints: [fileURLToPath(new URL('./parity/entry.ts', import.meta.url))],
  bundle: true,
  format: 'iife',
  write: false,
  target: 'es2022',
  logLevel: 'silent',
}).outputFiles[0].text;

/** Chains, filters, positions and CSS that the generator does not produce. */
const HANDWRITTEN: Record<MockPageId, string[]> = {
  login: [
    "page.locator('form').getByRole('button')",
    "page.locator('form').getByText('Sign in')",
    "page.locator('form').getByRole('button').first()",
    "page.locator('form').getByRole('button').last()",
    "page.locator('form').getByRole('button').nth(1)",
    "page.locator('form').getByRole('button').nth(5)",
    "page.locator('form').getByRole('button').nth(-2)",
    "page.getByRole('button').filter({ hasText: 'Sign in' })",
    "page.getByRole('button').filter({ hasNotText: 'single' })",
    "page.getByRole('button').filter({ hasText: 'sign', hasNotText: 'single' })",
    "page.locator('.field').filter({ hasText: 'Email' }).locator('input')",
    "page.locator('.field').filter({ hasText: 'Email' }).getByRole('textbox')",
    "page.locator('label').getByText('Remember me')",
    "page.locator('.check').getByText('Remember me')",
    "page.getByText('Remember me').getByRole('checkbox')",
    "page.getByLabel('Password')",
    "page.getByRole('textbox', { name: 'Password' })",
    "page.locator('input[type=password]')",
    "page.locator('button[type=submit]')",
    "page.locator('form button.primary')",
    "page.locator('main').locator('form button')",
    "page.locator('form').locator('main button')",
    "page.locator('.auth > h1')",
    "page.locator('button:not(.primary)')",
    "page.locator('input:checked')",
    "page.locator(':disabled')",
    "page.locator('.row span')",
    "page.locator('[data-testid=login-submit]')",
    "page.locator('#email, #password')",
    "page.getByText('Sign in to continue to your dashboard.')",
    "page.getByText('Welcome back').getByText('Welcome')",
    "page.locator('h1').getByText('Welcome')",
    "page.getByRole('main').getByRole('link')",
    "page.getByRole('banner').getByRole('link')",
    "page.getByRole('paragraph')",
    // CSS scoping: chained selectors must match entirely inside the scope
    "page.locator('form').locator('form button')",
    "page.locator('.field').locator('.field input')",
    "page.locator('form').locator('.field + .field input')",
    "page.locator('form').locator('.field ~ button')",
    "page.locator('main').locator('h1 + p')",
    "page.locator('#password, #email')",
    "page.locator('header + main')",
    "page.locator('header ~ main a')",
    "page.locator('div *')",
    "page.locator('.row > *')",
    "page.locator('main').locator('*')",
    // these involve <body>/<html> in a real page; the gym refuses them
    "page.locator(':not(main) > header')",
    "page.locator('* button')",
    "page.locator('*')",
    "page.locator(':not(.primary)')",
    // Module 3, lesson 3: what getByText('Sign in') finds, and what exact changes
    "page.getByText('Sign in')",
    "page.getByText('Sign in', { exact: true })",
    "page.getByText('sign in')",
    "page.getByText('sign-on')",
    "page.getByRole('textbox')",
    "page.getByLabel('Password', { exact: true })",
    "page.getByLabel('Email', { exact: true })",
    "page.locator('.field').filter({ hasText: 'Password' }).locator('input')",
    "page.getByTestId('login-submit')",
  ],
  products: [
    "page.getByTestId('product-card').filter({ hasText: 'Wireless Headphones' }).getByRole('button')",
    "page.getByTestId('product-card').filter({ hasText: 'Wireless Headphones' }).getByRole('button', { name: 'Add to cart' })",
    "page.getByRole('listitem').filter({ hasText: 'Wireless Headphones' }).getByRole('button')",
    "page.getByRole('listitem').filter({ hasText: 'Headphones' }).getByRole('button')",
    "page.getByRole('listitem').filter({ hasText: 'Wireless' }).getByRole('button')",
    "page.getByRole('listitem').filter({ hasText: 'USB-C Cable' }).getByText('Add to cart')",
    "page.getByRole('listitem').filter({ hasText: 'USB-C Cable' }).getByRole('button')",
    "page.getByTestId('product-card').filter({ hasText: 'Sold out' }).getByRole('button')",
    "page.getByTestId('product-card').filter({ hasNotText: 'Sold out' })",
    "page.getByTestId('product-card').nth(2).getByRole('heading')",
    "page.getByTestId('product-card').last().getByText('Add to cart')",
    "page.getByRole('button', { name: 'Add to cart' }).first()",
    "page.getByRole('button', { name: 'Add to cart' }).nth(4)",
    "page.getByRole('button', { name: 'Add to cart', disabled: false })",
    "page.getByRole('button', { name: 'Add to cart', disabled: true })",
    "page.getByRole('heading', { level: 2 })",
    "page.getByRole('heading', { level: 2 }).filter({ hasText: 'Wireless' })",
    "page.getByRole('img')",
    "page.getByRole('img', { name: 'Wireless Headphones' })",
    "page.getByAltText('Wireless Headphones')",
    "page.getByRole('link', { name: 'Cart' })",
    "page.getByLabel('Cart')",
    "page.getByTitle('View cart')",
    "page.getByText('2')",
    "page.getByText('₹2,499')",
    "page.getByRole('searchbox')",
    "page.getByRole('searchbox', { name: 'Search products' })",
    "page.getByRole('textbox')",
    "page.getByLabel('Search products')",
    "page.locator('.card .btn')",
    "page.locator('.card button')",
    "page.locator('li:has(h2) .btn')",
    "page.locator('.card:nth-child(3) button')",
    "page.locator('li').filter({ hasText: 'Studio' }).locator('button')",
    "page.locator('ul').getByRole('listitem')",
    "page.getByRole('list').getByRole('listitem').nth(1)",
    "page.locator('.grid').locator('.catalogue h2')",
    // Module 3, lesson 4: filter on text the card contains, and position picks
    "page.getByTestId('product-card').filter({ hasText: '1,799' })",
    "page.getByTestId('product-card').filter({ hasText: '₹1,799' })",
    "page.getByTestId('product-card').filter({ hasText: '1,799' }).getByRole('button')",
    "page.getByTestId('product-card').filter({ hasText: '1,799' }).getByText('Add to cart')",
    "page.getByTestId('product-card').filter({ hasText: '99' })",
    "page.getByTestId('product-card').filter({ hasText: '99' }).getByRole('button', { name: 'Add to cart' })",
    "page.getByTestId('product-card').filter({ hasText: 'Headphones' }).getByRole('button')",
    "page.getByRole('listitem').filter({ hasText: 'Headphones' })",
    "page.getByRole('button', { name: 'Add to cart' }).last()",
    "page.getByRole('button', { name: 'Add to cart' }).nth(2)",
    "page.getByTestId('product-card').nth(2).getByRole('button', { name: 'Add to cart' })",
    "page.getByTestId('product-card').first().getByRole('button')",
    "page.getByTestId('product-card').filter({ hasNotText: 'Sold out' }).getByRole('button', { name: 'Add to cart' })",
  ],
  orders: [
    "page.getByRole('row', { name: '#1042' }).getByRole('button', { name: 'Cancel' })",
    "page.getByRole('row').filter({ hasText: '#1042' }).getByRole('button', { name: 'Cancel' })",
    "page.getByRole('row').filter({ hasText: 'Ravi Kumar' }).getByRole('button', { name: 'Cancel' })",
    "page.getByRole('row').filter({ hasText: 'Ravi' }).getByRole('button', { name: 'Cancel' })",
    "page.getByRole('row').filter({ hasText: 'Ravi' }).filter({ hasNotText: 'Teja' })",
    "page.getByRole('row').filter({ hasText: 'Pending' })",
    "page.getByRole('row').filter({ hasText: 'Cancel' })",
    "page.getByRole('row').filter({ hasNotText: 'Cancelled' })",
    "page.getByRole('row').nth(2).getByRole('checkbox')",
    "page.getByRole('row').first()",
    "page.locator('tr').filter({ hasText: '#1042' }).locator('button').last()",
    "page.locator('tbody tr').nth(1).getByText('Cancel')",
    "page.locator('tbody').locator('table button')",
    "page.locator('tr').getByText('Pending')",
    "page.getByRole('cell', { name: 'Ravi Kumar' })",
    "page.getByRole('cell').filter({ hasText: 'Ravi' })",
    "page.getByRole('columnheader')",
    "page.getByRole('columnheader', { name: 'Status' })",
    "page.getByRole('rowgroup')",
    "page.getByRole('table').getByRole('row')",
    "page.getByRole('checkbox', { checked: true })",
    "page.getByRole('checkbox', { checked: false })",
    "page.getByRole('checkbox', { name: 'Select order #1043' })",
    "page.getByLabel('Select order #1043')",
    "page.getByLabel('Select order')",
    "page.getByRole('button', { name: 'Cancel' })",
    "page.getByRole('button', { name: 'Cancel', exact: true })",
    "page.getByRole('button', { name: 'Cancel', exact: true, disabled: false })",
    "page.getByRole('button', { name: 'cancel' })",
    "page.getByRole('button', { name: 'Pending' })",
    "page.getByText('Pending')",
    "page.getByText('Pending', { exact: true })",
    "page.getByText('Shipped').first()",
    "page.locator('.status')",
    "page.locator('.status.pending')",
    "page.locator('td:nth-child(2)')",
    "page.locator('button[disabled]')",
    "page.locator('.chips button')",
    "page.locator('.actions button:first-child')",
    "page.getByRole('navigation').getByRole('link')",
    "page.getByRole('link', { name: 'Orders' })",
    "page.getByText('Orders')",
    "page.getByRole('heading', { name: 'Orders' })",
    "page.locator('tr').locator('tr button')",
    "page.getByRole('row').locator('td button')",
    "page.getByRole('row').locator('tbody button')",
    "page.locator('.actions').locator('.actions button')",
    "page.locator('td').locator('div > button:last-child')",
    "page.locator('table').locator('thead th:nth-child(2)')",
    // Module 3, lessons 2, 3 and 5: role vs text, aria-label, and scoping to a row
    "page.getByRole('button', { name: 'Pending' })",
    "page.getByRole('button', { name: 'Pending', exact: true })",
    "page.locator('.chips').getByText('Pending')",
    "page.getByText('Pending').first()",
    "page.locator('.chips button').filter({ hasText: 'Pending' })",
    "page.getByText('#1044')",
    "page.getByLabel('1044')",
    "page.getByLabel('Select order #1044')",
    "page.getByRole('checkbox', { name: 'Select order #1044' })",
    "page.getByRole('row', { name: 'Ravi Teja' }).getByRole('checkbox')",
    "page.locator('tr').filter({ hasText: '#1044' }).locator('input')",
    "page.getByRole('row').getByRole('button', { name: 'Cancel' })",
    "page.getByRole('row').getByRole('checkbox')",
    "page.getByRole('row', { name: 'Sana Shaikh' }).getByRole('checkbox')",
    "page.getByRole('row').filter({ hasText: 'Sana Shaikh' }).getByRole('checkbox')",
    "page.getByRole('row').filter({ hasText: 'Sana' }).getByLabel('Select order')",
    "page.locator('tr').filter({ hasText: 'Sana' }).locator('input')",
    "page.getByLabel('Select order #1045')",
    "page.getByLabel('Sana')",
  ],
};

/** The same locator, built through Playwright's real API. */
function toPlaywright(page: Page, steps: Step[]): Locator {
  let l: Page | Locator = page;
  for (const s of steps) {
    switch (s.kind) {
      case 'role': {
        const opts: Parameters<Page['getByRole']>[1] = {};
        if (s.name !== undefined) opts.name = s.name;
        if (s.exact !== undefined) opts.exact = s.exact;
        if (s.level !== undefined) opts.level = s.level;
        if (s.checked !== undefined) opts.checked = s.checked;
        if (s.disabled !== undefined) opts.disabled = s.disabled;
        l = l.getByRole(s.role as Parameters<Page['getByRole']>[0], opts);
        break;
      }
      case 'text':
        l = l.getByText(s.value, s.exact === undefined ? undefined : { exact: s.exact });
        break;
      case 'label':
        l = l.getByLabel(s.value, s.exact === undefined ? undefined : { exact: s.exact });
        break;
      case 'placeholder':
        l = l.getByPlaceholder(s.value, s.exact === undefined ? undefined : { exact: s.exact });
        break;
      case 'alt':
        l = l.getByAltText(s.value, s.exact === undefined ? undefined : { exact: s.exact });
        break;
      case 'title':
        l = l.getByTitle(s.value, s.exact === undefined ? undefined : { exact: s.exact });
        break;
      case 'testid':
        l = l.getByTestId(s.value);
        break;
      case 'css':
        l = l.locator(s.selector);
        break;
      case 'filter': {
        const opts: { hasText?: string; hasNotText?: string } = {};
        if (s.hasText !== undefined) opts.hasText = s.hasText;
        if (s.hasNotText !== undefined) opts.hasNotText = s.hasNotText;
        l = (l as Locator).filter(opts);
        break;
      }
      case 'nth':
        l = s.method === 'first' ? (l as Locator).first() : s.method === 'last' ? (l as Locator).last() : (l as Locator).nth(s.index);
        break;
    }
  }
  return l as Locator;
}

/** Playwright's strict-mode message with the " aka …" suggestions removed. */
function stripAka(message: string): string {
  const start = message.indexOf('strict mode violation');
  const lines = message.slice(start).split('\n');
  const out = [lines[0]];
  for (const line of lines.slice(1)) {
    if (!/^ {4}(\d+\) |\.\.\.)/.test(line)) break;
    out.push(line.replace(/ aka .*$/, ''));
  }
  return out.join('\n');
}

for (const id of Object.keys(mockPages) as MockPageId[]) {
  test(`parity: ${id} page — the gym matches what real Playwright matches`, async ({ page }) => {
    test.setTimeout(240_000);
    await page.setContent(
      `<!doctype html><html><head><meta charset="utf-8"><style>${mockPages[id].css}</style></head><body></body></html>`,
    );
    await page.addScriptTag({ content: bundle });
    await page.evaluate((pageId) => window.__gym.mount(pageId), id);

    const generated: string[] = await page.evaluate(() => window.__gym.corpus());
    const challenges = practice
      .filter((c) => c.do.page === id)
      .flatMap((c) => [c.do.hints[2].code!, ...(alsoWorks[c.id] ?? [])]);
    const lessonAnswers = (await lessonLocates())
      .filter((l) => l.step.page === id)
      .flatMap((l) => [l.step.hints[2].code!, ...(l.step.alsoWorks ?? [])]);
    const corpus = [...new Set([...generated, ...HANDWRITTEN[id], ...challenges, ...lessonAnswers])];

    const mismatches: string[] = [];
    let compared = 0;
    let strictCompared = 0;
    const refused: string[] = [];

    const gymResults = await page.evaluate((list) => list.map((s) => window.__gym.run(s)), corpus);

    for (const [i, src] of corpus.entries()) {
      const gym = gymResults[i];
      if (!gym.ok) {
        if (gym.kind === 'unsupported') {
          refused.push(`${src}  →  ${gym.message}`);
          continue;
        }
        mismatches.push(`GYM REJECTED ${src}\n      ${gym.kind}: ${gym.message}`);
        continue;
      }
      const pw = toPlaywright(page, buildLocator(src).steps);
      let pwIndices: number[];
      try {
        pwIndices = await pw.evaluateAll((els) => {
          const all = Array.from(document.body.querySelectorAll('*'));
          return els.map((e) => all.indexOf(e));
        });
      } catch (e) {
        mismatches.push(`PLAYWRIGHT THREW ${src}\n      ${(e as Error).message.split('\n')[0]}`);
        continue;
      }
      compared++;
      if (JSON.stringify(gym.indices) !== JSON.stringify(pwIndices)) {
        mismatches.push(`DIFFERENT MATCHES ${src}\n      gym:        [${gym.indices}]\n      playwright: [${pwIndices}]`);
        continue;
      }
      if (gym.strict) {
        const err = await pw.getAttribute('data-none', { timeout: 2000 }).then(
          () => 'no error',
          (e: Error) => e.message,
        );
        const real = stripAka(err);
        strictCompared++;
        if (real !== gym.strict)
          mismatches.push(`DIFFERENT STRICT-MODE TEXT ${src}\n--- playwright\n${real}\n--- gym\n${gym.strict}`);
      }
    }

    // Second pass: the app mounts the page in a SHADOW ROOT, not <body>. The
    // gym must give exactly the same answer (or the same refusal) there.
    await page.setContent('<!doctype html><html><head><meta charset="utf-8"></head><body></body></html>');
    await page.addScriptTag({ content: bundle });
    await page.evaluate((pageId) => window.__gym.mount(pageId, 'shadow'), id);
    const shadowResults = await page.evaluate((list) => list.map((s) => window.__gym.run(s)), corpus);
    let shadowDiffs = 0;
    for (const [i, src] of corpus.entries()) {
      const a = gymResults[i];
      const b = shadowResults[i];
      const same = a.ok && b.ok ? JSON.stringify(a.indices) === JSON.stringify(b.indices) && a.strict === b.strict : a.ok === b.ok && (a.ok || (!b.ok && a.kind === b.kind));
      if (!same) {
        shadowDiffs++;
        mismatches.push(`SHADOW ROOT DIFFERS FROM BODY ${src}\n      body:   ${JSON.stringify(a)}\n      shadow: ${JSON.stringify(b)}`);
      }
    }

    console.log(
      `[parity ${id} · ${test.info().project.name}] ${compared} locators compared with Playwright, ${strictCompared} strict-mode texts compared, ` +
        `${corpus.length} compared body vs shadow root (${shadowDiffs} differ), ` +
        `${refused.length} refused by the gym as not-in-gym-yet, ${mismatches.length} mismatches`,
    );
    if (refused.length) console.log(`  refused:\n    ${refused.join('\n    ')}`);
    expect(mismatches, mismatches.join('\n\n')).toEqual([]);
  });
}
