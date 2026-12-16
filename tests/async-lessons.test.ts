import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadLesson } from '../src/content/curriculum';
import mod4 from '../src/content/modules/04-async-auto-waiting';
import { checkCode } from '../src/lesson/validate';
import type { DoFix, Lesson } from '../src/content/types';

const lessons: Lesson[] = await Promise.all(mod4.lessons.map(loadLesson));
const doStep = (n: number) => lessons[n - 1].loop[2] as DoFix;
/** Returns 'pass', or the English "almost" text she would see. */
const verdict = (n: number, input: string) => {
  const r = checkCode(input, doStep(n).check);
  return r.result === 'almost' ? (r.say ?? doStep(n).check.otherwise).en : r.result;
};

test('Module 4 has five lessons, in order', () => {
  assert.deepEqual(
    mod4.lessons.map((l) => l.id),
    ['m04-l01-why-async-exists', 'm04-l02-what-await-does', 'm04-l03-missing-awaits', 'm04-l04-auto-waiting', 'm04-l05-snapshot-reads'],
  );
});

test('4.1: a Promise printed where a value was wanted, three valid ways to fix it', () => {
  assert.equal(verdict(1, "const title = await page.title();\nconsole.log('Title is', title);"), 'pass');
  assert.equal(verdict(1, "const title = page.title();\nconsole.log('Title is', await title);"), 'pass');
  assert.equal(verdict(1, "console.log('Title is', await page.title());"), 'pass');
  assert.match(String(verdict(1, "const title = page.title();\nawait console.log('Title is', title);")), /goes on the thing that returns/);
  assert.match(String(verdict(1, doStep(1).buggy.code)), /Promise \{ <pending> \}/);
});

test('4.2: the popup listener starts before the click, and is awaited after it', () => {
  const click = "page.getByRole('link', { name: 'Terms' }).click()";
  assert.equal(
    verdict(2, `const popupPromise = page.waitForEvent('popup');\nawait ${click};\nconst popup = await popupPromise;\nawait expect(popup).toHaveURL(/terms/);`),
    'pass',
  );
  assert.equal(
    verdict(2, `const [popup] = await Promise.all([\n  page.waitForEvent('popup'),\n  ${click},\n]);\nawait expect(popup).toHaveURL(/terms/);`),
    'pass',
  );
  assert.equal(
    verdict(2, `const [, popup] = await Promise.all([${click}, page.waitForEvent('popup')]);\nawait expect(popup).toHaveURL(/terms/);`),
    'pass',
  );
  // waiting before the click can never finish
  assert.match(
    String(verdict(2, `const popup = await page.waitForEvent('popup');\nawait ${click};\nawait expect(popup).toHaveURL(/terms/);`)),
    /wait forever/,
  );
  // the buggy order
  assert.match(String(verdict(2, doStep(2).buggy.code)), /only hears events that happen after it starts/);
});

test('4.3: both awaits are needed, and the locator lines must not get one', () => {
  const lines = (goto: string, click: string, heading = "const heading = page.getByRole('heading', { name: 'Dashboard' });") =>
    [goto, heading, 'await expect(heading).toBeVisible();', "const refresh = page.getByRole('button', { name: 'Refresh' });", click].join('\n');
  const g = "await page.goto('http://example.test/app');";
  assert.equal(verdict(3, lines(g, 'await refresh.click();')), 'pass');
  assert.match(String(verdict(3, lines("page.goto('http://example.test/app');", 'await refresh.click();'))), /error points at the `expect`/);
  assert.match(String(verdict(3, lines(g, 'refresh.click();'))), /last line/);
  assert.match(
    String(verdict(3, lines(g, 'await refresh.click();', "const heading = await page.getByRole('heading', { name: 'Dashboard' });"))),
    /Nothing is looked up when a locator is made/,
  );
});

test('4.5: a retrying count, and the near-misses', () => {
  const head = "await page.getByRole('button', { name: 'Search' }).click();\nconst rows = page.getByRole('row');\n";
  assert.equal(verdict(5, head + 'await expect(rows).toHaveCount(4);'), 'pass');
  assert.equal(verdict(5, head + "await expect(page.getByRole('row')).toHaveCount(4);"), 'pass');
  assert.equal(verdict(5, "await page.getByRole('button', { name: 'Search' }).click();\nawait expect(page.getByRole('row')).toHaveCount(4);"), 'pass');
  assert.match(String(verdict(5, head + 'expect(rows).toHaveCount(4);')), /missing something from Lesson 3/);
  assert.match(String(verdict(5, head + 'expect(await rows.count()).toBe(4);')), /reads the table once/);
  assert.match(String(verdict(5, head + 'await expect(rows).toHaveCount(3);')), /header row/);
  assert.match(String(verdict(5, head + 'await page.waitForTimeout(1000);\nexpect(await rows.count()).toBe(4);')), /reads the table once|pause/);
});

test('4.4: exactly one choice is correct, and it names the stable check', () => {
  const step = lessons[3].loop[2];
  assert.equal(step.task, 'choose');
  if (step.task !== 'choose') return;
  const right = step.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /stable/);
});

/* Blank lines between statements (phone keyboards, a habit of spacing code out) do not reject a correct fix. */
test('4.1, 4.2, 4.3, 4.5: a blank line between the lines of a correct fix still passes', () => {
  assert.equal(verdict(1, "const title = await page.title();\n\nconsole.log('Title is', title);"), 'pass');
  assert.equal(verdict(1, "const title = page.title();\n  \nconsole.log('Title is', await title);"), 'pass');
  const click = "page.getByRole('link', { name: 'Terms' }).click()";
  assert.equal(
    verdict(2, `const popupPromise = page.waitForEvent('popup');\n\nawait ${click};\n\nconst popup = await popupPromise;\n\nawait expect(popup).toHaveURL(/terms/);`),
    'pass',
  );
  assert.equal(
    verdict(2, `const [popup] = await Promise.all([page.waitForEvent('popup'), ${click}]);\n\nawait expect(popup).toHaveURL(/terms/);`),
    'pass',
  );
  assert.equal(
    verdict(2, `const [, popup] = await Promise.all([${click}, page.waitForEvent('popup')]);\n\n\nawait expect(popup).toHaveURL(/terms/);`),
    'pass',
  );
  assert.equal(
    verdict(
      3,
      "await page.goto('http://example.test/app');\n\nconst heading = page.getByRole('heading', { name: 'Dashboard' });\nawait expect(heading).toBeVisible();\n\nconst refresh = page.getByRole('button', { name: 'Refresh' });\n\nawait refresh.click();",
    ),
    'pass',
  );
  const search = "await page.getByRole('button', { name: 'Search' }).click();";
  assert.equal(verdict(5, `${search}\n\nconst rows = page.getByRole('row');\n\nawait expect(rows).toHaveCount(4);`), 'pass');
  assert.equal(verdict(5, `${search}\n\nconst rows = page.getByRole('row');\nawait expect(page.getByRole('row')).toHaveCount(4);`), 'pass');
  assert.equal(verdict(5, `${search}\n\nawait expect(page.getByRole('row')).toHaveCount(4);`), 'pass');
  // the bugs are still caught with blank lines around them
  assert.match(String(verdict(1, "const title = page.title();\n\nconsole.log('Title is', title);")), /Promise \{ <pending> \}/);
  assert.match(String(verdict(3, "page.goto('http://example.test/app');\n\nconst heading = page.getByRole('heading', { name: 'Dashboard' });\nawait expect(heading).toBeVisible();\nconst refresh = page.getByRole('button', { name: 'Refresh' });\nawait refresh.click();")), /error points at the `expect`/);
  assert.match(String(verdict(5, `${search}\n\nconst rows = page.getByRole('row');\n\nexpect(await rows.count()).toBe(4);`)), /reads the table once/);
});
