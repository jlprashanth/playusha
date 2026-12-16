/**
 * The test files used in Module 5: the ones she runs in her real tasks, and
 * the ones whose captured output appears inside lessons. They live here as
 * plain strings so the lessons and the capture read the same text.
 *
 * Every one of these was run with Playwright 1.65.2; see real-output.ts for
 * what they printed. Pages are built with `page.setContent` or a route, so
 * they need no website, except the TodoMVC ones, which use the same demo as
 * Modules 1 to 4.
 */

/** Lesson 1, Predict: four assertions on a cart whose total never changes. */
export const cartSpec = `import { test, expect } from '@playwright/test';

const cartPage = \`
  <h1>Cart</h1>
  <button>Add notebook ($10)</button>
  <p data-testid="items">Items: 0</p>
  <p data-testid="total">Total: $0.00</p>
  <script>
    let items = 0;
    document.querySelector('button').onclick = () => {
      items += 1;
      document.querySelector('[data-testid=items]').textContent = 'Items: ' + items;
      // the total is never updated: that is the bug
    };
  </script>\`;

test('A: the page loaded', async ({ page }) => {
  await page.setContent(cartPage);
  await expect(page.getByRole('heading', { name: 'Cart' })).toBeVisible();
});

test('B: the total is on the page', async ({ page }) => {
  await page.setContent(cartPage);
  await expect(page.getByTestId('total')).toBeAttached();
});

test('C: two clicks, two items', async ({ page }) => {
  await page.setContent(cartPage);
  await page.getByRole('button', { name: 'Add notebook' }).click();
  await page.getByRole('button', { name: 'Add notebook' }).click();
  await expect(page.getByTestId('items')).toHaveText('Items: 2');
});

test('D: two clicks, a total of $20', async ({ page }) => {
  await page.setContent(cartPage);
  await page.getByRole('button', { name: 'Add notebook' }).click();
  await page.getByRole('button', { name: 'Add notebook' }).click();
  await expect(page.getByTestId('total')).toHaveText('Total: $20.00');
});`;

/** Lesson 1, Do: a discount code the app ignores, and a test that cannot tell. */
export const checkoutSpec = `import { test, expect } from '@playwright/test';

const checkoutPage = \`
  <label>Discount code <input></label>
  <button>Apply</button>
  <p data-testid="total">Total: $50.00</p>
  <script>
    document.querySelector('button').onclick = () => {
      // the code is accepted, but the total never changes: that is the bug
    };
  </script>\`;

test('applying a discount code', async ({ page }) => {
  await page.setContent(checkoutPage);
  await page.getByLabel('Discount code').fill('SAVE5');
  await page.getByRole('button', { name: 'Apply' }).click();
  console.log(await page.getByTestId('total').textContent());
  await expect(page.getByTestId('total')).toBeVisible();
});`;

/** Lesson 1, real task: a weak test that stays green with the app's JavaScript blocked. */
export const deadAppWeakSpec = `import { test, expect } from '@playwright/test';

test('weak: passes with the app dead', async ({ page }) => {
  await page.route('**/js/bundle.js', (route) => route.abort());
  await page.goto('https://demo.playwright.dev/todomvc');
  await expect(page).toHaveTitle(/TodoMVC/);
  await expect(page.getByText('Double-click to edit a todo')).toBeVisible();
});`;

/** Lesson 1, real task: the weak test and the strong one next to it. */
export const deadAppSpec = `import { test, expect } from '@playwright/test';

test('weak: passes with the app dead', async ({ page }) => {
  await page.route('**/js/bundle.js', (route) => route.abort());
  await page.goto('https://demo.playwright.dev/todomvc');
  await expect(page).toHaveTitle(/TodoMVC/);
  await expect(page.getByText('Double-click to edit a todo')).toBeVisible();
});

test('strong: the app really started', async ({ page }) => {
  await page.route('**/js/bundle.js', (route) => route.abort());
  await page.goto('https://demo.playwright.dev/todomvc');
  await expect(page.getByRole('heading', { name: 'todos' })).toBeVisible();
});`;

/** Lesson 2, Predict: three pairs of near-neighbour assertions on TodoMVC. */
export const choosingSpec = `import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const title of ['buy milk', 'water plants', 'call Anu']) {
    await input.fill(title);
    await input.press('Enter');
  }
  await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().check();
});

test('A: toHaveText on the footer', async ({ page }) => {
  await expect(page.getByTestId('todo-count')).toHaveText('2');
});

test('B: toContainText on the footer', async ({ page }) => {
  await expect(page.getByTestId('todo-count')).toContainText('2');
});

test('C: toBeVisible on the edit box', async ({ page }) => {
  await expect(page.getByLabel('Edit').first()).toBeVisible();
});

test('D: toBeAttached on the edit box', async ({ page }) => {
  await expect(page.getByLabel('Edit').first()).toBeAttached();
});

test('E: toHaveText on an input', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('draft');
  await expect(input).toHaveText('draft');
});

test('F: toHaveValue on an input', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('draft');
  await expect(input).toHaveValue('draft');
});`;

/** Lesson 2, Do: one class asked of an element that has two. */
export const classesSpec = `import { test, expect } from '@playwright/test';

test('toHaveClass on an item that is being edited', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const title of ['buy milk', 'water plants']) {
    await input.fill(title);
    await input.press('Enter');
  }
  await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().check();
  await page.getByTestId('todo-title').first().dblclick();
  await expect(page.getByTestId('todo-item').first()).toHaveClass('editing');
});`;

/** Lesson 2, real task: four near-neighbour assertions, to run and read. */
export const choosingTaskSpec = `import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const title of ['buy milk', 'water plants', 'call Anu']) {
    await input.fill(title);
    await input.press('Enter');
  }
  await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().check();
});

test('the footer counts what is left', async ({ page }) => {
  await expect(page.getByTestId('todo-count')).toHaveText('2');
});

test('the first Edit box is in the page', async ({ page }) => {
  await expect(page.getByLabel('Edit').first()).toBeVisible();
});

test('the new-todo input holds what was typed', async ({ page }) => {
  const input = page.getByPlaceholder('What needs to be done?');
  await input.fill('draft');
  await expect(input).toHaveText('draft');
});

test('the first item is being edited', async ({ page }) => {
  await page.getByTestId('todo-title').first().dblclick();
  await expect(page.getByTestId('todo-item').first()).toHaveClass('editing');
});`;

/** Lesson 3, Predict: a loop, an array, and two near-misses on a list that arrives late. */
export const tasksSpec = `import { test, expect } from '@playwright/test';

const tasksPage = \`
  <ul></ul>
  <script>
    setTimeout(() => {
      document.querySelector('ul').innerHTML = '<li>Pay rent</li><li>Call Anu</li><li>Book tickets</li>';
    }, 800);
  </script>\`;

const expected = ['Pay rent', 'Call Anu', 'Book tickets'];

test('1: loop over the items', async ({ page }) => {
  await page.setContent(tasksPage);
  const items = await page.getByRole('listitem').all();
  console.log('checked', items.length, 'items');
  for (let i = 0; i < items.length; i++) {
    await expect(items[i]).toHaveText(expected[i]);
  }
});

test('2: one assertion on the whole list', async ({ page }) => {
  await page.setContent(tasksPage);
  await expect(page.getByRole('listitem')).toHaveText(['Pay rent', 'Call Anu', 'Book tickets']);
});

test('3: the same texts, a different order', async ({ page }) => {
  await page.setContent(tasksPage);
  await expect(page.getByRole('listitem')).toHaveText(['Call Anu', 'Pay rent', 'Book tickets']);
});

test('4: one text missing from the list', async ({ page }) => {
  await page.setContent(tasksPage);
  await expect(page.getByRole('listitem')).toHaveText(['Pay rent', 'Call Anu']);
});

test('5: a count that does not match', async ({ page }) => {
  await page.setContent(tasksPage);
  await expect(page.getByRole('listitem')).toHaveCount(2);
});`;

/** Lesson 3, Do: a loop that checks nothing. */
export const teamSpec = `import { test, expect } from '@playwright/test';

const teamPage = \`
  <ul></ul>
  <script>
    setTimeout(() => {
      document.querySelector('ul').innerHTML = '<li>Anu</li><li>Meena</li><li>Ravi</li>';
    }, 800);
  </script>\`;

test('the team is listed', async ({ page }) => {
  await page.setContent(teamPage);
  const names = ['Anu', 'Ravi', 'Meena'];
  const members = await page.getByRole('listitem').all();
  console.log('checking', members.length, 'members');
  for (let i = 0; i < members.length; i++) {
    await expect(members[i]).toHaveText(names[i]);
  }
});`;

/** Lesson 3, real task: an empty loop, a wrong count and a wrong order on TodoMVC. */
export const listsTaskSpec = `import { test, expect } from '@playwright/test';

test('loop over an empty list', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const items = await page.getByTestId('todo-title').all();
  console.log('checked', items.length, 'items');
  for (const item of items) {
    await expect(item).toHaveText('buy milk');
  }
});

test.describe('three todos', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('https://demo.playwright.dev/todomvc');
    const input = page.getByPlaceholder('What needs to be done?');
    for (const title of ['buy milk', 'water plants', 'call Anu']) {
      await input.fill(title);
      await input.press('Enter');
    }
  });

  test('the count', async ({ page }) => {
    await expect(page.getByTestId('todo-title')).toHaveCount(2);
  });

  test('the texts, in order', async ({ page }) => {
    await expect(page.getByTestId('todo-title')).toHaveText(['water plants', 'buy milk', 'call Anu']);
  });
});`;

/** Lesson 4, Predict: .not.toBeVisible and toBeHidden on things that never existed, went away, or stayed. */
export const toastSpec = `import { test, expect } from '@playwright/test';

/** Save shows a toast. It disappears after 600 ms, unless \`stays\` is true. */
const toastPage = (stays: boolean) => \`
  <button>Save</button>
  <div></div>
  <script>
    document.querySelector('button').onclick = () => {
      document.querySelector('div').innerHTML = '<p data-testid="toast">Saved</p>';
      \${stays ? '' : "setTimeout(() => document.querySelector('p').remove(), 600);"}
    };
  </script>\`;

test('A: never existed, not.toBeVisible', async ({ page }) => {
  await page.setContent(toastPage(false));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toats')).not.toBeVisible();
});

test('B: never existed, toBeHidden', async ({ page }) => {
  await page.setContent(toastPage(false));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toats')).toBeHidden();
});

test('C: went away, not.toBeVisible', async ({ page }) => {
  await page.setContent(toastPage(false));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toast')).not.toBeVisible();
});

test('D: never existed, not.toHaveText', async ({ page }) => {
  await page.setContent(toastPage(false));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toats')).not.toHaveText('Saved');
});

test('E: still there, not.toBeVisible', async ({ page }) => {
  await page.setContent(toastPage(true));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toast')).not.toBeVisible();
});

test('F: still there, toBeHidden', async ({ page }) => {
  await page.setContent(toastPage(true));
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('toast')).toBeHidden();
});

test('G: three matches, not.toBeVisible', async ({ page }) => {
  await page.setContent('<p data-testid="toast">Saved</p><p data-testid="toast">Sent</p><p data-testid="toast">Shared</p>');
  await expect(page.getByTestId('toast')).not.toBeVisible();
});

test('H: three matches, toBeHidden', async ({ page }) => {
  await page.setContent('<p data-testid="toast">Saved</p><p data-testid="toast">Sent</p><p data-testid="toast">Shared</p>');
  await expect(page.getByTestId('toast')).toBeHidden();
});`;

/** Lesson 4, Do: an absence check on a spinner whose test id was renamed. */
export const saveSpec = `import { test, expect } from '@playwright/test';

// The spinner's test id used to be "spinner". Last week it was renamed to "loading".
const savePage = \`
  <button>Save</button>
  <div></div>
  <script>
    document.querySelector('button').onclick = () => {
      // the save never finishes: the spinner stays and "Saved" never appears
      document.querySelector('div').innerHTML = '<p data-testid="loading">Saving...</p>';
    };
  </script>\`;

test('saving removes the spinner', async ({ page }) => {
  await page.setContent(savePage);
  await page.getByRole('button', { name: 'Save' }).click();
  await expect(page.getByTestId('spinner')).toBeHidden();
  console.log(await page.locator('body').innerText());
});`;

/** Lesson 4, real task: went away, never existed, and .not on missing text, on TodoMVC. */
export const negationTaskSpec = `import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const title of ['buy milk', 'water plants']) {
    await input.fill(title);
    await input.press('Enter');
  }
  await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().check();
});

test('went away: the button leaves after Clear completed', async ({ page }) => {
  const clear = page.getByRole('button', { name: 'Clear completed' });
  await expect(clear).toBeVisible();
  await expect(clear).toBeHidden();
});

test('never existed: a typo in the name', async ({ page }) => {
  await expect(page.getByRole('button', { name: 'Clear completd' })).toBeHidden();
});

test('not.toHaveText on something that is not there', async ({ page }) => {
  await expect(page.getByTestId('error-banner')).not.toHaveText('Something broke');
});`;

/** Lesson 5, Predict: two mismatches, checked with expect and with expect.soft. */
export const profileSpec = `import { test, expect } from '@playwright/test';

const profilePage = \`
  <h1>Profile</h1>
  <p>Name: <span data-testid="name">Anu Rao</span></p>
  <p>Email: <span data-testid="email">anu@example.com</span></p>
  <p>Plan: <span data-testid="plan">Free</span></p>
  <p>City: <span data-testid="city">Hyderabad</span></p>\`;

test('hard: stops at the first mismatch', async ({ page }) => {
  await page.setContent(profilePage);
  await expect(page.getByTestId('name')).toHaveText('Anu Rao');
  await expect(page.getByTestId('plan')).toHaveText('Pro');
  await expect(page.getByTestId('city')).toHaveText('Pune');
  await expect(page.getByTestId('email')).toHaveText('anu@example.com');
});

test('soft: reports every mismatch', async ({ page }) => {
  await page.setContent(profilePage);
  await expect.soft(page.getByTestId('name')).toHaveText('Anu Rao');
  await expect.soft(page.getByTestId('plan')).toHaveText('Pro');
  await expect.soft(page.getByTestId('city')).toHaveText('Pune');
  await expect.soft(page.getByTestId('email')).toHaveText('anu@example.com');
});`;

/** Lesson 5, Do: a sign-in check written as expect.soft. */
export const loginSpec = `import { test, expect } from '@playwright/test';

// Only the password "secret" signs in. Anything else shows an error and nothing else.
const loginPage = \`
  <label>Password <input type="password"></label>
  <button>Sign in</button>
  <p role="alert"></p>
  <script>
    document.querySelector('button').onclick = () => {
      if (document.querySelector('input').value === 'secret') {
        document.body.innerHTML = '<h1>Welcome, Anu</h1><p data-testid="balance">$120.00</p><p data-testid="plan">Pro</p>';
      } else {
        document.querySelector('[role=alert]').textContent = 'Invalid password';
      }
    };
  </script>\`;

test('the account page after signing in', async ({ page }) => {
  await page.setContent(loginPage);
  await page.getByLabel('Password').fill('guess');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect.soft(page.getByRole('heading', { name: 'Welcome, Anu' })).toBeVisible();
  await expect.soft(page.getByTestId('balance')).toHaveText('$120.00');
  await expect.soft(page.getByTestId('plan')).toHaveText('Pro');
});`;

/** Lesson 5, Do (the fix): the sign-in check as a plain expect. */
export const loginHardSpec = `import { test, expect } from '@playwright/test';

const loginPage = \`
  <label>Password <input type="password"></label>
  <button>Sign in</button>
  <p role="alert"></p>
  <script>
    document.querySelector('button').onclick = () => {
      if (document.querySelector('input').value === 'secret') {
        document.body.innerHTML = '<h1>Welcome, Anu</h1><p data-testid="balance">$120.00</p><p data-testid="plan">Pro</p>';
      } else {
        document.querySelector('[role=alert]').textContent = 'Invalid password';
      }
    };
  </script>\`;

test('the account page after signing in', async ({ page }) => {
  await page.setContent(loginPage);
  await page.getByLabel('Password').fill('guess');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await expect(page.getByRole('heading', { name: 'Welcome, Anu' })).toBeVisible();
  await expect.soft(page.getByTestId('balance')).toHaveText('$120.00');
  await expect.soft(page.getByTestId('plan')).toHaveText('Pro');
});`;

/** Lesson 5, real task: expect.soft and expect side by side on TodoMVC. */
export const softTaskSpec = `import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const title of ['buy milk', 'water plants', 'call Anu']) {
    await input.fill(title);
    await input.press('Enter');
  }
  await page.getByRole('checkbox', { name: 'Toggle Todo' }).first().check();
});

test('soft: every mismatch in one run', async ({ page }) => {
  await expect.soft(page.getByTestId('todo-count')).toHaveText('3 items left');
  await expect.soft(page.getByTestId('todo-item')).toHaveCount(4);
  await expect.soft(page.getByTestId('todo-title')).toHaveText(['buy milk', 'water plants', 'call Anu']);
});

test('hard: only the first', async ({ page }) => {
  await expect(page.getByTestId('todo-count')).toHaveText('3 items left');
  await expect(page.getByTestId('todo-item')).toHaveCount(4);
  await expect(page.getByTestId('todo-title')).toHaveText(['buy milk', 'water plants', 'call Anu']);
});`;

/** Lesson 6, Predict: one reading and expect.poll, on a value that changes by itself. */
export const jobsSpec = `import { test, expect, type Page } from '@playwright/test';

/** A fake backend: three jobs, and one finishes every \`msPerJob\` milliseconds. */
async function startJobs(page: Page, msPerJob: number) {
  const start = Date.now();
  await page.route('**/api/jobs', (route) =>
    route.fulfill({ json: { pending: Math.max(0, 3 - Math.floor((Date.now() - start) / msPerJob)) } }),
  );
  await page.route('**/app', (route) => route.fulfill({ contentType: 'text/html', body: '<h1>Jobs</h1>' }));
  await page.goto('http://example.test/app');
}

const pending = (page: Page) => page.evaluate(() => fetch('/api/jobs').then((r) => r.json()).then((j) => j.pending));

test('A: read once', async ({ page }) => {
  await startJobs(page, 300);
  expect(await pending(page)).toBe(0);
});

test('B: poll, jobs take 1 second', async ({ page }) => {
  await startJobs(page, 300);
  await expect.poll(() => pending(page)).toBe(0);
});

test('C: poll, jobs take 7.5 seconds', async ({ page }) => {
  await startJobs(page, 2500);
  await expect.poll(() => pending(page)).toBe(0);
});

test('D: poll with its own timeout', async ({ page }) => {
  await startJobs(page, 2500);
  await expect.poll(() => pending(page), { timeout: 10_000 }).toBe(0);
});`;

/** Lesson 6, Do: a status that only changes when you click Refresh again. */
export const refreshSpec = `import { test, expect } from '@playwright/test';

// The report is ready 2 seconds after the page opens, but the page only checks when you press Refresh.
const reportPage = \`
  <button>Refresh</button>
  <p data-testid="status">Pending</p>
  <script>
    const start = Date.now();
    document.querySelector('button').onclick = () => {
      document.querySelector('p').textContent = Date.now() - start > 2000 ? 'Done' : 'Pending';
    };
  </script>\`;

test('the report finishes', async ({ page }) => {
  await page.setContent(reportPage);
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(page.getByTestId('status')).toHaveText('Done');
});`;

/** Lesson 6, Do (the fix, before the inner timeout): toPass around click and assertion. */
export const refreshFixedSpec = `import { test, expect } from '@playwright/test';

const reportPage = \`
  <button>Refresh</button>
  <p data-testid="status">Pending</p>
  <script>
    const start = Date.now();
    document.querySelector('button').onclick = () => {
      document.querySelector('p').textContent = Date.now() - start > 2000 ? 'Done' : 'Pending';
    };
  </script>\`;

test('the report finishes', async ({ page }) => {
  await page.setContent(reportPage);
  await expect(async () => {
    await page.getByRole('button', { name: 'Refresh' }).click();
    await expect(page.getByTestId('status')).toHaveText('Done');
  }).toPass({ timeout: 10_000 });
});`;

/** Lesson 6: a toPass block that never passes, to see how it gives up. */
export const refreshGiveUpSpec = `import { test, expect } from '@playwright/test';

const reportPage = \`
  <button>Refresh</button>
  <p data-testid="status">Pending</p>
  <script>
    const start = Date.now();
    document.querySelector('button').onclick = () => {
      document.querySelector('p').textContent = Date.now() - start > 2000 ? 'Done' : 'Pending';
    };
  </script>\`;

test('the report never says Archived', async ({ page }) => {
  await page.setContent(reportPage);
  await expect(async () => {
    await page.getByRole('button', { name: 'Refresh' }).click();
    await expect(page.getByTestId('status')).toHaveText('Archived', { timeout: 500 });
  }).toPass({ timeout: 3000 });
});`;

/** Lesson 6, real task: expect.poll and toPass on what TodoMVC saves. */
export const beyondTaskSpec = `import { test, expect, type Page } from '@playwright/test';

const savedCount = (page: Page) =>
  page.evaluate(() => JSON.parse(localStorage.getItem('react-todos') ?? '[]').length);

test.beforeEach(async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  const input = page.getByPlaceholder('What needs to be done?');
  for (const title of ['buy milk', 'water plants', 'call Anu']) {
    await input.fill(title);
    await input.press('Enter');
  }
});

test('poll: how many todos are saved', async ({ page }) => {
  await expect.poll(() => savedCount(page)).toBe(4);
});

test('poll with a short timeout', async ({ page }) => {
  await expect.poll(() => savedCount(page), { timeout: 1000 }).toBe(4);
});

test('toPass: a block that never passes', async ({ page }) => {
  await expect(async () => {
    expect(await savedCount(page)).toBe(4);
  }).toPass({ timeout: 2000 });
});`;
