import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadLesson } from '../src/content/curriculum';
import mod6 from '../src/content/modules/06-actions-forms';
import { checkCode } from '../src/lesson/validate';
import type { DoChoose, DoFix, DoWrite, Lesson } from '../src/content/types';

const lessons: Lesson[] = await Promise.all(mod6.lessons.map(loadLesson));
const doStep = (n: number) => lessons[n - 1].loop[2] as DoFix | DoWrite;
/** Returns 'pass', or the English "almost" text she would see. */
const verdict = (n: number, input: string) => {
  const step = doStep(n);
  const r = checkCode(input, step.check);
  return r.result === 'almost' ? (r.say ?? step.check.otherwise).en : r.result;
};
const chooseStep = (n: number) => lessons[n - 1].loop[2] as DoChoose;

test('Module 6 has eight lessons, in order', () => {
  assert.deepEqual(
    mod6.lessons.map((l) => l.id),
    [
      'm06-l01-click-and-variants',
      'm06-l02-fill-and-press-sequentially',
      'm06-l03-check-and-uncheck',
      'm06-l04-native-select',
      'm06-l05-custom-dropdowns',
      'm06-l06-keyboard',
      'm06-l07-hover-focus-drag',
      'm06-l08-file-upload',
    ],
  );
});

test('Module 6 varies its Do steps: write, choose and fix all appear', () => {
  const kinds = lessons.map((l) => (l.loop[2] as { task: string }).task);
  assert.deepEqual(kinds, ['write', 'choose', 'fix', 'write', 'fix', 'choose', 'write', 'fix']);
});

test('6.1: a right-click on the note, then Delete, and the near-misses', () => {
  const del = "await page.getByRole('menuitem', { name: 'Delete' }).click();";
  const note = "await page.getByText('Groceries')";
  assert.equal(verdict(1, `${note}.click({ button: 'right' });\n${del}`), 'pass');
  assert.equal(verdict(1, `${note}.click({button:'right'});\n${del}`), 'pass');
  assert.equal(verdict(1, `${note}.click({ button: "right" });\n${del}`), 'pass');
  assert.equal(verdict(1, `${note}.click({ button: 'right' });\nawait page.getByText('Delete').click();`), 'pass');
  assert.equal(
    verdict(1, `await page.getByRole('listitem').filter({ hasText: 'Groceries' }).click({ button: 'right' });\n${del}`),
    'pass',
  );
  assert.match(String(verdict(1, `${note}.dblclick();\n${del}`)), /same button pressed twice/);
  assert.match(String(verdict(1, `${note}.click({ force: true });\n${del}`)), /not what is stopping it/);
  assert.match(String(verdict(1, `${note}.click({ button: 'middle' });\n${del}`)), /value of `button`/);
  assert.match(String(verdict(1, `${note}.click();\n${del}`)), /plain `click\(\)` presses the main button/);
});

test('6.2: exactly one choice is correct, and it is pressSequentially', () => {
  const step = chooseStep(2);
  assert.equal(step.task, 'choose');
  const right = step.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /pressSequentially/);
});

test('6.3: check() on both boxes, and the near-misses', () => {
  const email = (call: string) => `await page.getByLabel('Email me').${call};\n`;
  const text = (call: string) => `await page.getByLabel('Text me').${call};`;
  assert.equal(verdict(3, email('check()') + text('check()')), 'pass');
  assert.equal(verdict(3, email('click()') + text('check()')), 'pass');
  assert.equal(verdict(3, email('setChecked(true)') + text('setChecked(true)')), 'pass');
  assert.match(String(verdict(3, doStep(3).task === 'fix' ? (doStep(3) as DoFix).buggy.code : '')), /click\(\)` do to a box that was already on/);
  assert.match(String(verdict(3, email('check()') + text('click()'))), /click\(\)` do to a box that was already on/);
  assert.match(String(verdict(3, email('check()') + text('uncheck()'))), /turns the box off/);
  assert.match(String(verdict(3, email('check()') + text('setChecked(false)'))), /turns the box off/);
});

test('6.4: the annual plan by value, label or position, and the near-misses', () => {
  const sel = (arg: string) => `await page.getByLabel('Plan').selectOption(${arg});`;
  assert.equal(verdict(4, sel("'Pro (annual)'")), 'pass');
  assert.equal(verdict(4, sel("'pro-y'")), 'pass');
  assert.equal(verdict(4, sel("{ label: 'Pro (annual)' }")), 'pass');
  assert.equal(verdict(4, sel("{ value: 'pro-y' }")), 'pass');
  assert.equal(verdict(4, sel('{ index: 2 }')), 'pass');
  assert.match(String(verdict(4, sel("'Pro'"))), /start of two labels/);
  assert.match(String(verdict(4, sel("'Pro (Annual)'"))), /capital letters count/);
  assert.match(String(verdict(4, sel("{ value: 'Pro (annual)' }"))), /attribute in the markup/);
  assert.match(String(verdict(4, "await page.getByLabel('Plan').click();\nawait page.getByText('Pro (annual)').click();")), /element is not visible/);
});

test('6.5: the second click by role or inside the open list, and the near-misses', () => {
  const open = "await page.getByRole('button', { name: 'Status' }).click();\n";
  assert.equal(verdict(5, open + "await page.getByRole('option', { name: 'Shipped' }).click();"), 'pass');
  assert.equal(verdict(5, open + "await page.getByRole('option', { name: 'Shipped', exact: true }).click();"), 'pass');
  assert.equal(verdict(5, open + "await page.getByRole('listbox').getByText('Shipped').click();"), 'pass');
  assert.equal(verdict(5, open + "await page.getByRole('listbox', { name: 'Status' }).getByText('Shipped').click();"), 'pass');
  assert.equal(verdict(5, open + "await page.getByRole('listbox').getByRole('option', { name: 'Shipped' }).click();"), 'pass');
  assert.equal(verdict(5, open + "await page.getByRole('option').filter({ hasText: 'Shipped' }).click();"), 'pass');
  assert.match(String(verdict(5, doStep(5).task === 'fix' ? (doStep(5) as DoFix).buggy.code : '')), /that is the line in the output/);
  assert.match(String(verdict(5, open + "await page.getByText('Shipped', { exact: true }).click();")), /does not narrow it here/);
  assert.match(String(verdict(5, open + "await page.getByText('Shipped').first().click();")), /pick by position/);
  assert.match(String(verdict(5, open + "await page.getByRole('option').nth(2).click();")), /pick by position/);
  assert.match(String(verdict(5, "await page.getByRole('button', { name: 'Status' }).selectOption('Shipped');")), /throws on a button/);
});

test('6.6: exactly one choice is correct, and it presses on the field', () => {
  const step = chooseStep(6);
  assert.equal(step.task, 'choose');
  const right = step.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /getByLabel\('Quantity'\)\.press/);
});

test('6.7: hover on Products, then click Laptops, and the near-misses', () => {
  const products = (call: string) => `await page.getByRole('link', { name: 'Products' }).${call};\n`;
  const laptops = "await page.getByRole('link', { name: 'Laptops' }).click();";
  assert.equal(verdict(7, products('hover()') + laptops), 'pass');
  assert.equal(verdict(7, products('click()') + laptops), 'pass');
  assert.equal(verdict(7, "await page.getByText('Products').hover();\nawait page.getByText('Laptops').click();"), 'pass');
  assert.equal(verdict(7, products('hover()') + laptops + "\nawait expect(page).toHaveURL(/#laptops/);"), 'pass');
  assert.match(String(verdict(7, laptops)), /the line the output stopped on/);
  assert.match(String(verdict(7, "await page.getByRole('link', { name: 'Laptops' }).click({ force: true });")), /nothing to force/);
  assert.match(String(verdict(7, 'await page.waitForTimeout(2000);\n' + laptops)), /does not open the menu/);
});

test('6.8: the click goes between the promise and its await', () => {
  const file = "{ name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a real picture') }";
  const click = "await page.getByRole('button', { name: 'Change photo' }).click();";
  assert.equal(
    verdict(8, `const chooserPromise = page.waitForEvent('filechooser');\n${click}\nconst chooser = await chooserPromise;\nawait chooser.setFiles(${file});`),
    'pass',
  );
  assert.equal(
    verdict(8, `const p = page.waitForEvent('filechooser');\n${click}\nconst c = await p;\nawait c.setFiles('tests/me.png');`),
    'pass',
  );
  assert.equal(
    verdict(
      8,
      `const [chooser] = await Promise.all([\n  page.waitForEvent('filechooser'),\n  ${click.replace('await ', '').replace(/;$/, '')},\n]);\nawait chooser.setFiles(${file});`,
    ),
    'pass',
  );
  // the original
  assert.match(String(verdict(8, (doStep(8) as DoFix).buggy.code)), /pauses the test until the dialog opens/);
  // listener after the click
  assert.match(
    String(verdict(8, `${click}\nconst chooser = await page.waitForEvent('filechooser');\nawait chooser.setFiles(${file});`)),
    /comes too late to hear the event/,
  );
  assert.match(
    String(verdict(8, `${click}\nconst chooserPromise = page.waitForEvent('filechooser');\nconst chooser = await chooserPromise;\nawait chooser.setFiles(${file});`)),
    /comes too late to hear the event/,
  );
});

test('6.4: the select found by its role, combobox, also passes', () => {
  assert.equal(verdict(4, "await page.getByRole('combobox', { name: 'Plan' }).selectOption('pro-y');"), 'pass');
  assert.equal(verdict(4, "await page.getByRole('combobox', { name: 'Plan' }).selectOption({ label: 'Pro (annual)' });"), 'pass');
  assert.equal(verdict(4, "await page.getByRole('combobox', { name: 'Plan', exact: true }).selectOption('Pro (annual)');"), 'pass');
  // the wrong option is still caught, whichever locator finds the select
  assert.match(String(verdict(4, "await page.getByRole('combobox', { name: 'Plan' }).selectOption('Pro');")), /start of two labels/);
});
