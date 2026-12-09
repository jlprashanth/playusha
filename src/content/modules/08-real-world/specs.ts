/**
 * The test files used in Module 8: the ones she runs in her real tasks, and
 * the ones whose captured output appears inside lessons. They live here as
 * plain strings so the lessons and the capture read the same text.
 * Each one is a complete spec: it runs as it stands.
 *
 * Every one of these was run with Playwright 1.65.2; see real-output.ts for
 * what they printed. Every page is built with `page.setContent`. The pages
 * inside iframes are answered by `page.route`, on made-up `.test` addresses,
 * so no website is needed and nothing depends on the network.
 */

/* ---------- Lesson 1: iframes and frameLocator ---------- */

/** Predict: a page with two iframes. A looks for the label on the page, B and D use frameLocator, C uses it with no title. */
export const checkoutSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const checkoutFrames: Record<string, string> = {
  'https://pay.test/card': \`
    <label>Card number <input></label>
    <button onclick="document.querySelector('p').textContent = 'Card accepted'">Pay now</button>
    <p></p>\`,
  'https://chat.test/widget': \`<label>Message <input></label><button>Send</button>\`,
};

test.beforeEach(async ({ page }) => {
  await page.route('https://*.test/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: checkoutFrames[route.request().url()] }),
  );
  await page.setContent(\`
    <h1>Checkout</h1>
    <iframe title="Payment" src="https://pay.test/card"></iframe>
    <iframe title="Support chat" src="https://chat.test/widget"></iframe>
    <button onclick="document.querySelector('[role=status]').textContent = 'Order placed'">Place order</button>
    <p role="status"></p>\`);
});

test('A: the page looks for the label', async ({ page }) => {
  await page.getByLabel('Card number').fill('4242 4242 4242 4242');
});

test('B: frameLocator, by the frame title', async ({ page }) => {
  const pay = page.frameLocator('iframe[title="Payment"]');
  await pay.getByLabel('Card number').fill('4242 4242 4242 4242');
  await pay.getByRole('button', { name: 'Pay now' }).click();
  await expect(pay.getByText('Card accepted')).toBeVisible();
});

test('C: frameLocator, with no title', async ({ page }) => {
  await page.frameLocator('iframe').getByLabel('Card number').fill('4242 4242 4242 4242');
});

test('D: fill in the frame, then press a button on the page', async ({ page }) => {
  await page.frameLocator('iframe[title="Payment"]').getByLabel('Card number').fill('4242 4242 4242 4242');
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('status')).toHaveText('Order placed');
});`;

/** Do: a button two iframes deep, reached with a single frameLocator. */
export const cardSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const cardFrames: Record<string, string> = {
  'https://pay.test/card': \`<h2>Card payment</h2><iframe title="Bank check" src="https://bank.test/check"></iframe>\`,
  'https://bank.test/check': \`
    <p>Your bank wants to check this payment.</p>
    <button onclick="document.querySelector('[role=status]').textContent = 'Approved'">Approve</button>
    <p role="status"></p>\`,
};

test('approve the bank check', async ({ page }) => {
  await page.route('https://*.test/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: cardFrames[route.request().url()] }),
  );
  await page.setContent(\`<iframe title="Card payment" src="https://pay.test/card"></iframe>\`);
  const bank = page.frameLocator('iframe[title="Card payment"]');
  await bank.getByRole('button', { name: 'Approve' }).click();
  await expect(bank.getByRole('status')).toHaveText('Approved');
});`;

/** Real task: the newsletter box lives in an iframe, and there are two iframes on the page. */
export const signupSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const signupFrames: Record<string, string> = {
  'https://news.test/form': \`
    <label>Email address <input></label>
    <button onclick="document.querySelector('p').textContent = 'Subscribed'">Subscribe</button>
    <p role="status"></p>\`,
  'https://feedback.test/form': \`<label>Email address <input></label><button>Send feedback</button>\`,
};

test.beforeEach(async ({ page }) => {
  await page.route('https://*.test/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: signupFrames[route.request().url()] }),
  );
  await page.setContent(\`
    <h1>Our blog</h1>
    <iframe title="Newsletter" src="https://news.test/form"></iframe>
    <iframe title="Feedback" src="https://feedback.test/form"></iframe>\`);
});

test('subscribe to the newsletter', async ({ page }) => {
  await page.getByLabel('Email address').fill('priya@example.com');
  await page.getByRole('button', { name: 'Subscribe' }).click();
});

test('the address goes in a frame', async ({ page }) => {
  await page.frameLocator('iframe').getByLabel('Email address').fill('priya@example.com');
});`;

/* ---------- Lesson 2: new tabs and the listen, act, await order ---------- */

/** Predict: the same popup, four ways to start listening for it. */
export const refundsSpec = `import { test, expect } from '@playwright/test';

const helpPage = \`<a href="#" onclick="const tab = window.open(''); tab.document.write('<h1>Refund policy</h1>'); return false">Refund policy</a>\`;

test('A: listen, click, await', async ({ page }) => {
  await page.setContent(helpPage);
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Refund policy' }).click();
  const popup = await popupPromise;
  await expect(popup.getByRole('heading', { name: 'Refund policy' })).toBeVisible();
});

test('B: await, then click', async ({ page }) => {
  await page.setContent(helpPage);
  const popup = await page.waitForEvent('popup', { timeout: 3000 });
  await page.getByRole('link', { name: 'Refund policy' }).click();
});

test('C: click, then listen', async ({ page }) => {
  await page.setContent(helpPage);
  await page.getByRole('link', { name: 'Refund policy' }).click();
  const popup = await page.waitForEvent('popup', { timeout: 3000 });
});

test('D: both at once, click first', async ({ page }) => {
  await page.setContent(helpPage);
  const [, popup] = await Promise.all([
    page.getByRole('link', { name: 'Refund policy' }).click(),
    page.waitForEvent('popup'),
  ]);
  await expect(popup.getByRole('heading', { name: 'Refund policy' })).toBeVisible();
});`;

/** Do: the listening is right, and the check is on the wrong page. */
export const policySpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const termsPage = \`<a href="#" onclick="const tab = window.open(''); tab.document.write('<h1>Terms of service</h1>'); return false">Terms of service</a>\`;

test('the terms open in a new tab', async ({ page }) => {
  await page.setContent(termsPage);
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Terms of service' }).click();
  const popup = await popupPromise;
  await expect(page.getByRole('heading', { name: 'Terms of service' })).toBeVisible();
});`;

/** Real task: read a policy tab, close it and carry on; then wait for the tab before the click. */
export const tabsSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const orderPage = \`
  <a href="#" onclick="const tab = window.open(''); tab.document.write('<h1>Delivery times</h1>'); return false">Delivery times</a>
  <button onclick="document.querySelector('[role=status]').textContent = 'Continuing'">Continue</button>
  <p role="status"></p>\`;

test('read the delivery times, then carry on', async ({ page }) => {
  await page.setContent(orderPage);
  const popupPromise = page.waitForEvent('popup');
  await page.getByRole('link', { name: 'Delivery times' }).click();
  const popup = await popupPromise;
  await expect(popup.getByRole('heading', { name: 'Delivery times' })).toBeVisible();
  await popup.close();
  await page.getByRole('button', { name: 'Continue' }).click();
  await expect(page.getByRole('status')).toHaveText('Continuing');
});

test('await before the click', async ({ page }) => {
  await page.setContent(orderPage);
  const popup = await page.waitForEvent('popup', { timeout: 3000 });
  await page.getByRole('link', { name: 'Delivery times' }).click();
  await expect(popup.getByRole('heading', { name: 'Delivery times' })).toBeVisible();
});`;

/* ---------- Lesson 3: native dialogs ---------- */

/** Predict: a confirm() that is auto-dismissed, answered in time, answered too late, and awaited like a popup. */
export const deleteSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const notePage = \`
  <button onclick="document.querySelector('[role=status]').textContent = confirm('Delete this note?') ? 'Deleted' : 'Kept'">Delete note</button>
  <p role="status"></p>\`;

test('A: no listener', async ({ page }) => {
  await page.setContent(notePage);
  await page.getByRole('button', { name: 'Delete note' }).click();
  await expect(page.getByRole('status')).toHaveText('Deleted');
});

test('B: listener, then click', async ({ page }) => {
  await page.setContent(notePage);
  page.once('dialog', (dialog) => dialog.accept());
  await page.getByRole('button', { name: 'Delete note' }).click();
  await expect(page.getByRole('status')).toHaveText('Deleted');
});

test('C: click, then listener', async ({ page }) => {
  await page.setContent(notePage);
  await page.getByRole('button', { name: 'Delete note' }).click();
  page.once('dialog', (dialog) => dialog.accept());
  await expect(page.getByRole('status')).toHaveText('Deleted');
});

test('D: listen for the event, click, then await', async ({ page }) => {
  await page.setContent(notePage);
  const dialogPromise = page.waitForEvent('dialog');
  await page.getByRole('button', { name: 'Delete note' }).click();
  const dialog = await dialogPromise;
  await dialog.accept();
  await expect(page.getByRole('status')).toHaveText('Deleted');
});`;

/** Do: a handler that reads the message but never answers the dialog. */
export const saveSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

test('saving shows a message', async ({ page }) => {
  await page.setContent(\`<button onclick="alert('Saved')">Save</button>\`);
  page.once('dialog', (dialog) => {
    expect(dialog.message()).toBe('Saved');
  });
  await page.getByRole('button', { name: 'Save' }).click();
});`;

/** Real task: an alert nobody reads, and a prompt nobody answers. */
export const dialogsSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const settingsPage = \`
  <button onclick="alert('Could not save')">Save</button>
  <button onclick="document.querySelector('h2').textContent = prompt('Rename list', 'Untitled') ?? 'Untitled'">Rename</button>
  <h2>Untitled</h2>\`;

test('save', async ({ page }) => {
  await page.setContent(settingsPage);
  await page.getByRole('button', { name: 'Save' }).click();
});

test('rename the list', async ({ page }) => {
  await page.setContent(settingsPage);
  await page.getByRole('button', { name: 'Rename' }).click();
  await expect(page.getByRole('heading')).toHaveText('Q3 plan');
});`;

/* ---------- Lesson 4: downloads ---------- */

/** Predict: an export button whose file has no orders, and a test that checks only the name. */
export const reportSpec = `import { test, expect } from '@playwright/test';

const exportPage = (csv: string) => \`
  <button>Export CSV</button>
  <script>
    document.querySelector('button').onclick = () => {
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([\${JSON.stringify(csv)}], { type: 'text/csv' }));
      link.download = 'orders.csv';
      link.click();
    };
  </script>\`;

test('the export downloads orders.csv', async ({ page }) => {
  await page.setContent(exportPage('name,total\\n'));
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('orders.csv');
});`;

/** Do: the same kind of test on a page whose export drops one order. */
export const exportSpec = `import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

// The page lists two orders, but its export button drops every order under 3500.
const ordersPage = \`
  <table>
    <tr><td>Priya</td><td>4200</td></tr>
    <tr><td>Ravi</td><td>3100</td></tr>
  </table>
  <button>Export CSV</button>
  <script>
    const orders = [['Priya', 4200], ['Ravi', 3100]];
    document.querySelector('button').onclick = () => {
      const rows = orders.filter(([, total]) => total > 3500).map((row) => row.join(','));
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob(['name,total\\\\n' + rows.join('\\\\n') + '\\\\n'], { type: 'text/csv' }));
      link.download = 'orders.csv';
      link.click();
    };
  </script>\`;

test('the export has every order', async ({ page }) => {
  await page.setContent(ordersPage);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('orders.csv');
});`;

/** Real task: the name passes, the rows do not. */
export const downloadsSpec = `import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

const exportPage = (rows: string[]) => \`
  <button>Export CSV</button>
  <script>
    document.querySelector('button').onclick = () => {
      const csv = \${JSON.stringify(['name,total', ...rows].join('\\n') + '\\n')};
      const link = document.createElement('a');
      link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
      link.download = 'orders.csv';
      link.click();
    };
  </script>\`;

test('the name is orders.csv', async ({ page }) => {
  await page.setContent(exportPage(['Priya,4200']));
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('orders.csv');
});

test('the rows are Priya and Ravi', async ({ page }) => {
  await page.setContent(exportPage(['Priya,4200']));
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  const lines = readFileSync(await download.path(), 'utf8').trim().split('\\n');
  expect(lines).toEqual(['name,total', 'Priya,4200', 'Ravi,3100']);
});`;

/* ---------- Lesson 5: addLocatorHandler ---------- */

/** Predict: a cookie banner that arrives after the page loads, handled three ways. */
export const bannerSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

// The banner arrives after 600 ms. Sign in switches on after 1200 ms, like an app that is still starting.
const loginPage = \`
  <style>
    .cookies { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); display: grid; place-items: center; }
    .cookies > div { background: white; padding: 24px; }
  </style>
  <h1>Welcome back</h1>
  <button disabled>Sign in</button>
  <p role="status"></p>
  <script>
    const signIn = document.querySelector('button');
    signIn.onclick = () => { document.querySelector('[role=status]').textContent = 'Signed in'; };
    setTimeout(() => {
      const banner = document.createElement('div');
      banner.className = 'cookies';
      banner.innerHTML = '<div role="dialog" aria-label="Cookies"><p>We use cookies.</p><button id="accept">Accept all</button></div>';
      banner.querySelector('#accept').onclick = () => banner.remove();
      document.body.append(banner);
    }, 600);
    setTimeout(() => { signIn.disabled = false; }, 1200);
  </script>\`;

test('A: no handler', async ({ page }) => {
  await page.setContent(loginPage);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('status')).toHaveText('Signed in');
});

test('B: look for the banner first', async ({ page }) => {
  await page.setContent(loginPage);
  const banner = page.getByRole('dialog', { name: 'Cookies' });
  if (await banner.isVisible()) {
    await banner.getByRole('button', { name: 'Accept all' }).click();
  }
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('status')).toHaveText('Signed in');
});

test('C: a handler', async ({ page }) => {
  await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async () => {
    await page.getByRole('button', { name: 'Accept all' }).click();
  });
  await page.setContent(loginPage);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('status')).toHaveText('Signed in');
});`;

/** Do: a handler that clicks a button which does not close the banner. */
export const consentSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

// "Manage choices" opens a second panel inside the same banner, which ends with "Save and close".
const loginPage = \`
  <style>
    .cookies { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); display: grid; place-items: center; }
    .cookies > div { background: white; padding: 24px; }
  </style>
  <h1>Welcome back</h1>
  <button disabled>Sign in</button>
  <p role="status"></p>
  <script>
    const signIn = document.querySelector('button');
    signIn.onclick = () => { document.querySelector('[role=status]').textContent = 'Signed in'; };
    setTimeout(() => {
      const banner = document.createElement('div');
      banner.className = 'cookies';
      banner.innerHTML = '<div role="dialog" aria-label="Cookies"><p>We use cookies.</p><button id="manage">Manage choices</button></div>';
      banner.querySelector('#manage').onclick = () => {
        banner.querySelector('div').innerHTML = '<p>Pick what you allow.</p><button id="save">Save and close</button>';
        banner.querySelector('#save').onclick = () => banner.remove();
      };
      document.body.append(banner);
    }, 600);
    setTimeout(() => { signIn.disabled = false; }, 1200);
  </script>\`;

test('sign in', async ({ page }) => {
  await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async () => {
    await page.getByRole('button', { name: 'Manage choices' }).click();
  });
  await page.setContent(loginPage);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('status')).toHaveText('Signed in');
});`;

/** Real task: one handler in beforeEach, and what it does not react to. */
export const bannerTaskSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const loginPage = \`
  <style>
    .cookies { position: fixed; inset: 0; background: rgba(0, 0, 0, 0.5); display: grid; place-items: center; }
    .cookies > div { background: white; padding: 24px; }
  </style>
  <h1>Welcome back</h1>
  <button disabled>Sign in</button>
  <p role="status"></p>
  <script>
    const signIn = document.querySelector('button');
    signIn.onclick = () => { document.querySelector('[role=status]').textContent = 'Signed in'; };
    setTimeout(() => {
      const banner = document.createElement('div');
      banner.className = 'cookies';
      banner.innerHTML = '<div role="dialog" aria-label="Cookies"><p>We use cookies.</p><button id="accept">Accept all</button></div>';
      banner.querySelector('#accept').onclick = () => banner.remove();
      document.body.append(banner);
    }, 600);
    setTimeout(() => { signIn.disabled = false; }, 1200);
  </script>\`;

test.beforeEach(async ({ page }) => {
  await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async () => {
    await page.getByRole('button', { name: 'Accept all' }).click();
  });
  await page.setContent(loginPage);
});

test('sign in', async ({ page }) => {
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('status')).toHaveText('Signed in');
});

test('the heading', async ({ page }) => {
  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
});

test('the banner is gone after a second', async ({ page }) => {
  await page.waitForTimeout(1000);
  expect(await page.getByRole('dialog', { name: 'Cookies' }).isVisible()).toBe(false);
});`;
