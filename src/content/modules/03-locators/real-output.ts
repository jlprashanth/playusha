/**
 * Real Playwright output for Module 3. Generated from a captured run: do not
 * retype by hand.
 *
 * The block was produced by running `profile.spec.ts` (the file in lesson 1's
 * real task, first test only, the handle version) with Playwright 1.65.2
 * (`npx playwright test profile.spec.ts --project=chromium`) and copying the
 * error from the terminal. Two things differ from the raw output, and nothing
 * else:
 *  - the reporter's 4-space block indent is removed (the caret still lines up)
 *  - the path in the last `at …` line is shown as C:\Users\you\playwright-practice
 *
 * If Playwright's output format changes, re-run the break and replace the block.
 */

/** A handle taken with page.$ before the page rebuilt its button. */
export const handleNotAttached = `Error: elementHandle.click: Element is not attached to the DOM
Call log:
  - attempting click action
    - waiting for element to be visible, enabled and stable


  21 |   const saveBtn = await page.$('.btn-save');
  22 |   await page.getByLabel('Name').fill('Anjali');
> 23 |   await saveBtn!.click();
     |                  ^
  24 |   await expect(page.locator('#out')).toHaveText('Saved');
  25 | });
  26 |
    at C:\\Users\\you\\playwright-practice\\tests\\profile.spec.ts:23:18`;

/** The page used by lesson 1's real task, as the test file's top lines. */
export const profileSpec = `import { test, expect } from '@playwright/test';

// A small page that rebuilds its Save button every time you type in the name box.
const profilePage = \`
  <label>Name <input id="name"></label>
  <div id="slot"></div>
  <p id="out"></p>
  <script>
    function render() {
      document.getElementById('slot').innerHTML = '<button class="btn-save">Save changes</button>';
      document.querySelector('.btn-save').onclick = () => {
        document.getElementById('out').textContent = 'Saved';
      };
    }
    render();
    document.getElementById('name').addEventListener('input', render);
  </script>\`;

test('save, with a handle', async ({ page }) => {
  await page.setContent(profilePage);
  const saveBtn = await page.$('.btn-save');
  await page.getByLabel('Name').fill('Anjali');
  await saveBtn!.click();
  await expect(page.locator('#out')).toHaveText('Saved');
});

test('save, with a locator', async ({ page }) => {
  await page.setContent(profilePage);
  const saveBtn = page.getByRole('button', { name: 'Save changes' });
  await page.getByLabel('Name').fill('Anjali');
  await saveBtn.click();
  await expect(page.locator('#out')).toHaveText('Saved');
});`;
