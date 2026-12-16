import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadLesson } from '../src/content/curriculum';
import mod10 from '../src/content/modules/10-page-object-model';
import * as out from '../src/content/modules/10-page-object-model/real-output';
import * as specs from '../src/content/modules/10-page-object-model/specs';
import { checkCode } from '../src/lesson/validate';
import type { DoChoose, DoFix, DoWrite, Lesson, RealTaskStep } from '../src/content/types';

const lessons: Lesson[] = await Promise.all(mod10.lessons.map(loadLesson));
const doStep = (n: number) => lessons[n - 1].loop[2] as DoFix | DoWrite;
const chooseStep = (n: number) => lessons[n - 1].loop[2] as DoChoose;
const realTask = (n: number) => lessons[n - 1].loop[4] as RealTaskStep;
/** Returns 'pass', or the English "almost" text she would see. */
const verdict = (n: number, input: string) => {
  const step = doStep(n);
  const r = checkCode(input, step.check);
  return r.result === 'almost' ? (r.say ?? step.check.otherwise).en : r.result;
};

test('Module 10 has five lessons, in order', () => {
  assert.equal(mod10.number, 10);
  assert.equal(mod10.title.en, 'Page Object Model');
  assert.deepEqual(
    mod10.lessons.map((l) => l.id),
    [
      'm10-l01-why-page-objects',
      'm10-l02-writing-a-page-object',
      'm10-l03-component-objects',
      'm10-l04-pom-done-badly',
      'm10-l05-fixtures-and-page-objects',
    ],
  );
});

test('Module 10 varies its Do steps: choose, write and fix all appear, and no two neighbours match', () => {
  const kinds = lessons.map((l) => (l.loop[2] as { task: string }).task);
  assert.deepEqual(kinds, ['choose', 'write', 'fix', 'choose', 'write']);
});

/* ---------- 10.1 and 10.4: one right answer each ---------- */

test('10.1: exactly one reply is correct, and it says a locator is a stored recipe', () => {
  const right = chooseStep(1).options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /stores how to find the element/);
});

test('10.4: exactly one change is correct, and it takes the expect out of signIn', () => {
  const right = chooseStep(4).options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /Take the `expect` out of `signIn`/);
});

/* ---------- 10.2: signIn that hands back the dashboard ---------- */

const signIn = (body: string, head = 'async signIn(email: string, password: string): Promise<DashboardPage> {') =>
  `${head}\n${body}\n}`;
const fillEmail = '  await this.email.fill(email);';
const fillPassword = '  await this.password.fill(password);';
const click = '  await this.submit.click();';
const give = '  return new DashboardPage(this.page);';

test('10.2: fill, fill, click, return: written any of the ways that work', () => {
  assert.equal(verdict(2, signIn(`${fillEmail}\n${fillPassword}\n${click}\n${give}`)), 'pass');
  assert.equal(verdict(2, signIn(`${fillPassword}\n${fillEmail}\n${click}\n${give}`)), 'pass');
  assert.equal(verdict(2, signIn(`  await this.email.fill(user);\n  await this.password.fill(pass);\n${click}\n${give}`, 'async signIn(user, pass) {')), 'pass');
  assert.equal(verdict(2, signIn(`${fillEmail}\n${fillPassword}\n${click}\n${give}`, 'async signIn(email: string, password: string) {')), 'pass');
});

test('10.2: each near-miss gets its own pointer', () => {
  assert.match(verdict(2, signIn(`${fillEmail}\n${fillPassword}\n${click}`)), /has to `return` the next page object/);
  assert.match(verdict(2, signIn(`${fillEmail}\n${fillPassword}\n${click}\n  return this;`)), /`this` is still the `LoginPage`/);
  assert.match(verdict(2, signIn(`${fillEmail}\n${fillPassword}\n${click}\n  return new DashboardPage(page);`)), /`this\.page`/);
  assert.match(verdict(2, signIn(`${fillEmail}\n${fillPassword}\n${click}\n  return new DashboardPage();`)), /needs the `page` it will use/);
  assert.match(verdict(2, signIn(`${fillEmail}\n${fillPassword}\n${give}\n${click}`)), /look at the order/);
  assert.match(verdict(2, signIn(`  this.email.fill(email);\n${fillPassword}\n${click}\n${give}`)), /every step needs `await`/);
  assert.match(verdict(2, signIn(`${fillEmail}\n${fillPassword}\n${give}`)), /nothing clicks Sign in/);
  assert.match(verdict(2, signIn(`${fillEmail}\n${click}\n${give}`)), /both boxes need filling/);
  assert.match(verdict(2, signIn(`${fillEmail}\n${fillPassword}\n${click}\n  await expect(this.page).toHaveURL('/dashboard');\n${give}`)), /leave the `expect` out/);
});

/* ---------- 10.3: two grids, one root ---------- */

const wiring = (open: string, shipped: string) =>
  `export class OrdersPage {\n  constructor(page: Page) {\n    this.openOrders = new DataGrid(${open});\n    this.shippedOrders = new DataGrid(${shipped});\n  }\n}`;
const open = "page.getByRole('table', { name: 'Open orders' })";
const shipped = "page.getByRole('table', { name: 'Shipped orders' })";

test('10.3: the starting code does not pass, and each way of naming the tables does', () => {
  assert.match(verdict(3, (doStep(3) as DoFix).buggy.code), /both grids still start from every table/);
  assert.equal(verdict(3, wiring(open, shipped)), 'pass');
  assert.equal(verdict(3, wiring("page.getByLabel('Open orders')", "page.getByLabel('Shipped orders')")), 'pass');
  assert.equal(verdict(3, wiring("page.getByRole('table', { name: /open/i })", "page.getByRole('table', { name: /shipped/i })")), 'pass');
  assert.equal(verdict(3, wiring("page.getByRole('table', { name: 'Open orders', exact: true })", shipped)), 'pass');
  assert.equal(verdict(3, wiring("page.locator('table[aria-label=\"Open orders\"]')", "page.locator('#shipped')")), 'pass');
  // a position that picks the same table also works, and is not turned away
  assert.equal(verdict(3, wiring("page.getByRole('table').first()", "page.getByRole('table').last()")), 'pass');
  assert.equal(verdict(3, wiring("page.getByRole('table').nth(0)", "page.getByRole('table').nth(1)")), 'pass');
});

test('10.3: the near-misses', () => {
  assert.match(verdict(3, wiring(open, "page.getByRole('table')")), /the other still points at every table/);
  assert.match(verdict(3, wiring("page.getByRole('table')", shipped)), /the other still points at every table/);
  assert.match(verdict(3, wiring("page.getByRole('table').last()", "page.getByRole('table').first()")), /look at which table each grid is given/);
  assert.match(verdict(3, wiring(open, "page.getByRole('table', { name: 'Open orders' })")), /look at this part again/);
});

/* ---------- 10.5: the ordersPage fixture ---------- */

const fixture = (head: string, body: string) => `ordersPage: ${head} => {\n${body}\n},`;
const build = '  const ordersPage = new OrdersPage(page);';
const goto = '  await ordersPage.goto();';
const use = '  await use(ordersPage);';

test('10.5: ask for page and order, build, goto, hand over: written any of the ways that work', () => {
  assert.equal(verdict(5, fixture('async ({ page, order }, use)', `${build}\n${goto}\n${use}`)), 'pass');
  assert.equal(verdict(5, fixture('async ({ order, page }, use)', `${build}\n${goto}\n${use}`)), 'pass');
  assert.equal(verdict(5, fixture('async ({page, order}, use)', `  const op = new OrdersPage(page);\n  await op.goto();\n  await use(op);`)), 'pass');
});

test('10.5: each near-miss gets its own pointer', () => {
  assert.match(verdict(5, fixture('async ({ page }, use)', `${build}\n${goto}\n${use}`)), /nothing here asks for `order`/);
  assert.match(verdict(5, fixture('async ({ order }, use)', `${build}\n${goto}\n${use}`)), /ask for `page` as well/);
  assert.match(verdict(5, fixture('async ({ page, order }, use)', `${goto}\n${use}`)), /build the page object/);
  assert.match(verdict(5, fixture('async ({ page, order }, use)', `  const ordersPage = new OrdersPage();\n${goto}\n${use}`)), /Pass the `page`/);
  assert.match(verdict(5, fixture('async ({ page, order }, use)', `${build}\n${use}`)), /already open/);
  assert.match(verdict(5, fixture('async ({ page, order }, use)', `${build}\n${use}\n${goto}`)), /look at the order/);
  assert.match(verdict(5, fixture('async ({ page, order }, use)', `${build}\n  ordersPage.goto();\n${use}`)), /both need `await`/);
});

/* ---------- The files in specs.ts hold the answers the Do steps ask for ---------- */

test('the real-task files contain what the Do steps ask her to write', () => {
  const answer = (n: number) => (doStep(n).hints[2] as { code: string }).code;
  const indented = answer(2).split('\n').map((l) => '  ' + l).join('\n'); // the method sits inside a class
  assert.ok(specs.pagesFileV1.includes(indented), 'signIn in pages.ts');
  assert.ok(specs.pagesFileV2.includes("new DataGrid(page.getByRole('table', { name: 'Open orders' }))"));
  assert.ok(specs.pagesFileV2.includes("new DataGrid(page.getByRole('table', { name: 'Shipped orders' }))"));
  const inExtend = answer(5).split('\n').map((l) => '  ' + l).join('\n'); // the fixture sits inside base.extend({ … })
  assert.ok(specs.fixturesFile.includes(inExtend), 'ordersPage in fixtures.ts');
});

/* ---------- The captured output is what the lessons say it is ---------- */

test('every message a Predict reveal quotes is in the captured output', () => {
  assert.match(out.lazyResult, /both locators built\nheading found\n/);
  assert.match(out.lazyResult, /TimeoutError: locator\.click: Timeout 3000ms exceeded\./);
  assert.match(out.lazyResult, /waiting for getByRole\('button', \{ name: 'Export' \}\)/);
  assert.match(out.missingReturnResult, /TypeError: Cannot read properties of undefined \(reading 'heading'\)/);
  assert.match(out.missingReturnResult, /> 28 \|   await expect\(orders\.heading\)/);
  assert.match(out.navRenamedResult, /waiting for getByRole\('navigation', \{ name: 'Main' \}\)\.getByRole\('link', \{ name: 'Orders' \}\)/);
  assert.match(out.navRenamedResult, /at NavBar\.goTo/);
  assert.match(out.navRenamedResult, /2 passed/);
  assert.match(out.buriedResult, /✓  1 .*signs in/);
  assert.match(out.buriedResult, /✘  2 .*a refused password shows an error/);
  assert.match(out.buriedResult, /Error: element\(s\) not found/);
  assert.match(out.buriedResult, /at LoginPage\.signIn/);
  assert.match(out.orderOfResult, /✘  1 .*A: asks for ordersPage, then order/);
  assert.match(out.orderOfResult, /✓  2 .*B: asks for order, then ordersPage/);
  assert.match(out.orderOfResult, /Expected: "Meena"\nTimeout: 1000ms\nError: element\(s\) not found/);
});

test('the real-task outputs show what her files give her', () => {
  assert.match(out.signInPassed, /1 passed/);
  assert.match(out.renamedResult, /waiting for getByRole\('button', \{ name: 'Sign in' \}\)/);
  assert.match(out.renamedResult, /at LoginPage\.signIn/);
  assert.match(out.ordersPassed, /3 passed/);
  assert.match(out.wiringResult, /Expected: 3\nReceived: 5/);
  assert.match(out.buriedFixed, /2 passed/);
  assert.match(out.fixturesPassed, /3 passed/);
  assert.match(out.noDependencyResult, /✘  1 .*the new order is in the open grid/);
  assert.match(out.noDependencyResult, /2 passed/);
});

test('no captured block carries a path from the machine that made it', () => {
  for (const [name, text] of Object.entries(out)) {
    assert.doesNotMatch(String(text), /Prashanth|AppData|scratchpad|Error Context/, name);
  }
});

test('the specs say what the lessons say about the shop and its config', () => {
  assert.match(specs.pomConfig, /workers: 1/);
  assert.match(specs.pomConfig, /actionTimeout: 3000/);
  assert.match(specs.pomConfig, /expect: \{ timeout: 3000 \}/);
  assert.match(specs.pomConfig, /webServer/);
  assert.match(specs.shopServer, /listen\(4300\)/);
  assert.equal(specs.fixturesSpecSwapped.includes('{ order, ordersPage }'), true);
});

test('every lesson ends in a real task whose first step pastes a file that is in specs.ts', () => {
  const pasted = lessons.map((_, i) => realTask(i + 1).steps[0].code?.code);
  assert.deepEqual(pasted, [specs.shopServer, specs.pagesFileV1, specs.componentsFile, specs.buriedSpec, specs.fixturesFile]);
});

test('the module teaches composition over inheritance, in so many words', () => {
  const text = (n: number) => JSON.stringify(lessons[n - 1].loop);
  for (const n of [3, 4, 5]) assert.match(text(n), /composition|composes/, `lesson ${n}`);
  assert.match(text(4), /extends/);
  assert.match(text(5), /BaseTest/);
});

test('every run command in a real task points at the module\'s own config', () => {
  for (let n = 1; n <= 5; n++)
    for (const step of realTask(n).steps)
      if (step.command?.startsWith('npx playwright test'))
        assert.match(step.command, /--config=playwright\.pom\.config\.ts/, `lesson ${n}: ${step.command}`);
});

test('10.3: a part of the accessible name, such as Open and Shipped, also passes', () => {
  assert.equal(verdict(3, wiring("page.getByRole('table', { name: 'Open' })", "page.getByRole('table', { name: 'Shipped' })")), 'pass');
  assert.equal(verdict(3, wiring("page.getByRole('table', { name: 'open' })", "page.getByRole('table', { name: 'shipped orders' })")), 'pass');
  assert.equal(verdict(3, wiring("page.getByLabel('Open')", "page.getByLabel('Shipped')")), 'pass');
  // the two grids crossed over, or one left on every table, are still caught
  assert.notEqual(verdict(3, wiring("page.getByRole('table', { name: 'Shipped' })", "page.getByRole('table', { name: 'Open' })")), 'pass');
  assert.match(verdict(3, wiring("page.getByRole('table', { name: 'Open' })", "page.getByRole('table')")), /the other still points at every table/);
});

test('10.5: order renamed so the unused parameter is marked, as in { page, order: _order }, also passes', () => {
  assert.equal(verdict(5, fixture('async ({ page, order: _order }, use)', `${build}\n${goto}\n${use}`)), 'pass');
  assert.equal(verdict(5, fixture('async ({ order: _order, page }, use)', `${build}\n${goto}\n${use}`)), 'pass');
  assert.equal(verdict(5, fixture('async ({ page, order:_ }, use)', `${build}\n${goto}\n${use}`)), 'pass');
  // leaving order out is still pointed out
  assert.match(verdict(5, fixture('async ({ page }, use)', `${build}\n${goto}\n${use}`)), /nothing here asks for `order`/);
});
