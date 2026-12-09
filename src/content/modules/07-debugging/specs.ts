/**
 * The test files used in Module 7: the ones she runs in her real tasks, and
 * the ones whose captured output appears inside lessons. They live here as
 * plain strings so the lessons and the capture read the same text.
 * Each one is a complete spec: it runs as it stands.
 *
 * Every one of these was run with Playwright 1.65.2; see real-output.ts for
 * what they printed. Pages are built with `page.setContent`, or served by a
 * small `node:http` server inside the spec, on a port of its own, so no
 * website is needed. The one exception is todoSpec, which uses
 * https://demo.playwright.dev/todomvc, the site Playwright's own docs use.
 */

/* ---------- Lesson 1: which tool ---------- */

/** Predict (1): three tests, three different fates under retries and on-first-retry. */
export const basketSpec = `import { test, expect } from '@playwright/test';

const basketPage = \`<h1>Basket</h1><p role="status">Total: 40</p>\`;

test('A: passes first time', async ({ page }) => {
  await page.setContent(basketPage);
  await expect(page.getByRole('status')).toHaveText('Total: 40');
});

test('B: fails once, then passes', async ({ page }, testInfo) => {
  await page.setContent(basketPage);
  const expected = testInfo.retry === 0 ? 'Total: 45' : 'Total: 40';
  await expect(page.getByRole('status')).toHaveText(expected);
});

test('C: fails every time', async ({ page }) => {
  await page.setContent(basketPage);
  await expect(page.getByRole('status')).toHaveText('Total: 45');
});`;

/** Do (1): one failing test, run with the default retries of 0. */
export const cartSpec = `import { test, expect } from '@playwright/test';

test('cart total', async ({ page }) => {
  await page.setContent(\`<h1>Cart</h1><p role="status">Total: 40</p>\`);
  await expect(page.getByRole('status')).toHaveText('Total: 45');
});`;

/** Real tasks (1 and 2): a button whose request gets a 500, so the page never confirms. */
export const ordersSpec = `import { test, expect } from '@playwright/test';
import { createServer, type Server } from 'node:http';

const shopPage = \`
  <h1>Corner shop</h1>
  <button id="order">Place order</button>
  <p role="status"></p>
  <script>
    document.getElementById('order').onclick = async () => {
      const status = document.querySelector('[role=status]');
      status.textContent = 'Placing order';
      const res = await fetch('/api/orders', { method: 'POST' });
      if (res.ok) status.textContent = 'Order confirmed';
      else console.error('POST /api/orders failed with ' + res.status);
    };
  </script>\`;

let server: Server;

test.beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === '/api/orders') {
      res.writeHead(500, { 'content-type': 'application/json' });
      res.end('{"error":"stock service unavailable"}');
    } else {
      res.writeHead(200, { 'content-type': 'text/html' });
      res.end(shopPage);
    }
  });
  await new Promise<void>((done) => server.listen(4310, done));
});

test.afterAll(() => server.close());

test('place an order', async ({ page }) => {
  await page.goto('http://localhost:4310/');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('status')).toHaveText('Order confirmed');
});`;

/* ---------- Lesson 2: reading a trace ---------- */

/** Do (2): the Pay now button never enables, because the address check gets a 500. */
export const checkoutSpec = `import { test, expect } from '@playwright/test';
import { createServer, type Server } from 'node:http';

test.use({ actionTimeout: 5000 });

const checkoutPage = \`
  <h1>Checkout</h1>
  <label>Address <input id="address"></label>
  <button id="pay" disabled>Pay now</button>
  <p role="status"></p>
  <script>
    fetch('/api/offers');
    document.getElementById('address').oninput = async () => {
      const res = await fetch('/api/address-check');
      if (res.ok) document.getElementById('pay').disabled = false;
    };
    document.getElementById('pay').onclick = () => {
      document.querySelector('[role=status]').textContent = 'Paid';
    };
  </script>\`;

let server: Server;

test.beforeAll(async () => {
  server = createServer((req, res) => {
    if (req.url === '/api/address-check') {
      res.writeHead(500, { 'content-type': 'application/json' });
      res.end('{"error":"address service unavailable"}');
    } else if (req.url === '/api/offers') {
      res.writeHead(200, { 'content-type': 'application/json' });
      res.end('[]');
    } else {
      res.writeHead(200, { 'content-type': 'text/html' });
      res.end(checkoutPage);
    }
  });
  await new Promise<void>((done) => server.listen(4311, done));
});

test.afterAll(() => server.close());

test('pay for the order', async ({ page }) => {
  await page.goto('http://localhost:4311/');
  await page.getByLabel('Address').fill('12 Park Road');
  await page.getByRole('button', { name: 'Pay now' }).click();
  await expect(page.getByRole('status')).toHaveText('Paid');
});`;

/* ---------- Lesson 5: Inspector ---------- */

/** Real task (5): the guarded page.pause(), then slowMo and --debug. */
export const pauseSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const basketPage = \`
  <h1>Basket</h1>
  <label>Code <input id="code"></label>
  <button id="apply" disabled>Apply code</button>
  <p role="status">Total: 40</p>
  <script>
    document.getElementById('code').oninput = (e) => {
      document.getElementById('apply').disabled = e.target.value === '';
    };
    document.getElementById('apply').onclick = () => {
      document.querySelector('[role=status]').textContent = 'Total: 36';
    };
  </script>\`;

test('apply a discount code', async ({ page }) => {
  await page.setContent(basketPage);
  await page.getByLabel('Code').fill('SAVE10');
  if (process.env.DEBUG_BASKET) await page.pause();
  await page.getByRole('button', { name: 'Apply code' }).click();
  await expect(page.getByRole('status')).toHaveText('Total: 36');
});`;

/** Do (5): the click on a disabled button, with no pause yet. */
export const discountSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const basketPage = \`
  <h1>Basket</h1>
  <label>Code <input id="code"></label>
  <button id="apply" disabled>Apply code</button>
  <p role="status">Total: 40</p>
  <script>
    document.getElementById('code').oninput = (e) => {
      document.getElementById('apply').disabled = e.target.value === '';
    };
    document.getElementById('apply').onclick = () => {
      document.querySelector('[role=status]').textContent = 'Total: 36';
    };
  </script>\`;

test('apply a discount code', async ({ page }) => {
  await page.setContent(basketPage);
  await page.getByRole('button', { name: 'Apply code' }).click();
  await expect(page.getByRole('status')).toHaveText('Total: 36');
});`;

/* ---------- Lesson 6: the debugging order ---------- */

/** Predict and real task (6): an overlay covers the Buy ticket button, and nothing lowers the action timeout. */
export const promoSpec = `import { test, expect } from '@playwright/test';

const ticketPage = \`
  <h1>Ticket desk</h1>
  <button onclick="document.querySelector('[role=status]').textContent = 'Ticket booked'">Buy ticket</button>
  <p role="status"></p>
  <div class="newsletter-overlay" style="position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); color: white">
    <p>Join our mailing list</p>
    <button onclick="this.parentElement.remove()">Close</button>
  </div>\`;

test('buy a ticket', async ({ page }) => {
  await page.setContent(ticketPage);
  await page.getByRole('button', { name: 'Buy ticket' }).click();
  await expect(page.getByRole('status')).toHaveText('Ticket booked');
});`;

/** Lesson 6 note: selectOption on an option that is not there, with no actionTimeout. */
export const selectHangSpec = `import { test, expect } from '@playwright/test';
const page_ = \`<label>Plan <select><option value="pro-m">Pro (monthly)</option><option value="pro-y">Pro (annual)</option></select></label>\`;
test('select', async ({ page }) => {
  await page.setContent(page_);
  await page.getByLabel('Plan').selectOption('Pro');
});`;

/** Real task (6): the same page with actionTimeout: 5000. */
export const promoTimeoutSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const ticketPage = \`
  <h1>Ticket desk</h1>
  <button onclick="document.querySelector('[role=status]').textContent = 'Ticket booked'">Buy ticket</button>
  <p role="status"></p>
  <div class="newsletter-overlay" style="position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); color: white">
    <p>Join our mailing list</p>
    <button onclick="this.parentElement.remove()">Close</button>
  </div>\`;

test('buy a ticket', async ({ page }) => {
  await page.setContent(ticketPage);
  await page.getByRole('button', { name: 'Buy ticket' }).click();
  await expect(page.getByRole('status')).toHaveText('Ticket booked');
});`;

/* ---------- Lesson 4: Codegen ---------- */

/** Do (4): the answer to the Codegen rewrite, as it runs against its own page. */
export const joinSpec = `import { test, expect } from '@playwright/test';
import { createServer, type Server } from 'node:http';

const joinPage = \`<h1>Join the club</h1>
<form onsubmit="event.preventDefault(); document.querySelector('[role=status]').textContent = 'Welcome, ' + document.querySelector('#name').value">
<label>Full name <input id="name"></label>
<label>Email <input type="email"></label>
<label><input type="checkbox"> I agree to the terms</label>
<button>Join now</button></form><p role="status"></p>\`;

let server: Server;
test.beforeAll(async () => {
  server = createServer((req, res) => { res.writeHead(200, { 'content-type': 'text/html' }); res.end(joinPage); });
  await new Promise<void>((done) => server.listen(4320, done));
});
test.afterAll(() => server.close());

test('a visitor can join the club', async ({ page }) => {
  await page.goto('http://localhost:4320/');
  await page.getByLabel('Full name').fill('Priya Rao');
  await page.getByLabel('Email').fill('priya@example.com');
  await page.getByLabel('I agree to the terms').check();
  await page.getByRole('button', { name: 'Join now' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, Priya Rao');
});`;

/** Real task (4): the Codegen recording of the todo site, rewritten. */
export const todoSpec = `import { test, expect } from '@playwright/test';

test('finish one of two todos and filter to the active one', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc/#/');
  await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('buy milk');
  await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');
  await page.getByRole('textbox', { name: 'What needs to be done?' }).fill('book tickets');
  await page.getByRole('textbox', { name: 'What needs to be done?' }).press('Enter');
  await page.getByRole('listitem').filter({ hasText: 'buy milk' }).getByLabel('Toggle Todo').check();
  await page.getByRole('link', { name: 'Active' }).click();
  await expect(page.getByTestId('todo-title')).toHaveText(['book tickets']);
});`;
