import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadLesson } from '../src/content/curriculum';
import mod5 from '../src/content/modules/05-assertions';
import { checkCode } from '../src/lesson/validate';
import type { DoFix, Lesson } from '../src/content/types';

const lessons: Lesson[] = await Promise.all(mod5.lessons.map(loadLesson));
const doStep = (n: number) => lessons[n - 1].loop[2] as DoFix;
/** Returns 'pass', or the English "almost" text she would see. */
const verdict = (n: number, input: string) => {
  const r = checkCode(input, doStep(n).check);
  return r.result === 'almost' ? (r.say ?? doStep(n).check.otherwise).en : r.result;
};

test('Module 5 has six lessons, in order', () => {
  assert.deepEqual(
    mod5.lessons.map((l) => l.id),
    [
      'm05-l01-a-test-can-fail',
      'm05-l02-choosing-the-right-one',
      'm05-l03-assertions-on-lists',
      'm05-l04-negation',
      'm05-l05-soft-assertions',
      'm05-l06-beyond-the-dom',
    ],
  );
});

test('5.1: an assertion on the discounted total, and the near-misses', () => {
  const head =
    "await page.getByLabel('Discount code').fill('SAVE5');\nawait page.getByRole('button', { name: 'Apply' }).click();\nconsole.log(await page.getByTestId('total').textContent());\n";
  const total = "await expect(page.getByTestId('total'))";
  assert.equal(verdict(1, head + `${total}.toHaveText('Total: $45.00');`), 'pass');
  assert.equal(verdict(1, head + `${total}.toContainText('$45.00');`), 'pass');
  assert.equal(verdict(1, head + `${total}.toContainText('45.00');`), 'pass');
  assert.equal(verdict(1, head + `${total}.toHaveText(/45\\.00/);`), 'pass');
  assert.equal(verdict(1, head.split('\n').slice(0, 2).join('\n') + `\n${total}.toHaveText('Total: $45.00');`), 'pass');
  // still weak
  assert.match(String(verdict(1, head + `${total}.toBeVisible();`)), /still pass if the discount code did nothing/);
  assert.match(String(verdict(1, head + `${total}.toHaveText('Total: $50.00');`)), /broken app shows now/);
  // the whole text is compared when a string is given
  assert.match(String(verdict(1, head + `${total}.toHaveText('$45.00');`)), /how much of the text/);
  assert.match(String(verdict(1, doStep(1).buggy.code)), /still pass if the discount code did nothing/);
});

test('5.2: exactly one choice is correct, and it names toContainClass', () => {
  const step = lessons[1].loop[2];
  assert.equal(step.task, 'choose');
  if (step.task !== 'choose') return;
  const right = step.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /toContainClass/);
});

test('5.3: one assertion on the whole list, in the page order', () => {
  const list = "page.getByRole('listitem')";
  const names = "['Anu', 'Meena', 'Ravi']";
  assert.equal(verdict(3, `await expect(${list}).toHaveText(${names});`), 'pass');
  assert.equal(verdict(3, `const names = ${names};\nawait expect(${list}).toHaveText(names);`), 'pass');
  assert.equal(verdict(3, `const members = ${list};\nawait expect(members).toHaveText(${names});`), 'pass');
  assert.equal(verdict(3, `const members = ${list};\nconst names = ${names};\nawait expect(members).toHaveText(names);`), 'pass');
  assert.equal(verdict(3, `await expect(${list}).toHaveCount(3);\nawait expect(${list}).toHaveText(${names});`), 'pass');
  assert.equal(verdict(3, `await expect(${list}).toContainText(${names});`), 'pass');
  // the loop is still there
  assert.match(String(verdict(3, doStep(3).buggy.code)), /loop is still there/);
  // the teammate's order is kept
  assert.match(String(verdict(3, `await expect(${list}).toHaveText(['Anu', 'Ravi', 'Meena']);`)), /order in the array/);
  assert.match(String(verdict(3, `const names = ['Anu', 'Ravi', 'Meena'];\nawait expect(${list}).toHaveText(names);`)), /order in the array/);
  // a count alone
  assert.match(String(verdict(3, `await expect(${list}).toHaveCount(3);`)), /how many, and not who/);
  // no await
  assert.match(String(verdict(3, `expect(${list}).toHaveText(${names});`)), /missing something from Lesson 3/);
});

test('5.4: a hanging save is caught by the Saved message, or by the id the page really has', () => {
  const click = "await page.getByRole('button', { name: 'Save' }).click();\n";
  const log = "console.log(await page.locator('body').innerText());";
  assert.equal(verdict(4, click + "await expect(page.getByRole('status')).toHaveText('Saved');\n" + log), 'pass');
  assert.equal(verdict(4, click + "await expect(page.getByRole('status')).toHaveText('Saved');"), 'pass');
  assert.equal(verdict(4, click + "await expect(page.getByRole('status')).toContainText('Saved');"), 'pass');
  assert.equal(verdict(4, click + "await expect(page.getByText('Saved')).toBeVisible();"), 'pass');
  assert.equal(
    verdict(4, click + "await expect(page.getByTestId('loading')).toBeHidden();\nawait expect(page.getByRole('status')).toHaveText('Saved');"),
    'pass',
  );
  assert.equal(verdict(4, click + "await expect(page.getByTestId('loading')).toBeHidden();\n" + log), 'pass');
  assert.equal(verdict(4, click + "await expect(page.getByTestId('loading')).not.toBeVisible();"), 'pass');
  // the original typo, and another absence check
  assert.match(String(verdict(4, doStep(4).buggy.code)), /Is anything on it called `spinner`/);
  assert.match(String(verdict(4, click + "await expect(page.getByTestId('loading')).not.toHaveText('Saving...');")), /needs something to read/);
  assert.match(String(verdict(4, click + "await expect(page.getByTestId('spinner')).toHaveCount(0);")), /Is anything on it called/);
  assert.match(String(verdict(4, click + "await expect(page.getByTestId('loader')).toHaveCount(0);")), /another absence check/);
});

test('5.5: the sign-in is the gate, and the two data lines stay soft', () => {
  const head = "await page.getByLabel('Password').fill('guess');\nawait page.getByRole('button', { name: 'Sign in' }).click();\n";
  const heading = "await expect(page.getByRole('heading', { name: 'Welcome, Anu' })).toBeVisible();\n";
  const facts = "await expect.soft(page.getByTestId('balance')).toHaveText('$120.00');\nawait expect.soft(page.getByTestId('plan')).toHaveText('Pro');";
  assert.equal(verdict(5, head + heading + facts), 'pass');
  assert.match(String(verdict(5, doStep(5).buggy.code)), /look at the heading line/);
  assert.match(
    String(verdict(5, head + heading + facts.replace(/expect\.soft/g, 'expect'))),
    /two stay soft|those two stay soft/,
  );
  assert.match(String(verdict(5, head.replace("'guess'", "'secret'") + heading + facts)), /does not accept the password/);
});

test('5.6: the click and the look are retried together, with both timeouts', () => {
  const click = "await page.getByRole('button', { name: 'Refresh' }).click();";
  const look = (opt = ", { timeout: 500 }") => `await expect(page.getByTestId('status')).toHaveText('Done'${opt});`;
  const wrap = (inner: string, opt = '{ timeout: 10_000 }') => `await expect(async () => {\n  ${inner}\n}).toPass(${opt});`;
  assert.equal(verdict(6, wrap(`${click}\n  ${look()}`)), 'pass');
  assert.equal(verdict(6, wrap(`${click}\n  ${look()}`, '{ timeout: 10000 }')), 'pass');
  assert.equal(verdict(6, wrap(`${click}\n  ${look(', { timeout: 300 }')}`)), 'pass');
  assert.match(String(verdict(6, doStep(6).buggy.code)), /already retried for the whole 5 seconds/);
  assert.match(String(verdict(6, wrap(`${click}\n  ${look('')}`))), /how long this takes/);
  assert.match(String(verdict(6, wrap(`${click}\n  ${look()}`, ''))), /30 seconds/);
  assert.match(String(verdict(6, `await page.waitForTimeout(3000);\n${click}\n${look('')}`)), /already retried|pause/);
});

test('5.1: toContainText with the whole "Total: $45.00" also passes', () => {
  const head =
    "await page.getByLabel('Discount code').fill('SAVE5');\nawait page.getByRole('button', { name: 'Apply' }).click();\n";
  const total = "await expect(page.getByTestId('total'))";
  assert.equal(verdict(1, head + `${total}.toContainText('Total: $45.00');`), 'pass');
  assert.equal(verdict(1, head + `${total}.toContainText(/Total: \\$45\\.00/);`), 'pass');
  // the bare amount was already fine, and still is
  assert.equal(verdict(1, head + `${total}.toContainText('$45.00');`), 'pass');
  assert.equal(verdict(1, head + `${total}.toContainText('45.00');`), 'pass');
  // the broken total is still caught
  assert.match(String(verdict(1, head + `${total}.toContainText('Total: $50.00');`)), /broken app shows now/);
});

test('5.4: an absence check on the real id may come before OR after the Saved assertion', () => {
  const click = "await page.getByRole('button', { name: 'Save' }).click();\n";
  const log = "console.log(await page.locator('body').innerText());";
  const saved = "await expect(page.getByRole('status')).toHaveText('Saved');";
  const loading = "await expect(page.getByTestId('loading')).toBeHidden();";
  assert.equal(verdict(4, click + saved + '\n' + loading), 'pass');
  assert.equal(verdict(4, click + saved + '\n' + loading + '\n' + log), 'pass');
  assert.equal(verdict(4, click + saved + '\n' + log + '\n' + loading), 'pass');
  assert.equal(verdict(4, click + "await expect(page.getByText('Saved')).toBeVisible();\nawait expect(page.getByTestId('loading')).not.toBeVisible();"), 'pass');
  assert.equal(verdict(4, click + loading + '\n' + saved), 'pass');
  // the buggy answer, and an absence check alone on the old id, still fail
  assert.match(String(verdict(4, doStep(4).buggy.code)), /Is anything on it called `spinner`/);
  assert.match(String(verdict(4, click + "await expect(page.getByTestId('spinner')).toBeHidden();")), /Is anything on it called `spinner`/);
});

test('5.6: any look of a second or less passes, short ones included', () => {
  const click = "await page.getByRole('button', { name: 'Refresh' }).click();";
  const look = (ms: string) => `await expect(page.getByTestId('status')).toHaveText('Done', { timeout: ${ms} });`;
  const wrap = (inner: string) => `await expect(async () => {\n  ${inner}\n}).toPass({ timeout: 10_000 });`;
  for (const ms of ['50', '99', '250', '500', '1000']) assert.equal(verdict(6, wrap(`${click}\n  ${look(ms)}`)), 'pass', ms);
  assert.match(String(verdict(6, doStep(6).buggy.code)), /already retried for the whole 5 seconds/);
});
