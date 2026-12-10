/**
 * The files used in Module 10: the ones she pastes in her real tasks, and the
 * ones whose captured output appears inside lessons. They live here as plain
 * strings so the lessons and the capture read the same text.
 *
 * Every one of these was run with Playwright 1.65.2; see real-output.ts for
 * what they printed. They all run against one made-up shop (`shopServer`),
 * started by `pomConfig` through `webServer`, so no real website is needed.
 * Her project folder is the one `npm init playwright@latest` made. The shop
 * and its tests live in a `pom-tests` folder beside the usual `tests` one.
 */

/* ---------- The shop: one server, one config, pasted in lesson 1 and used by every lesson ---------- */

/** A tiny shop that lives in memory and starts fresh every time it starts. */
export const shopServer = `import { createServer } from 'node:http';

// A tiny made-up shop. It lives in memory and starts fresh every time it starts.
const orders = [
  { id: 1001, customer: 'Ravi', total: 3100, status: 'open' },
  { id: 1002, customer: 'Sita', total: 1250, status: 'open' },
  { id: 998, customer: 'Anil', total: 800, status: 'shipped' },
];
let nextId = 2001;

const nav = '<nav aria-label="Main"><a href="/dashboard">Dashboard</a> <a href="/orders">Orders</a></nav>';
const html = (body, withNav = true) =>
  '<!doctype html><title>Shop</title>' + (withNav ? nav : '') + '<main>' + body + '</main>';
const script = (fn) => '<script>(' + fn + ')()</script>';

function loginScript() {
  document.getElementById('go').onclick = async () => {
    const res = await fetch('/api/login', {
      method: 'POST',
      body: JSON.stringify({
        email: document.getElementById('email').value,
        password: document.getElementById('password').value,
      }),
    });
    if (res.ok) location.href = '/dashboard';
    else document.getElementById('message').innerHTML = '<span role="alert">Invalid email or password</span>';
  };
}

function ordersScript() {
  async function load() {
    const all = await (await fetch('/api/orders')).json();
    for (const status of ['open', 'shipped']) {
      const rows = all
        .filter((o) => o.status === status)
        .map(
          (o) =>
            '<tr><td>' + o.id + '</td><td>' + o.customer + '</td><td>' + o.total + '</td>' +
            '<td><button data-ask="' + o.id + '">Delete</button></td></tr>',
        )
        .join('');
      document.getElementById(status).innerHTML =
        '<tr><th>Order</th><th>Customer</th><th>Total</th><th></th></tr>' + rows;
    }
  }
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('button');
    if (!button) return;
    const dialog = document.getElementById('dialog');
    if (button.dataset.ask) {
      dialog.innerHTML =
        '<div role="dialog" aria-label="Delete order"><p>Delete order ' + button.dataset.ask + '?</p>' +
        '<button>Cancel</button> <button data-remove="' + button.dataset.ask + '">Delete</button></div>';
    } else if (button.dataset.remove) {
      await fetch('/api/orders/' + button.dataset.remove, { method: 'DELETE' });
      dialog.innerHTML = '';
      await load();
    } else if (button.textContent === 'Cancel') {
      dialog.innerHTML = '';
    }
  });
  load();
}

const pages = {
  '/login': html(
    '<h1>Sign in</h1>' +
      '<label>Email <input id="email"></label>' +
      '<label>Password <input id="password" type="password"></label>' +
      '<button id="go">Sign in</button>' +
      '<p id="message"></p>' +
      script(loginScript),
    false,
  ),
  '/dashboard': html('<h1>Welcome back</h1><p>Your shop at a glance.</p>'),
  '/orders': html(
    '<h1>Orders</h1>' +
      '<h2>Open orders</h2><table id="open" aria-label="Open orders"></table>' +
      '<h2>Shipped orders</h2><table id="shipped" aria-label="Shipped orders"></table>' +
      '<div id="dialog"></div>' +
      script(ordersScript),
  ),
};

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  let text = '';
  for await (const chunk of req) text += chunk;

  const send = (status, type, body = '') => {
    res.writeHead(status, { 'content-type': type });
    res.end(body);
  };
  const json = (status, value) => send(status, 'application/json', JSON.stringify(value));

  if (pathname === '/api/login' && req.method === 'POST') {
    const { email, password } = JSON.parse(text);
    return json(email === 'qa@example.com' && password === 'secret123' ? 200 : 401, {});
  }
  if (pathname === '/api/orders' && req.method === 'GET') return json(200, orders);
  if (pathname === '/api/orders' && req.method === 'POST') {
    const order = { id: nextId++, status: 'open', ...JSON.parse(text) };
    orders.push(order);
    return json(201, order);
  }
  if (pathname.startsWith('/api/orders/') && req.method === 'DELETE') {
    const index = orders.findIndex((o) => String(o.id) === pathname.split('/').pop());
    if (index >= 0) orders.splice(index, 1);
    return send(204, 'text/plain');
  }
  if (pathname in pages) return send(200, 'text/html', pages[pathname]);
  send(404, 'text/plain', 'Not found');
}).listen(4300);`;

/** Starts the shop before the tests, and points \`page.goto('/orders')\` at it. */
export const pomConfig = `import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './pom-tests',
  // One shop, kept in memory and shared by every test, so one worker at a time.
  workers: 1,
  timeout: 15_000,
  expect: { timeout: 3000 },
  use: { baseURL: 'http://localhost:4300', actionTimeout: 3000 },
  webServer: { command: 'node pom-tests/shop-server.mjs', url: 'http://localhost:4300/login' },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
});`;

/* ---------- Lesson 1: the problem, and lazy locators ---------- */

/** Predict and real task: two locators built on a blank page, one for something that exists later and one for something that never does. */
export const lazySpec = `import { test, expect } from '@playwright/test';

test('locators are recipes, not searches', async ({ page }) => {
  // The page is still blank here.
  const heading = page.getByRole('heading', { name: 'Orders', exact: true });
  const exportButton = page.getByRole('button', { name: 'Export' });
  console.log('both locators built');

  await page.goto('/orders');
  await expect(heading).toBeVisible();
  console.log('heading found');

  await exportButton.click();
  console.log('export clicked');
});`;

/* ---------- Lesson 2: writing one ---------- */

/** Predict: openOrders forgets its return, and the test uses what it should have returned. */
export const missingReturnSpec = `import { test, expect, type Locator, type Page } from '@playwright/test';

class OrdersPage {
  readonly heading: Locator;

  constructor(page: Page) {
    this.heading = page.getByRole('heading', { name: 'Orders', exact: true });
  }
}

class DashboardPage {
  readonly ordersLink: Locator;

  constructor(private readonly page: Page) {
    this.ordersLink = page.getByRole('link', { name: 'Orders' });
  }

  async openOrders() {
    await this.ordersLink.click();
    new OrdersPage(this.page);
  }
}

test('opens the orders page from the dashboard', async ({ page }) => {
  await page.goto('/dashboard');
  const dashboard = new DashboardPage(page);
  const orders = await dashboard.openOrders();
  await expect(orders.heading).toBeVisible();
});`;

/** Real task: three page objects in one file. The login page hands back the dashboard, and the dashboard hands back the orders page. */
export const pagesFileV1 = `import type { Locator, Page } from '@playwright/test';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  // private readonly page: Page declares a field called page and stores the argument in it,
  // because goto() and signIn() use this.page again
  constructor(private readonly page: Page) {
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  // : Promise<DashboardPage> is the return type: a DashboardPage, once the awaits are done
  async signIn(email: string, password: string): Promise<DashboardPage> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
    return new DashboardPage(this.page);
  }
}

export class DashboardPage {
  readonly heading: Locator;
  readonly ordersLink: Locator;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Welcome back' });
    this.ordersLink = page.getByRole('link', { name: 'Orders' });
  }

  async openOrders(): Promise<OrdersPage> {
    await this.ordersLink.click();
    return new OrdersPage(this.page);
  }
}

export class OrdersPage {
  readonly heading: Locator;

  constructor(page: Page) {   // the page is used here only, so it is not kept
    this.heading = page.getByRole('heading', { name: 'Orders', exact: true });
  }
}`;

/** Real task: a test that reads like the user's steps. */
export const signInSpec = `import { test, expect } from '@playwright/test';
import { LoginPage } from './pages';

test('signs in, then opens the orders page', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  const dashboard = await login.signIn('qa@example.com', 'secret123');
  await expect(dashboard.heading).toBeVisible();
  const orders = await dashboard.openOrders();
  await expect(orders.heading).toBeVisible();
});`;

/* ---------- Lesson 3: component objects ---------- */

/** Real task: three components. NavBar finds itself, DataGrid and Modal are handed a root. */
export const componentsFile = `import type { Locator, Page } from '@playwright/test';

// Every page has one nav bar, so the nav bar knows where it is.
export class NavBar {
  private readonly root: Locator;   // private: only NavBar uses it, so a page object cannot reach it

  constructor(page: Page) {
    this.root = page.getByRole('navigation', { name: 'Main' });
  }

  async goTo(name: string) {
    await this.root.getByRole('link', { name }).click();
  }
}

// A page can have several grids, so the page object says which one this is.
export class DataGrid {
  readonly rows: Locator;

  // readonly root in the parentheses: declare a public field called root, and store the argument in it
  constructor(readonly root: Locator) {
    this.rows = root.getByRole('row');
  }

  // : Locator after the parentheses is the type of what this method returns
  rowFor(text: string): Locator {
    return this.rows.filter({ hasText: text });
  }
}

export class Modal {
  readonly message: Locator;

  // private readonly root: the same shorthand, but the field is private
  constructor(private readonly root: Locator) {
    this.message = root.getByRole('paragraph');
  }

  async confirm(name: string) {
    await this.root.getByRole('button', { name }).click();   // { name } is short for { name: name }
  }

  async cancel() {
    await this.root.getByRole('button', { name: 'Cancel' }).click();
  }
}`;

/** Real task: the pages from lesson 2, now built from components. Replaces pages.ts. */
export const pagesFileV2 = `import type { Locator, Page } from '@playwright/test';
import { DataGrid, Modal, NavBar } from './components';

export class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
  }

  async goto() {
    await this.page.goto('/login');
  }

  async signIn(email: string, password: string): Promise<DashboardPage> {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
    return new DashboardPage(this.page);
  }
}

export class DashboardPage {
  readonly heading: Locator;
  readonly nav: NavBar;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Welcome back' });
    this.nav = new NavBar(page);
  }

  async openOrders(): Promise<OrdersPage> {
    await this.nav.goTo('Orders');
    return new OrdersPage(this.page);
  }
}

export class OrdersPage {
  readonly heading: Locator;
  readonly nav: NavBar;
  readonly openOrders: DataGrid;
  readonly shippedOrders: DataGrid;
  readonly deleteDialog: Modal;

  constructor(private readonly page: Page) {
    this.heading = page.getByRole('heading', { name: 'Orders', exact: true });
    this.nav = new NavBar(page);
    this.openOrders = new DataGrid(page.getByRole('table', { name: 'Open orders' }));
    this.shippedOrders = new DataGrid(page.getByRole('table', { name: 'Shipped orders' }));
    this.deleteDialog = new Modal(page.getByRole('dialog', { name: 'Delete order' }));
  }

  async goto() {
    await this.page.goto('/orders');
  }

  async startDelete(customer: string): Promise<Modal> {
    await this.openOrders.rowFor(customer).getByRole('button', { name: 'Delete' }).click();
    return this.deleteDialog;
  }
}`;

/** Real task: tests that use the components. The third one makes its own order through the API, so it leaves the shop as it found it. */
export const ordersSpec = `import { test, expect } from '@playwright/test';
import { DashboardPage, OrdersPage } from './pages';

test('the nav bar works from two pages', async ({ page }) => {
  await page.goto('/dashboard');
  const orders = await new DashboardPage(page).openOrders();
  await expect(orders.heading).toBeVisible();
  await orders.nav.goTo('Dashboard');
  await expect(new DashboardPage(page).heading).toBeVisible();
});

test('each grid counts its own rows', async ({ page }) => {
  const orders = new OrdersPage(page);
  await orders.goto();
  await expect(orders.openOrders.rows).toHaveCount(3);
  await expect(orders.shippedOrders.rows).toHaveCount(2);
});

test('deletes an order through the confirm dialog', async ({ page, request }) => {
  await request.post('/api/orders', { data: { customer: 'Meena', total: 500 } });
  const orders = new OrdersPage(page);
  await orders.goto();
  const dialog = await orders.startDelete('Meena');
  await expect(dialog.message).toContainText('Delete order');
  await dialog.confirm('Delete');
  await expect(orders.openOrders.rowFor('Meena')).toHaveCount(0);
});`;

/** Do and captured: both grids are built from the same root, so each one sees every row. */
export const wiringBugSpec = `import { test, expect, type Locator, type Page } from '@playwright/test';

class DataGrid {
  readonly rows: Locator;

  constructor(readonly root: Locator) {
    this.rows = root.getByRole('row');
  }
}

class OrdersPage {
  readonly openOrders: DataGrid;
  readonly shippedOrders: DataGrid;

  constructor(page: Page) {
    this.openOrders = new DataGrid(page.getByRole('table'));
    this.shippedOrders = new DataGrid(page.getByRole('table'));
  }
}

test('each grid counts its own rows', async ({ page }) => {
  await page.goto('/orders');
  const orders = new OrdersPage(page);
  await expect(orders.openOrders.rows).toHaveCount(3);
  await expect(orders.shippedOrders.rows).toHaveCount(2);
});`;

/* ---------- Lesson 4: page objects done badly ---------- */

/** Predict and real task: an expect inside signIn, and a test that wants the refusal. */
export const buriedSpec = `import { test, expect, type Locator, type Page } from '@playwright/test';

class LoginPage {
  readonly email: Locator;
  readonly password: Locator;
  readonly submit: Locator;
  readonly welcome: Locator;
  readonly alert: Locator;

  constructor(private readonly page: Page) {
    this.email = page.getByLabel('Email');
    this.password = page.getByLabel('Password');
    this.submit = page.getByRole('button', { name: 'Sign in' });
    this.welcome = page.getByRole('heading', { name: 'Welcome back' });
    this.alert = page.getByRole('alert');
  }

  async goto() {
    await this.page.goto('/login');
  }

  async signIn(email: string, password: string) {
    await this.email.fill(email);
    await this.password.fill(password);
    await this.submit.click();
    await expect(this.welcome).toBeVisible();
  }
}

test('signs in', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.signIn('qa@example.com', 'secret123');
});

test('a refused password shows an error', async ({ page }) => {
  const login = new LoginPage(page);
  await login.goto();
  await login.signIn('qa@example.com', 'not-the-password');
  await expect(login.alert).toHaveText('Invalid email or password');
});`;

/* ---------- Lesson 5: fixtures and page objects ---------- */

/** Predict: the same two fixtures, asked for in two different orders. The order record is kept in a made-up list that the page reads when it opens. */
export const orderOfSpec = `import { test as base, expect, type Page } from '@playwright/test';

const orders: string[] = []; // stands in for the shop's database

const test = base.extend<{ order: string; ordersPage: Page }>({
  order: async ({}, use) => {
    orders.push('Meena');
    await use('Meena');
    orders.length = 0;
  },
  ordersPage: async ({ page }, use) => {
    await page.setContent(\`<ul>\${orders.map((o) => \`<li>\${o}</li>\`).join('')}</ul>\`);
    await use(page);
  },
});

test('A: asks for ordersPage, then order', async ({ ordersPage, order }) => {
  await expect(ordersPage.getByRole('listitem')).toHaveText(order, { timeout: 1000 });
});

test('B: asks for order, then ordersPage', async ({ order, ordersPage }) => {
  await expect(ordersPage.getByRole('listitem')).toHaveText(order, { timeout: 1000 });
});`;

/** Real task: a fixture that hands over a ready login page, a data fixture, and an orders page fixture that depends on the data. */
export const fixturesFile = `import { test as base } from '@playwright/test';
import { LoginPage, OrdersPage } from './pages';

type Order = { id: number; customer: string; total: number };

export const test = base.extend<{ loginPage: LoginPage; ordersPage: OrdersPage; order: Order }>({
  loginPage: async ({ page }, use) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await use(loginPage);
  },

  order: async ({ request }, use) => {
    const response = await request.post('/api/orders', { data: { customer: 'Meena', total: 500 } });
    const order: Order = await response.json();
    await use(order);
    await request.delete(\`/api/orders/\${order.id}\`);
  },

  ordersPage: async ({ page, order }, use) => {
    const ordersPage = new OrdersPage(page);
    await ordersPage.goto();
    await use(ordersPage);
  },
});

export { expect } from '@playwright/test';`;

/** Real task: three tests that ask for what they need. The last one checks that nothing was left behind. */
export const fixturesSpec = `import { test, expect } from './fixtures';

test('the new order is in the open grid', async ({ ordersPage, order }) => {
  await expect(ordersPage.openOrders.rowFor(order.customer)).toBeVisible();
});

test('signs in from a ready login page', async ({ loginPage }) => {
  const dashboard = await loginPage.signIn('qa@example.com', 'secret123');
  await expect(dashboard.heading).toBeVisible();
});

test('no order is left behind', async ({ request }) => {
  const response = await request.get('/api/orders');
  const orders: { customer: string }[] = await response.json();
  expect(orders.map((o) => o.customer)).not.toContain('Meena');
});`;

/** The same spec, with the test asking for order first. Used to show that both orders of asking work. */
export const fixturesSpecSwapped = fixturesSpec.replace(
  '{ ordersPage, order }',
  '{ order, ordersPage }',
);
