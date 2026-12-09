/**
 * The test files used in Module 6: the ones she runs in her real tasks, and
 * the ones whose captured output appears inside lessons. They live here as
 * plain strings so the lessons and the capture read the same text.
 *
 * Every one of these was run with Playwright 1.65.2; see real-output.ts for
 * what they printed. Every page is built with `page.setContent`, so no
 * website is needed and nothing depends on the network, except the TodoMVC
 * spec in lesson 3, which uses the same demo as Modules 1 to 5.
 */

/* ---------- Lesson 1: click and its variants ---------- */

/** Predict: a file name that reacts differently to a click and a double-click. */
export const filesSpec = `import { test, expect } from '@playwright/test';

const filesPage = \`
  <p><span class="name">report.pdf</span></p>
  <input aria-label="New name" value="report.pdf" hidden>
  <p data-testid="status">Nothing selected</p>
  <script>
    const name = document.querySelector('.name');
    const rename = document.querySelector('input');
    const status = document.querySelector('[data-testid=status]');
    name.onclick = () => { status.textContent = 'Selected: report.pdf'; };
    name.ondblclick = () => { rename.hidden = false; };
  </script>\`;

test('A: click, then the status', async ({ page }) => {
  await page.setContent(filesPage);
  await page.getByText('report.pdf').click();
  await expect(page.getByTestId('status')).toHaveText('Selected: report.pdf');
});

test('B: click, then the rename box', async ({ page }) => {
  await page.setContent(filesPage);
  await page.getByText('report.pdf').click();
  await expect(page.getByLabel('New name')).toBeVisible();
});

test('C: dblclick, then the rename box', async ({ page }) => {
  await page.setContent(filesPage);
  await page.getByText('report.pdf').dblclick();
  await expect(page.getByLabel('New name')).toBeVisible();
});

test('D: dblclick, then the status', async ({ page }) => {
  await page.setContent(filesPage);
  await page.getByText('report.pdf').dblclick();
  await expect(page.getByTestId('status')).toHaveText('Selected: report.pdf');
});`;

/** Do: a note menu that opens on the secondary mouse button, and a test that presses the primary one. */
export const notesSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const notesPage = \`
  <ul>
    <li class="note">Groceries</li>
    <li class="note">Rent</li>
  </ul>
  <ul role="menu" hidden><li role="menuitem">Delete</li></ul>
  <p role="status"></p>
  <script>
    const menu = document.querySelector('[role=menu]');
    let current;
    document.querySelectorAll('.note').forEach((note) => {
      note.oncontextmenu = (event) => { event.preventDefault(); current = note; menu.hidden = false; };
    });
    document.querySelector('[role=menuitem]').onclick = () => {
      document.querySelector('[role=status]').textContent = 'Deleted ' + current.textContent;
      current.remove();
      menu.hidden = true;
    };
  </script>\`;

test('delete a note', async ({ page }) => {
  await page.setContent(notesPage);
  await page.getByText('Groceries').click();
  await page.getByRole('menuitem', { name: 'Delete' }).click();
  await expect(page.getByRole('status')).toHaveText('Deleted Groceries');
});`;

/** Real task: the same file page with a right-click menu and a Shift-click, run three ways. */
export const clickVariantsSpec = `import { test, expect } from '@playwright/test';

const rowsPage = \`
  <ul>
    <li class="row">alpha.txt</li>
    <li class="row">beta.txt</li>
    <li class="row">gamma.txt</li>
  </ul>
  <p role="status">Nothing yet</p>
  <script>
    const status = document.querySelector('[role=status]');
    document.querySelectorAll('.row').forEach((row) => {
      row.onclick = (event) => {
        status.textContent = (event.shiftKey ? 'Shift-click: ' : 'Click: ') + row.textContent;
      };
      row.ondblclick = () => { status.textContent = 'Opened: ' + row.textContent; };
      row.oncontextmenu = (event) => { event.preventDefault(); status.textContent = 'Menu: ' + row.textContent; };
    });
  </script>\`;

test('click', async ({ page }) => {
  await page.setContent(rowsPage);
  await page.getByText('beta.txt').click();
  await expect(page.getByRole('status')).toHaveText('Menu: beta.txt');
});

test('dblclick', async ({ page }) => {
  await page.setContent(rowsPage);
  await page.getByText('beta.txt').dblclick();
  await expect(page.getByRole('status')).toHaveText('Opened: beta.txt');
});

test('Shift-click', async ({ page }) => {
  await page.setContent(rowsPage);
  await page.getByText('gamma.txt').click({ modifiers: ['Shift'] });
  await expect(page.getByRole('status')).toHaveText('Shift-click: gamma.txt');
});`;

/* ---------- Lesson 2: fill and pressSequentially ---------- */

/** Predict: a search box whose suggestions are built on keyup, and a counter built on input. */
export const typingSpec = `import { test, expect } from '@playwright/test';

const searchPage = \`
  <label>Search <input></label>
  <ul aria-label="Suggestions"></ul>
  <p data-testid="count">Typed: 0</p>
  <script>
    const input = document.querySelector('input');
    const list = document.querySelector('ul');
    input.addEventListener('input', () => {
      document.querySelector('[data-testid=count]').textContent = 'Typed: ' + input.value.length;
    });
    input.addEventListener('keyup', () => {
      list.innerHTML = input.value ? '<li>' + input.value + ' notebook</li>' : '';
    });
  </script>\`;

test('A: fill, then the counter', async ({ page }) => {
  await page.setContent(searchPage);
  await page.getByLabel('Search').fill('ink');
  await expect(page.getByTestId('count')).toHaveText('Typed: 3');
});

test('B: fill, then the suggestions', async ({ page }) => {
  await page.setContent(searchPage);
  await page.getByLabel('Search').fill('ink');
  await expect(page.getByRole('listitem')).toHaveText('ink notebook');
});

test('C: pressSequentially, then the suggestions', async ({ page }) => {
  await page.setContent(searchPage);
  await page.getByLabel('Search').pressSequentially('ink');
  await expect(page.getByRole('listitem')).toHaveText('ink notebook');
});

test('D: fill, one key, then the suggestions', async ({ page }) => {
  await page.setContent(searchPage);
  await page.getByLabel('Search').fill('ink');
  await page.getByLabel('Search').press('End');
  await expect(page.getByRole('listitem')).toHaveText('ink notebook');
});`;

/** Do: a phone field that formats itself on keyup, and a test that fills it. */
export const phoneSpec = `import { test, expect } from '@playwright/test';

const phonePage = \`
  <label>Phone <input></label>
  <script>
    const input = document.querySelector('input');
    input.addEventListener('keyup', () => {
      const d = input.value.replace(/\\\\D/g, '').slice(0, 10);
      let out = d;
      if (d.length > 0) out = '(' + d.slice(0, 3);
      if (d.length > 3) out = '(' + d.slice(0, 3) + ') ' + d.slice(3, 6);
      if (d.length > 6) out += '-' + d.slice(6);
      input.value = out;
    });
  </script>\`;

test('the phone number is formatted', async ({ page }) => {
  await page.setContent(phonePage);
  await page.getByLabel('Phone').fill('9876543210');
  await expect(page.getByLabel('Phone')).toHaveValue('(987) 654-3210');
});`;

/** Real task: the search page from the Predict step, with a delay so the keys are visible in the trace. */
export const keysTaskSpec = `import { test, expect } from '@playwright/test';

const searchPage = \`
  <label>Search <input></label>
  <ul aria-label="Suggestions"></ul>
  <p data-testid="keys">Keys: 0</p>
  <script>
    const input = document.querySelector('input');
    let keys = 0;
    input.addEventListener('keydown', () => {
      keys += 1;
      document.querySelector('[data-testid=keys]').textContent = 'Keys: ' + keys;
    });
    input.addEventListener('keyup', () => {
      document.querySelector('ul').innerHTML = input.value ? '<li>' + input.value + ' notebook</li>' : '';
    });
  </script>\`;

test('fill', async ({ page }) => {
  await page.setContent(searchPage);
  await page.getByLabel('Search').fill('ink');
  await expect(page.getByTestId('keys')).toHaveText('Keys: 3');
});

test('pressSequentially', async ({ page }) => {
  await page.setContent(searchPage);
  await page.getByLabel('Search').pressSequentially('ink');
  await expect(page.getByTestId('keys')).toHaveText('Keys: 3');
  await expect(page.getByRole('listitem')).toHaveText('ink notebook');
});`;

/* ---------- Lesson 3: check and uncheck ---------- */

/** Predict: a box that starts checked, and a custom box that ignores every click. */
export const checkSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const settingsPage = \`
  <label><input type="checkbox" checked> Remember me</label>
  <div role="checkbox" aria-checked="false" aria-label="Accept terms" tabindex="0"
       style="width: 20px; height: 20px; border: 1px solid"></div>\`;

test('A: click a box that is already checked', async ({ page }) => {
  await page.setContent(settingsPage);
  await page.getByLabel('Remember me').click();
  await expect(page.getByLabel('Remember me')).toBeChecked();
});

test('B: check a box that is already checked', async ({ page }) => {
  await page.setContent(settingsPage);
  await page.getByLabel('Remember me').check();
  await expect(page.getByLabel('Remember me')).toBeChecked();
});

test('C: check it twice', async ({ page }) => {
  await page.setContent(settingsPage);
  await page.getByLabel('Remember me').check();
  await page.getByLabel('Remember me').check();
  await expect(page.getByLabel('Remember me')).toBeChecked();
});

test('D: check a custom box that ignores the click', async ({ page }) => {
  await page.setContent(settingsPage);
  await page.getByRole('checkbox', { name: 'Accept terms' }).check();
});`;

/** Do: two preferences, one saved as on from last time, and a test that clicks both. */
export const prefsSpec = `import { test, expect } from '@playwright/test';

const prefsPage = \`
  <label><input type="checkbox"> Email me</label>
  <label><input type="checkbox" checked> Text me</label>\`;

test('turn both notifications on', async ({ page }) => {
  await page.setContent(prefsPage);
  await page.getByLabel('Email me').click();
  await page.getByLabel('Text me').click();
  await expect(page.getByLabel('Email me')).toBeChecked();
  await expect(page.getByLabel('Text me')).toBeChecked();
});`;

/** Real task: TodoMVC, a todo ticked by a click, then by check(). */
export const toggleSpec = `import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  await page.getByPlaceholder('What needs to be done?').fill('buy milk');
  await page.getByPlaceholder('What needs to be done?').press('Enter');
});

test('click twice', async ({ page }) => {
  const box = page.getByRole('checkbox', { name: 'Toggle Todo' });
  await box.click();
  await box.click();
  await expect(box).toBeChecked();
});

test('check twice', async ({ page }) => {
  const box = page.getByRole('checkbox', { name: 'Toggle Todo' });
  await box.check();
  await box.check();
  await expect(box).toBeChecked();
});

test('setChecked from a variable', async ({ page }) => {
  const box = page.getByRole('checkbox', { name: 'Toggle Todo' });
  const wantDone = true;
  await box.setChecked(wantDone);
  await expect(box).toBeChecked();
});`;

/* ---------- Lesson 4: native select ---------- */

/** Predict: five ways to pick Express from a real select. */
export const selectSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const shippingPage = \`
  <label>Shipping
    <select>
      <option value="">Choose…</option>
      <option value="std">Standard (5-7 days)</option>
      <option value="exp">Express (2 days)</option>
    </select>
  </label>
  <p data-testid="chosen"></p>
  <script>
    const select = document.querySelector('select');
    select.onchange = () => {
      document.querySelector('[data-testid=chosen]').textContent = select.options[select.selectedIndex].text;
    };
  </script>\`;

test('A: by value', async ({ page }) => {
  await page.setContent(shippingPage);
  await page.getByLabel('Shipping').selectOption('exp');
  await expect(page.getByTestId('chosen')).toHaveText('Express (2 days)');
});

test('B: by the whole label', async ({ page }) => {
  await page.setContent(shippingPage);
  await page.getByLabel('Shipping').selectOption('Express (2 days)');
  await expect(page.getByTestId('chosen')).toHaveText('Express (2 days)');
});

test('C: by the first word of the label', async ({ page }) => {
  await page.setContent(shippingPage);
  await page.getByLabel('Shipping').selectOption('Express');
  await expect(page.getByTestId('chosen')).toHaveText('Express (2 days)');
});

test('D: by position', async ({ page }) => {
  await page.setContent(shippingPage);
  await page.getByLabel('Shipping').selectOption({ index: 2 });
  await expect(page.getByTestId('chosen')).toHaveText('Express (2 days)');
});

test('E: with capital letters changed', async ({ page }) => {
  await page.setContent(shippingPage);
  await page.getByLabel('Shipping').selectOption({ label: 'express (2 days)' });
  await expect(page.getByTestId('chosen')).toHaveText('Express (2 days)');
});`;

/** Do: a plan select whose values are not the words on screen. */
export const planSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const planPage = \`
  <label>Plan
    <select>
      <option value="free">Free</option>
      <option value="pro-m">Pro (monthly)</option>
      <option value="pro-y">Pro (annual)</option>
    </select>
  </label>
  <p data-testid="price"></p>
  <script>
    const select = document.querySelector('select');
    const prices = { free: '$0', 'pro-m': '$12 a month', 'pro-y': '$120 a year' };
    select.onchange = () => {
      document.querySelector('[data-testid=price]').textContent = prices[select.value];
    };
  </script>\`;

test('choose the annual plan', async ({ page }) => {
  await page.setContent(planPage);
  await page.getByLabel('Plan').selectOption('Pro');
  await expect(page.getByTestId('price')).toHaveText('$120 a year');
});`;

/** Real task: one real select, run by value, by label, by two at once on a multiple select, and on a div. */
export const selectTaskSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const formPage = \`
  <label>Colour
    <select>
      <option value="r">Red</option>
      <option value="g">Green</option>
      <option value="b">Blue</option>
    </select>
  </label>
  <label>Sizes
    <select multiple>
      <option value="s">Small</option>
      <option value="m">Medium</option>
      <option value="l">Large</option>
    </select>
  </label>
  <div role="combobox" aria-label="Fit">Regular</div>\`;

test('one choice, by value and by label', async ({ page }) => {
  await page.setContent(formPage);
  await page.getByLabel('Colour').selectOption('g');
  await expect(page.getByLabel('Colour')).toHaveValue('g');
  await page.getByLabel('Colour').selectOption({ label: 'Blue' });
  await expect(page.getByLabel('Colour')).toHaveValue('b');
});

test('two choices at once', async ({ page }) => {
  await page.setContent(formPage);
  await page.getByLabel('Sizes').selectOption(['s', 'l']);
  await expect(page.getByLabel('Sizes')).toHaveValues(['s', 'l']);
});

test('a div that looks like a select', async ({ page }) => {
  await page.setContent(formPage);
  await page.getByRole('combobox', { name: 'Fit' }).selectOption('Slim');
});`;

/* ---------- Lesson 5: custom dropdowns ---------- */

/** The page every lesson-5 test runs on: a design-system dropdown, and a table with the same words. */
const ordersPage = `const ordersPage = \`
  <h1>Orders</h1>
  <div>
    <button aria-haspopup="listbox" aria-expanded="false">Status: All</button>
    <ul role="listbox" aria-label="Status" hidden>
      <li role="option">All</li>
      <li role="option">Pending</li>
      <li role="option">Shipped</li>
      <li role="option">Delivered</li>
    </ul>
  </div>
  <table>
    <thead><tr><th>Order</th><th>Status</th></tr></thead>
    <tbody>
      <tr><td>#1001</td><td>Pending</td></tr>
      <tr><td>#1002</td><td>Shipped</td></tr>
      <tr><td>#1003</td><td>Shipped</td></tr>
      <tr><td>#1004</td><td>Delivered</td></tr>
    </tbody>
  </table>
  <script>
    const trigger = document.querySelector('button');
    const list = document.querySelector('[role=listbox]');
    trigger.onclick = () => {
      list.hidden = !list.hidden;
      trigger.setAttribute('aria-expanded', String(!list.hidden));
    };
    list.querySelectorAll('[role=option]').forEach((option) => {
      option.onclick = () => {
        trigger.textContent = 'Status: ' + option.textContent;
        list.hidden = true;
        document.querySelectorAll('tbody tr').forEach((row) => {
          row.hidden = option.textContent !== 'All' && row.cells[1].textContent !== option.textContent;
        });
      };
    });
  </script>\`;`;

/** Predict and Do: selectOption on a dropdown that is a button and a list. */
export const dropdownSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

${ordersPage}

test('filter by status', async ({ page }) => {
  await page.setContent(ordersPage);
  await page.getByRole('button', { name: 'Status' }).selectOption('Shipped');
  await expect(page.getByRole('row')).toHaveCount(3);
});`;

/** Real task: selectOption, then a second click that is not scoped, then the two clicks that work. */
export const dropdownTaskSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

${ordersPage}

test('A: selectOption on a custom dropdown', async ({ page }) => {
  await page.setContent(ordersPage);
  await page.getByRole('button', { name: 'Status' }).selectOption('Shipped');
  await expect(page.getByRole('row')).toHaveCount(3);
});

test('B: the second click looks for plain text', async ({ page }) => {
  await page.setContent(ordersPage);
  await page.getByRole('button', { name: 'Status' }).click();
  await page.getByText('Shipped').click();
  await expect(page.getByRole('row')).toHaveCount(3);
});

test('C: open it, then click the option', async ({ page }) => {
  await page.setContent(ordersPage);
  await page.getByRole('button', { name: 'Status' }).click();
  await page.getByRole('option', { name: 'Shipped' }).click();
  await expect(page.getByRole('row')).toHaveCount(3);
});`;

/* ---------- Lesson 6: keyboard ---------- */

/** Predict: a list you drive with the arrow keys, and four ways to press them. */
export const keysSpec = `import { test, expect } from '@playwright/test';

const fruitPage = \`
  <label>Fruit <input autocomplete="off"></label>
  <ul role="listbox" aria-label="Fruit list">
    <li role="option">Apple</li>
    <li role="option">Banana</li>
    <li role="option">Cherry</li>
  </ul>
  <p role="status">Picked: none</p>
  <script>
    const input = document.querySelector('input');
    const items = document.querySelectorAll('[role=option]');
    let at = -1;
    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowDown') at = Math.min(at + 1, items.length - 1);
      if (event.key === 'Enter' && at >= 0) {
        document.querySelector('[role=status]').textContent = 'Picked: ' + items[at].textContent;
      }
    });
  </script>\`;

test('A: press on the field', async ({ page }) => {
  await page.setContent(fruitPage);
  const field = page.getByLabel('Fruit', { exact: true });
  await field.press('ArrowDown');
  await field.press('ArrowDown');
  await field.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Picked: Banana');
});

test('B: page.keyboard, with nothing focused', async ({ page }) => {
  await page.setContent(fruitPage);
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Picked: Banana');
});

test('C: page.keyboard, after focus()', async ({ page }) => {
  await page.setContent(fruitPage);
  await page.getByLabel('Fruit', { exact: true }).focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status')).toHaveText('Picked: Banana');
});

test('D: a key name in lower case', async ({ page }) => {
  await page.setContent(fruitPage);
  const field = page.getByLabel('Fruit', { exact: true });
  await field.press('ArrowDown');
  await field.press('enter');
  await expect(page.getByRole('status')).toHaveText('Picked: Apple');
});`;

/** Do: a quantity field that steps with the arrow keys, and a test that never focused it. */
export const quantitySpec = `import { test, expect } from '@playwright/test';

const quantityPage = \`
  <label>Quantity <input value="1"></label>
  <script>
    const input = document.querySelector('input');
    input.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowUp') input.value = String(Number(input.value) + 1);
      if (event.key === 'ArrowDown') input.value = String(Math.max(0, Number(input.value) - 1));
    });
  </script>\`;

test('raise the quantity to 3', async ({ page }) => {
  await page.setContent(quantityPage);
  await page.keyboard.press('ArrowUp');
  await page.keyboard.press('ArrowUp');
  await expect(page.getByLabel('Quantity')).toHaveValue('3');
});`;

/** Real task: a shortcut that works with Control on Windows and Linux and Meta on macOS, and one that does not exist. */
export const shortcutSpec = `import { test, expect } from '@playwright/test';

const shortcutPage = \`
  <label>Note <input value="remember the milk"></label>
  <p role="status">Nothing yet</p>
  <script>
    const input = document.querySelector('input');
    const status = document.querySelector('[role=status]');
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') status.textContent = 'Saved: ' + input.value;
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') status.textContent = 'Palette open';
    });
  </script>\`;

test('Enter saves', async ({ page }) => {
  await page.setContent(shortcutPage);
  await page.getByLabel('Note').press('Enter');
  await expect(page.getByRole('status')).toHaveText('Saved: remember the milk');
});

test('the palette shortcut', async ({ page }) => {
  await page.setContent(shortcutPage);
  await page.getByLabel('Note').press('ControlOrMeta+k');
  await expect(page.getByRole('status')).toHaveText('Palette open');
});

test('a key name that does not exist', async ({ page }) => {
  await page.setContent(shortcutPage);
  await page.getByLabel('Note').press('Ctrl+k');
  await expect(page.getByRole('status')).toHaveText('Palette open');
});`;

/* ---------- Lesson 7: hover, focus and drag ---------- */

/** Predict: a tooltip that shows on hover and on focus, and a card you can drag into a column. */
export const hoverSpec = `import { test, expect } from '@playwright/test';

const boardPage = \`
  <style>
    .tip { display: none; }
    .help:hover + .tip, .help:focus + .tip { display: inline; }
    .col { min-height: 60px; border: 1px solid #999; padding: 4px; margin: 4px; }
  </style>
  <button class="help" aria-label="Help">?</button><span class="tip" role="tooltip">Passwords need 8 characters</span>
  <div class="col" aria-label="Todo"><div id="card" draggable="true">Task 1</div></div>
  <div class="col" aria-label="Done"></div>
  <script>
    const card = document.querySelector('#card');
    const done = document.querySelector('[aria-label=Done]');
    card.ondragstart = (event) => event.dataTransfer.setData('text/plain', 'card');
    done.ondragover = (event) => event.preventDefault();
    done.ondrop = (event) => { event.preventDefault(); done.appendChild(card); };
  </script>\`;

test('A: hover, then the tooltip', async ({ page }) => {
  await page.setContent(boardPage);
  await page.getByRole('button', { name: 'Help' }).hover();
  await expect(page.getByRole('tooltip')).toBeVisible();
});

test('B: focus, then the tooltip', async ({ page }) => {
  await page.setContent(boardPage);
  await page.getByRole('button', { name: 'Help' }).focus();
  await expect(page.getByRole('tooltip')).toBeVisible();
});

test('C: dragTo the Done column', async ({ page }) => {
  await page.setContent(boardPage);
  await page.getByText('Task 1').dragTo(page.getByLabel('Done'));
  await expect(page.getByLabel('Done')).toContainText('Task 1');
});

test('D: the tooltip, with no hover', async ({ page }) => {
  await page.setContent(boardPage);
  await expect(page.getByRole('tooltip')).toBeVisible();
});

test('E: click the card, then click the column', async ({ page }) => {
  await page.setContent(boardPage);
  await page.getByText('Task 1').click();
  await page.getByLabel('Done').click();
  await expect(page.getByLabel('Done')).toContainText('Task 1');
});`;

/** Do: a menu whose sub-links exist only while the pointer is over it. */
export const menuSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const menuPage = \`
  <style>
    nav > ul { display: flex; gap: 16px; padding: 0; }
    nav li { position: relative; list-style: none; }
    nav .sub { display: none; position: absolute; top: 100%; left: 0; padding: 0; }
    nav li:hover > .sub { display: block; }
  </style>
  <nav>
    <ul>
      <li><a href="#products">Products</a>
        <ul class="sub">
          <li><a href="#laptops">Laptops</a></li>
          <li><a href="#phones">Phones</a></li>
        </ul>
      </li>
      <li><a href="#about">About</a></li>
    </ul>
  </nav>\`;

test('open Laptops from the menu', async ({ page }) => {
  await page.setContent(menuPage);
  await page.getByRole('link', { name: 'Laptops' }).click();
  await expect(page).toHaveURL(/#laptops/);
});`;

/** Real task: the board page, with the three ways to move the pointer. */
export const hoverTaskSpec = hoverSpec;

/* ---------- Lesson 8: file upload ---------- */

/** Predict: a real file input, a button that makes one when clicked, and the ways to reach each. */
export const uploadSpec = `import { test, expect } from '@playwright/test';

const uploadPage = \`
  <label>Resume <input type="file"></label>
  <button>Upload photo</button>
  <p role="status">No file yet</p>
  <script>
    const status = document.querySelector('[role=status]');
    document.querySelector('input').onchange = (event) => {
      status.textContent = 'Resume: ' + event.target.files[0].name;
    };
    document.querySelector('button').onclick = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.onchange = () => { status.textContent = 'Photo: ' + input.files[0].name; };
      input.click();
    };
  </script>\`;

const file = { name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a real picture') };

test('A: setInputFiles on the input', async ({ page }) => {
  await page.setContent(uploadPage);
  await page.getByLabel('Resume').setInputFiles(file);
  await expect(page.getByRole('status')).toHaveText('Resume: me.png');
});

test('B: setInputFiles on the button', async ({ page }) => {
  await page.setContent(uploadPage);
  await page.getByRole('button', { name: 'Upload photo' }).setInputFiles(file);
  await expect(page.getByRole('status')).toHaveText('Photo: me.png');
});

test('C: listen, click, then await', async ({ page }) => {
  await page.setContent(uploadPage);
  const chooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Upload photo' }).click();
  const chooser = await chooserPromise;
  await chooser.setFiles(file);
  await expect(page.getByRole('status')).toHaveText('Photo: me.png');
});

test('D: click, then listen', async ({ page }) => {
  await page.setContent(uploadPage);
  await page.getByRole('button', { name: 'Upload photo' }).click();
  const chooser = await page.waitForEvent('filechooser');
  await chooser.setFiles(file);
  await expect(page.getByRole('status')).toHaveText('Photo: me.png');
});`;

/** Do: the promise is made, and then awaited before anything can open the chooser. */
export const avatarSpec = `import { test, expect } from '@playwright/test';

const avatarPage = \`
  <button>Change photo</button>
  <p role="status">No photo</p>
  <script>
    document.querySelector('button').onclick = () => {
      const input = document.createElement('input');
      input.type = 'file';
      input.onchange = () => {
        document.querySelector('[role=status]').textContent = 'Photo: ' + input.files[0].name;
      };
      input.click();
    };
  </script>\`;

test('change the photo', async ({ page }) => {
  await page.setContent(avatarPage);
  const chooserPromise = page.waitForEvent('filechooser');
  const chooser = await chooserPromise;
  await page.getByRole('button', { name: 'Change photo' }).click();
  await chooser.setFiles({ name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a real picture') });
  await expect(page.getByRole('status')).toHaveText('Photo: me.png');
});`;

/** Real task: a hidden input reached directly, and a button that has no input until it is clicked. */
export const uploadTaskSpec = `import { test, expect } from '@playwright/test';

test.use({ actionTimeout: 5000 });

const file = { name: 'cv.txt', mimeType: 'text/plain', buffer: Buffer.from('my cv') };

test('a hidden input needs no chooser', async ({ page }) => {
  await page.setContent(\`
    <input type="file" style="display: none">
    <p role="status">No file yet</p>
    <script>
      document.querySelector('input').onchange = (event) => {
        document.querySelector('[role=status]').textContent = 'Got ' + event.target.files[0].name;
      };
    </script>\`);
  await page.locator('input[type=file]').setInputFiles(file);
  await expect(page.getByRole('status')).toHaveText('Got cv.txt');
});

test('a button with no input until it is clicked', async ({ page }) => {
  await page.setContent(\`
    <button>Attach</button>
    <p role="status">No file yet</p>
    <script>
      document.querySelector('button').onclick = () => {
        const input = document.createElement('input');
        input.type = 'file';
        input.onchange = () => {
          document.querySelector('[role=status]').textContent = 'Got ' + input.files[0].name;
        };
        input.click();
      };
    </script>\`);
  await page.locator('input[type=file]').setInputFiles(file);
});`;
