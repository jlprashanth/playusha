/**
 * Real Playwright output for Module 6. Generated from captured runs: do not
 * retype by hand.
 *
 * Every block was produced by running a spec from specs.ts with Playwright
 * 1.65.2 (`npx playwright test <file> --project=chromium`, in a project made
 * by `npm init playwright@latest`) and copying the result from the terminal.
 * Three things differ from the raw output, and nothing else:
 *  - the reporter's 4-space block indent is removed (the caret still lines up)
 *  - the path in the last `at …` line is shown as C:\Users\you\playwright-practice
 *  - the `Error Context: …` line, which is a path on the machine that ran it, is dropped
 *
 * The `N ×` counts in a call log depend on machine speed, so she may see
 * different numbers. Specs that wait on an action set `actionTimeout: 5000`:
 * without it, an action that keeps retrying is stopped by the 30-second test
 * timeout, and Playwright 1.65.2 then prints `Test timeout of 30000ms
 * exceeded.`, usually with no call log (whether it prints is a race; see
 * tests/timeout-output.test.ts). If Playwright's output format changes, re-run
 * the spec and replace the block.
 */

/** files.spec.ts, test B: a single click, and an assertion about the rename box that only a double-click opens. */
export const renameHidden = `Error: expect(locator).toBeVisible() failed

Locator:  getByLabel('New name')
Expected: visible
Received: hidden
Timeout:  5000ms

Call log:
  - Expect "toBeVisible" getByLabel('New name') with timeout 5000ms
  - waiting for getByLabel('New name')
    14 × locator resolved to <input hidden="" value="report.pdf" aria-label="New name"/>
       - unexpected value "hidden"


  22 |   await page.setContent(filesPage);
  23 |   await page.getByText('report.pdf').click();
> 24 |   await expect(page.getByLabel('New name')).toBeVisible();
     |                                             ^
  25 | });
  26 |
  27 | test('C: dblclick, then the rename box', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\files.spec.ts:24:45`;

/** notes.spec.ts: the menu item is looked for after a plain click, so it never appears. */
export const noteMenuTimeout = `TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('menuitem', { name: 'Delete' })


  26 |   await page.setContent(notesPage);
  27 |   await page.getByText('Groceries').click();
> 28 |   await page.getByRole('menuitem', { name: 'Delete' }).click();
     |                                                        ^
  29 |   await expect(page.getByRole('status')).toHaveText('Deleted Groceries');
  30 | });
    at C:\\Users\\you\\playwright-practice\\tests\\notes.spec.ts:28:56`;

/** click-variants.spec.ts, test "click": a left click where the row reacts to the secondary button. */
export const rightClickGotClick = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('status')
Expected: "Menu: beta.txt"
Received: "Click: beta.txt"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('status') with timeout 5000ms
  - waiting for getByRole('status')
    14 × locator resolved to <p role="status">Click: beta.txt</p>
       - unexpected value "Click: beta.txt"


  22 |   await page.setContent(rowsPage);
  23 |   await page.getByText('beta.txt').click();
> 24 |   await expect(page.getByRole('status')).toHaveText('Menu: beta.txt');
     |                                          ^
  25 | });
  26 |
  27 | test('dblclick', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\click-variants.spec.ts:24:42`;

/** typing.spec.ts, test B: fill() into a box whose suggestions are built on keyup. */
export const suggestionsNotFound = `Error: expect(locator).toHaveText(expected) failed

Locator: getByRole('listitem')
Expected: "ink notebook"
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toHaveText" getByRole('listitem') with timeout 5000ms
  - waiting for getByRole('listitem')


  25 |   await page.setContent(searchPage);
  26 |   await page.getByLabel('Search').fill('ink');
> 27 |   await expect(page.getByRole('listitem')).toHaveText('ink notebook');
     |                                            ^
  28 | });
  29 |
  30 | test('C: pressSequentially, then the suggestions', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\typing.spec.ts:27:44`;

/** phone.spec.ts: fill() into a phone field that formats itself while keys are pressed. */
export const phoneFilled = `Error: expect(locator).toHaveValue(expected) failed

Locator:  getByLabel('Phone')
Expected: "(987) 654-3210"
Received: "9876543210"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" getByLabel('Phone') with timeout 5000ms
  - waiting for getByLabel('Phone')
    14 × locator resolved to <input/>
       - unexpected value "9876543210"


  18 |   await page.setContent(phonePage);
  19 |   await page.getByLabel('Phone').fill('9876543210');
> 20 |   await expect(page.getByLabel('Phone')).toHaveValue('(987) 654-3210');
     |                                          ^
  21 | });
    at C:\\Users\\you\\playwright-practice\\tests\\phone.spec.ts:20:42`;

/** keys-task.spec.ts, test "fill": the page counts keydown events, and fill() sends none. */
export const keysCountedZero = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByTestId('keys')
Expected: "Keys: 3"
Received: "Keys: 0"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByTestId('keys') with timeout 5000ms
  - waiting for getByTestId('keys')
    14 × locator resolved to <p data-testid="keys">Keys: 0</p>
       - unexpected value "Keys: 0"


  20 |   await page.setContent(searchPage);
  21 |   await page.getByLabel('Search').fill('ink');
> 22 |   await expect(page.getByTestId('keys')).toHaveText('Keys: 3');
     |                                          ^
  23 | });
  24 |
  25 | test('pressSequentially', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\keys-task.spec.ts:22:42`;

/** check.spec.ts, test A: click() on a box that starts checked. */
export const alreadyChecked = `Error: expect(locator).toBeChecked() failed

Locator:  getByLabel('Remember me')
Expected: checked
Received: unchecked
Timeout:  5000ms

Call log:
  - Expect "toBeChecked" getByLabel('Remember me') with timeout 5000ms
  - waiting for getByLabel('Remember me')
    14 × locator resolved to <input checked type="checkbox"/>
       - unexpected value "unchecked"


  11 |   await page.setContent(settingsPage);
  12 |   await page.getByLabel('Remember me').click();
> 13 |   await expect(page.getByLabel('Remember me')).toBeChecked();
     |                                                ^
  14 | });
  15 |
  16 | test('B: check a box that is already checked', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\check.spec.ts:13:48`;

/** check.spec.ts, test D: check() on a custom checkbox whose state never changes. */
export const didNotChange = `Error: locator.check: Clicking the checkbox did not change its state
Call log:
  - waiting for getByRole('checkbox', { name: 'Accept terms' })
    - locator resolved to <div tabindex="0" role="checkbox" aria-checked="false" aria-label="Accept terms"></div>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is visible, enabled and stable
    - scrolling into view if needed
    - done scrolling
    - performing click action
    - click action done
    - waiting for scheduled navigations to finish
    - navigations have finished


  29 | test('D: check a custom box that ignores the click', async ({ page }) => {
  30 |   await page.setContent(settingsPage);
> 31 |   await page.getByRole('checkbox', { name: 'Accept terms' }).check();
     |                                                              ^
  32 | });
    at C:\\Users\\you\\playwright-practice\\tests\\check.spec.ts:31:62`;

/** prefs.spec.ts: click() on two boxes, one of which was saved as on. */
export const textMeUnchecked = `Error: expect(locator).toBeChecked() failed

Locator:  getByLabel('Text me')
Expected: checked
Received: unchecked
Timeout:  5000ms

Call log:
  - Expect "toBeChecked" getByLabel('Text me') with timeout 5000ms
  - waiting for getByLabel('Text me')
    14 × locator resolved to <input checked type="checkbox"/>
       - unexpected value "unchecked"


  10 |   await page.getByLabel('Text me').click();
  11 |   await expect(page.getByLabel('Email me')).toBeChecked();
> 12 |   await expect(page.getByLabel('Text me')).toBeChecked();
     |                                            ^
  13 | });
    at C:\\Users\\you\\playwright-practice\\tests\\prefs.spec.ts:12:44`;

/** toggle.spec.ts, test "click twice": two clicks on a todo, and an assertion that it is checked. */
export const toggleClickTwice = `Error: expect(locator).toBeChecked() failed

Locator:  getByRole('checkbox', { name: 'Toggle Todo' })
Expected: checked
Received: unchecked
Timeout:  5000ms

Call log:
  - Expect "toBeChecked" getByRole('checkbox', { name: 'Toggle Todo' }) with timeout 5000ms
  - waiting for getByRole('checkbox', { name: 'Toggle Todo' })
    14 × locator resolved to <input class="toggle" type="checkbox" aria-label="Toggle Todo"/>
       - unexpected value "unchecked"


  11 |   await box.click();
  12 |   await box.click();
> 13 |   await expect(box).toBeChecked();
     |                     ^
  14 | });
  15 |
  16 | test('check twice', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\toggle.spec.ts:13:21`;

/** select.spec.ts, test C: a string that is the start of a label, but not the whole of it. */
export const selectFirstWord = `TimeoutError: locator.selectOption: Timeout 5000ms exceeded.
Call log:
  - waiting for getByLabel('Shipping')
    - locator resolved to <select>…</select>
  - attempting select option action
    2 × waiting for element to be visible and enabled
      - did not find some options
    - retrying select option action
    - waiting 20ms
    2 × waiting for element to be visible and enabled
      - did not find some options
    - retrying select option action
      - waiting 100ms
    10 × waiting for element to be visible and enabled
       - did not find some options
     - retrying select option action
       - waiting 500ms


  33 | test('C: by the first word of the label', async ({ page }) => {
  34 |   await page.setContent(shippingPage);
> 35 |   await page.getByLabel('Shipping').selectOption('Express');
     |                                     ^
  36 |   await expect(page.getByTestId('chosen')).toHaveText('Express (2 days)');
  37 | });
  38 |
    at C:\\Users\\you\\playwright-practice\\tests\\select.spec.ts:35:37`;

/** select.spec.ts, test E: a label with different capital letters. */
export const selectCapitals = `TimeoutError: locator.selectOption: Timeout 5000ms exceeded.
Call log:
  - waiting for getByLabel('Shipping')
    - locator resolved to <select>…</select>
  - attempting select option action
    2 × waiting for element to be visible and enabled
      - did not find some options
    - retrying select option action
    - waiting 20ms
    2 × waiting for element to be visible and enabled
      - did not find some options
    - retrying select option action
      - waiting 100ms
    10 × waiting for element to be visible and enabled
       - did not find some options
     - retrying select option action
       - waiting 500ms


  45 | test('E: with capital letters changed', async ({ page }) => {
  46 |   await page.setContent(shippingPage);
> 47 |   await page.getByLabel('Shipping').selectOption({ label: 'express (2 days)' });
     |                                     ^
  48 |   await expect(page.getByTestId('chosen')).toHaveText('Express (2 days)');
  49 | });
    at C:\\Users\\you\\playwright-practice\\tests\\select.spec.ts:47:37`;

/** plan.spec.ts: selectOption with a string that is neither a value nor a whole label. */
export const planProNotFound = `TimeoutError: locator.selectOption: Timeout 5000ms exceeded.
Call log:
  - waiting for getByLabel('Plan')
    - locator resolved to <select>…</select>
  - attempting select option action
    2 × waiting for element to be visible and enabled
      - did not find some options
    - retrying select option action
    - waiting 20ms
    2 × waiting for element to be visible and enabled
      - did not find some options
    - retrying select option action
      - waiting 100ms
    10 × waiting for element to be visible and enabled
       - did not find some options
     - retrying select option action
       - waiting 500ms


  22 | test('choose the annual plan', async ({ page }) => {
  23 |   await page.setContent(planPage);
> 24 |   await page.getByLabel('Plan').selectOption('Pro');
     |                                 ^
  25 |   await expect(page.getByTestId('price')).toHaveText('$120 a year');
  26 | });
    at C:\\Users\\you\\playwright-practice\\tests\\plan.spec.ts:24:33`;

/** select-task.spec.ts: selectOption on an element that has the role combobox but is a div. */
export const divIsNotSelect = `Error: locator.selectOption: Error: Element is not a <select> element
Call log:
  - waiting for getByRole('combobox', { name: 'Fit' })
    - locator resolved to <div role="combobox" aria-label="Fit">Regular</div>
  - attempting select option action
    - waiting for element to be visible and enabled


  36 | test('a div that looks like a select', async ({ page }) => {
  37 |   await page.setContent(formPage);
> 38 |   await page.getByRole('combobox', { name: 'Fit' }).selectOption('Slim');
     |                                                     ^
  39 | });
    at C:\\Users\\you\\playwright-practice\\tests\\select-task.spec.ts:38:53`;

/** dropdown-task.spec.ts, test A: selectOption on the trigger of a custom dropdown. */
export const buttonIsNotSelect = `Error: locator.selectOption: Error: Element is not a <select> element
Call log:
  - waiting for getByRole('button', { name: 'Status' })
    - locator resolved to <button aria-expanded="false" aria-haspopup="listbox">Status: All</button>
  - attempting select option action
    - waiting for element to be visible and enabled


  43 | test('A: selectOption on a custom dropdown', async ({ page }) => {
  44 |   await page.setContent(ordersPage);
> 45 |   await page.getByRole('button', { name: 'Status' }).selectOption('Shipped');
     |                                                      ^
  46 |   await expect(page.getByRole('row')).toHaveCount(3);
  47 | });
  48 |
    at C:\\Users\\you\\playwright-practice\\tests\\dropdown-task.spec.ts:45:54`;

/** dropdown-task.spec.ts, test B: the option looked up by text, after the list is open, on a page where the table says the same words. */
export const optionIsNotUnique = `Error: locator.click: Error: strict mode violation: getByText('Shipped') resolved to 3 elements:
    1) <li role="option">Shipped</li> aka getByRole('option', { name: 'Shipped' })
    2) <td>Shipped</td> aka getByRole('cell', { name: 'Shipped' }).first()
    3) <td>Shipped</td> aka getByRole('cell', { name: 'Shipped' }).nth(1)

Call log:
  - waiting for getByText('Shipped')


  50 |   await page.setContent(ordersPage);
  51 |   await page.getByRole('button', { name: 'Status' }).click();
> 52 |   await page.getByText('Shipped').click();
     |                                   ^
  53 |   await expect(page.getByRole('row')).toHaveCount(3);
  54 | });
  55 |
    at C:\\Users\\you\\playwright-practice\\tests\\dropdown-task.spec.ts:52:35`;

/** keys.spec.ts, test B: page.keyboard.press with no element focused. */
export const nothingFocused = `Error: expect(locator).toHaveText(expected) failed

Locator:  getByRole('status')
Expected: "Picked: Banana"
Received: "Picked: none"
Timeout:  5000ms

Call log:
  - Expect "toHaveText" getByRole('status') with timeout 5000ms
  - waiting for getByRole('status')
    14 × locator resolved to <p role="status">Picked: none</p>
       - unexpected value "Picked: none"


  35 |   await page.keyboard.press('ArrowDown');
  36 |   await page.keyboard.press('Enter');
> 37 |   await expect(page.getByRole('status')).toHaveText('Picked: Banana');
     |                                          ^
  38 | });
  39 |
  40 | test('C: page.keyboard, after focus()', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\keys.spec.ts:37:42`;

/** keys.spec.ts, test D: a key name in lower case. */
export const unknownKeyEnter = `Error: locator.press: Unknown key: "enter"
Call log:
  - waiting for getByLabel('Fruit', { exact: true })
    - locator resolved to <input autocomplete="off"/>
  - elementHandle.press("enter")


  51 |   const field = page.getByLabel('Fruit', { exact: true });
  52 |   await field.press('ArrowDown');
> 53 |   await field.press('enter');
     |               ^
  54 |   await expect(page.getByRole('status')).toHaveText('Picked: Apple');
  55 | });
    at C:\\Users\\you\\playwright-practice\\tests\\keys.spec.ts:53:15`;

/** quantity.spec.ts: page.keyboard.press on a page where nothing has focus. */
export const quantityUnchanged = `Error: expect(locator).toHaveValue(expected) failed

Locator:  getByLabel('Quantity')
Expected: "3"
Received: "1"
Timeout:  5000ms

Call log:
  - Expect "toHaveValue" getByLabel('Quantity') with timeout 5000ms
  - waiting for getByLabel('Quantity')
    14 × locator resolved to <input value="1"/>
       - unexpected value "1"


  15 |   await page.keyboard.press('ArrowUp');
  16 |   await page.keyboard.press('ArrowUp');
> 17 |   await expect(page.getByLabel('Quantity')).toHaveValue('3');
     |                                             ^
  18 | });
    at C:\\Users\\you\\playwright-practice\\tests\\quantity.spec.ts:17:45`;

/** shortcut.spec.ts: Ctrl+k, which is not a Playwright key name. */
export const unknownKeyCtrl = `Error: locator.press: Unknown key: "Ctrl"
Call log:
  - waiting for getByLabel('Note')
    - locator resolved to <input value="remember the milk"/>
  - elementHandle.press("Ctrl+k")


  27 | test('a key name that does not exist', async ({ page }) => {
  28 |   await page.setContent(shortcutPage);
> 29 |   await page.getByLabel('Note').press('Ctrl+k');
     |                                 ^
  30 |   await expect(page.getByRole('status')).toHaveText('Palette open');
  31 | });
    at C:\\Users\\you\\playwright-practice\\tests\\shortcut.spec.ts:29:33`;

/** board.spec.ts, test D: an assertion on a tooltip nothing has hovered. */
export const tooltipNotShown = `Error: expect(locator).toBeVisible() failed

Locator: getByRole('tooltip')
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('tooltip') with timeout 5000ms
  - waiting for getByRole('tooltip')


  38 | test('D: the tooltip, with no hover', async ({ page }) => {
  39 |   await page.setContent(boardPage);
> 40 |   await expect(page.getByRole('tooltip')).toBeVisible();
     |                                           ^
  41 | });
  42 |
  43 | test('E: click the card, then click the column', async ({ page }) => {
    at C:\\Users\\you\\playwright-practice\\tests\\board.spec.ts:40:43`;

/** board.spec.ts, test E: two clicks where the page needs a drag. */
export const clickDoesNotDrag = `Error: expect(locator).toContainText(expected) failed

Locator: getByLabel('Done')
Expected substring: "Task 1"
Received string:    ""
Timeout: 5000ms

Call log:
  - Expect "toContainText" getByLabel('Done') with timeout 5000ms
  - waiting for getByLabel('Done')
    14 × locator resolved to <div class="col" aria-label="Done"></div>
       - unexpected value ""


  45 |   await page.getByText('Task 1').click();
  46 |   await page.getByLabel('Done').click();
> 47 |   await expect(page.getByLabel('Done')).toContainText('Task 1');
     |                                         ^
  48 | });
    at C:\\Users\\you\\playwright-practice\\tests\\board.spec.ts:47:41`;

/** menu.spec.ts: a click on a link that exists only while the pointer is over its menu. */
export const linkNotThere = `TimeoutError: locator.click: Timeout 5000ms exceeded.
Call log:
  - waiting for getByRole('link', { name: 'Laptops' })


  24 | test('open Laptops from the menu', async ({ page }) => {
  25 |   await page.setContent(menuPage);
> 26 |   await page.getByRole('link', { name: 'Laptops' }).click();
     |                                                     ^
  27 |   await expect(page).toHaveURL(/#laptops/);
  28 | });
    at C:\\Users\\you\\playwright-practice\\tests\\menu.spec.ts:26:53`;

/** upload.spec.ts, test B: setInputFiles on a button. */
export const notAnInput = `Error: locator.setInputFiles: Error: Node is not an HTMLInputElement
Call log:
  - waiting for getByRole('button', { name: 'Upload photo' })
    - locator resolved to <button>Upload photo</button>


  28 | test('B: setInputFiles on the button', async ({ page }) => {
  29 |   await page.setContent(uploadPage);
> 30 |   await page.getByRole('button', { name: 'Upload photo' }).setInputFiles(file);
     |   ^
  31 |   await expect(page.getByRole('status')).toHaveText('Photo: me.png');
  32 | });
  33 |
    at C:\\Users\\you\\playwright-practice\\tests\\upload.spec.ts:30:3`;

/** upload.spec.ts, test D: waitForEvent started after the click that opens the chooser. */
export const listenedTooLate = `Test timeout of 30000ms exceeded.

Error: page.waitForEvent: Test timeout of 30000ms exceeded.
=========================== logs ===========================
waiting for event "filechooser"
============================================================

  44 |   await page.setContent(uploadPage);
  45 |   await page.getByRole('button', { name: 'Upload photo' }).click();
> 46 |   const chooser = await page.waitForEvent('filechooser');
     |                              ^
  47 |   await chooser.setFiles(file);
  48 |   await expect(page.getByRole('status')).toHaveText('Photo: me.png');
  49 | });
    at C:\\Users\\you\\playwright-practice\\tests\\upload.spec.ts:46:30`;

/** avatar.spec.ts: the promise is awaited before the click that would settle it. */
export const neverClicked = `Test timeout of 30000ms exceeded.

Error: page.waitForEvent: Test timeout of 30000ms exceeded.
=========================== logs ===========================
waiting for event "filechooser"
============================================================

  17 | test('change the photo', async ({ page }) => {
  18 |   await page.setContent(avatarPage);
> 19 |   const chooserPromise = page.waitForEvent('filechooser');
     |                               ^
  20 |   const chooser = await chooserPromise;
  21 |   await page.getByRole('button', { name: 'Change photo' }).click();
  22 |   await chooser.setFiles({ name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a real picture') });
    at C:\\Users\\you\\playwright-practice\\tests\\avatar.spec.ts:19:31`;

/** upload-task.spec.ts: setInputFiles looks for an input that only exists after a click. */
export const noInputYet = `TimeoutError: locator.setInputFiles: Timeout 5000ms exceeded.
Call log:
  - waiting for locator('input[type=file]')


  32 |       };
  33 |     </script>\`);
> 34 |   await page.locator('input[type=file]').setInputFiles(file);
     |   ^
  35 | });
    at C:\\Users\\you\\playwright-practice\\tests\\upload-task.spec.ts:34:3`;
