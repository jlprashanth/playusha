import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadLesson } from '../src/content/curriculum';
import mod9 from '../src/content/modules/09-structure-fixtures';
import * as out from '../src/content/modules/09-structure-fixtures/real-output';
import * as specs from '../src/content/modules/09-structure-fixtures/specs';
import { checkCode } from '../src/lesson/validate';
import type { DoChoose, DoFix, DoWrite, Lesson, RealTaskStep } from '../src/content/types';

const lessons: Lesson[] = await Promise.all(mod9.lessons.map(loadLesson));
const doStep = (n: number) => lessons[n - 1].loop[2] as DoFix | DoWrite;
const chooseStep = (n: number) => lessons[n - 1].loop[2] as DoChoose;
const realTask = (n: number) => lessons[n - 1].loop[4] as RealTaskStep;
/** Returns 'pass', or the English "almost" text she would see. */
const verdict = (n: number, input: string) => {
  const step = doStep(n);
  const r = checkCode(input, step.check);
  return r.result === 'almost' ? (r.say ?? step.check.otherwise).en : r.result;
};

test('Module 9 has seven lessons, in order', () => {
  assert.equal(mod9.number, 9);
  assert.equal(mod9.title.en, 'Test structure and fixtures');
  assert.deepEqual(
    mod9.lessons.map((l) => l.id),
    [
      'm09-l01-describe-and-hooks',
      'm09-l02-built-in-fixtures',
      'm09-l07-first-fixture',
      'm09-l03-test-extend',
      'm09-l04-fixture-scope',
      'm09-l05-parallel-projects-retries',
      'm09-l06-storage-state',
    ],
  );
});

test('Module 9 varies its Do steps: fix, choose and write all appear, and no two neighbours match', () => {
  const kinds = lessons.map((l) => (l.loop[2] as { task: string }).task);
  assert.deepEqual(kinds, ['fix', 'choose', 'fix', 'write', 'choose', 'write', 'fix']);
});

/* ---------- 9.1: a beforeAll that makes the same user in every worker ---------- */

const hook = (head: string, body: string) => `test.beforeAll(${head} => {\n  ${body}\n});`;

test('9.1: an email that differs per worker or per test passes, written any of the ways that work', () => {
  assert.equal(verdict(1, hook('async ({}, workerInfo)', 'createUser(`qa-${workerInfo.workerIndex}@example.com`);')), 'pass');
  assert.equal(verdict(1, hook('async ({}, info)', 'createUser(`qa-${info.parallelIndex}@example.com`);')), 'pass');
  assert.equal(verdict(1, hook('async ({ browser }, workerInfo)', "createUser('qa-' + workerInfo.workerIndex + '@example.com');")), 'pass');
  assert.equal(verdict(1, hook('async ()', 'createUser(`qa-${test.info().workerIndex}@example.com`);')), 'pass');
  assert.equal(verdict(1, hook('async ()', 'createUser(`qa-${process.env.TEST_WORKER_INDEX}@example.com`);')), 'pass');
  assert.equal(verdict(1, hook('async ()', 'createUser(`qa-${randomUUID()}@example.com`);')), 'pass');
  assert.equal(verdict(1, `test.beforeEach(async ({}, testInfo) => {\n  createUser(\`qa-\${testInfo.testId}@example.com\`);\n});`), 'pass');
});

test('9.1: the starting code, and the near-misses', () => {
  assert.match(String(verdict(1, (doStep(1) as DoFix).buggy.code)), /A fixed string is the same in every worker/);
  assert.match(String(verdict(1, hook('async ()', 'createUser(`qa-${workerInfo.workerIndex}@example.com`);'))), /second one has to be named/);
  assert.match(String(verdict(1, hook('async ({}, workerInfo)', "createUser('qa@example.com');"))), /A fixed string/);
  assert.match(String(verdict(1, "test.describe.configure({ mode: 'serial' });\n" + hook('async ()', "createUser('qa@example.com');"))), /one worker would hide this/i);
  assert.match(String(verdict(1, hook('async ()', 'createUser(email);'))), /look at this part again/);
});

/* ---------- 9.2 and 9.5: one right answer each ---------- */

test('9.2: exactly one choice is correct, and it asks for browser', () => {
  const step = chooseStep(2);
  assert.equal(step.task, 'choose');
  const right = step.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /\{ browser \}/);
});

test('9.5: exactly one choice is correct, and it is the one that is read-only', () => {
  const step = chooseStep(5);
  const right = step.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /priceList/);
});

/* ---------- 9.3: a cart that is filled before use(), not after ---------- */

const cart = (inner: string) => `cart: async ({}, use) => {\n${inner}\n},`;
const made = "  const items: string[] = [];";
const fill = "  items.push('pen');";
const hand = '  await use(items);';

test('9.3: made, filled, then handed over: written any of the ways that work', () => {
  assert.equal(verdict(3, cart(`${made}\n${fill}\n${hand}`)), 'pass');
  assert.equal(verdict(3, cart(`  let list: string[] = [];\n  list.push('pen');\n  await use(list);`)), 'pass');
  assert.equal(verdict(3, cart(`  const items = ['pen'];\n${hand}`)), 'pass');
  assert.equal(verdict(3, cart(`  await use(['pen']);`)), 'pass');
});

test('9.3: the starting code, and the near-misses', () => {
  assert.match(String(verdict(3, (doStep(3) as DoFix).buggy.code)), /where the `push` sits/);
  assert.match(String(verdict(3, cart(`${made}\n${fill}`))), /calling `use\(…\)`/);
  assert.match(String(verdict(3, cart(`${made}\n${fill}\n  return items;`))), /a `return` does not do that/);
  assert.match(String(verdict(3, cart(`${made}\n${fill}\n  use(items);`))), /`use` needs `await`/);
  assert.match(String(verdict(3, cart(`${made}\n${hand}`))), /put it there/);
  assert.match(String(verdict(3, cart(`${made}\n${fill}\n  await use([]);`))), /look at this part again/);
});

test('9.3: the buggy code really leaves the cart empty, and the captured output says so', () => {
  assert.ok(specs.cartSpec.includes("await use(items);\n    items.push('pen');"));
  assert.match(out.cartResult, /\+ Array \[\]/);
  assert.match(out.cartResult, /expect\(cart\)\.toEqual\(\['pen'\]\)/);
});

/* ---------- 9.4: a scratch fixture, with the removal after use ---------- */

const scratch = (inner: string) => `scratch: async ({}, use) => {\n${inner}\n},`;
const make = "  const dir = await mkdtemp(join(tmpdir(), 'pw-'));";
const give = '  await use(dir);';
const remove = '  await rm(dir, { recursive: true, force: true });';

test('9.4: make, hand over, remove: written any of the ways that work', () => {
  assert.equal(verdict(4, scratch(`${make}\n${give}\n${remove}`)), 'pass');
  assert.equal(verdict(4, scratch(`${make}\n  try {\n  await use(dir);\n  } finally {\n${remove}\n  }`)), 'pass');
  assert.equal(verdict(4, scratch(`  const folder = await mkdtemp(join(tmpdir(), 'x-'));\n  await use(folder);\n  await rm(folder, { recursive: true });`)), 'pass');
  assert.equal(verdict(4, scratch(`  const dir = mkdtempSync(join(tmpdir(), 'pw-'));\n  await use(dir);\n  rmSync(dir, { recursive: true, force: true });`)), 'pass');
});

test('9.4: the near-misses each get a specific pointer', () => {
  assert.match(String(verdict(4, scratch(`${make}\n${remove}\n${give}`))), /where the removal sits/);
  assert.match(String(verdict(4, scratch(`${make}\n  use(dir);\n${remove}`))), /needs `await`/);
  assert.match(String(verdict(4, scratch(`${make}\n${give}`))), /nothing removes the folder/i);
  assert.match(String(verdict(4, scratch(`${make}\n${remove}`))), /hand the folder to the test/);
  assert.match(String(verdict(4, scratch(`  const dir = 'pw-1';\n${give}\n${remove}`))), /made first/);
  assert.match(String(verdict(4, scratch(`${make}\n  await use('other');\n${remove}`))), /look at this part again/);
});

/* ---------- 9.6: two config lines for CI ---------- */

test('9.6: one retry and four workers on CI, nothing special locally', () => {
  const ok = 'retries: process.env.CI ? 1 : 0,\nworkers: process.env.CI ? 4 : undefined,';
  assert.equal(verdict(6, ok), 'pass');
  assert.equal(verdict(6, 'workers: process.env.CI ? 4 : undefined,\nretries: process.env.CI ? 1 : 0,'), 'pass');
  assert.equal(verdict(6, 'retries: !!process.env.CI ? 1 : 0\nworkers: !!process.env.CI ? 4 : undefined'), 'pass');
});

test('9.6: the starting lines, and the near-misses', () => {
  assert.match(String(verdict(6, 'retries: process.env.CI ? 2 : 0,\nworkers: process.env.CI ? 1 : undefined,')), /number of retries on CI/);
  assert.match(String(verdict(6, 'retries: process.env.CI ? 1 : 0,\nworkers: process.env.CI ? 1 : undefined,')), /number of workers on CI/);
  assert.match(String(verdict(6, 'retries: process.env.CI ? 1 : 1,\nworkers: process.env.CI ? 4 : undefined,')), /retries on your own machine/);
  assert.match(String(verdict(6, 'retries: process.env.CI ? 1 : 0,\nworkers: process.env.CI ? 4 : 2,')), /workers on your own machine/);
  assert.match(String(verdict(6, 'retries: 1,\nworkers: 4,')), /process\.env\.CI/);
  assert.match(String(verdict(6, 'retries: process.env.CI ? 1 : 0,')), /`workers`/);
  assert.match(String(verdict(6, 'workers: process.env.CI ? 4 : undefined,')), /`retries`/);
});

/* ---------- 9.7: wait for the sign-in, then save ---------- */

const setupFile = (middle: string) =>
  `setup('sign in', async ({ page }) => {\n  await page.getByRole('button', { name: 'Sign in' }).click();\n${middle}\n});`;
const welcome = "  await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();";
const save = "  await page.context().storageState({ path: authFile });";

test('9.7: a wait for the heading, above the save, written any of the ways that work', () => {
  assert.equal(verdict(7, setupFile(`${welcome}\n${save}`)), 'pass');
  assert.equal(verdict(7, setupFile(`  await expect(page.getByText('Welcome back')).toBeVisible();\n${save}`)), 'pass');
  assert.equal(verdict(7, setupFile(`  await expect(page.getByRole('heading')).toHaveText('Welcome back');\n${save}`)), 'pass');
  assert.equal(verdict(7, setupFile(`  await page.getByRole('heading', { name: 'Welcome back' }).waitFor();\n${save}`)), 'pass');
});

test('9.7: the starting code, and the near-misses', () => {
  assert.match(String(verdict(7, (doStep(7) as DoFix).buggy.code)), /look at this part again/);
  assert.match(String(verdict(7, setupFile(`${save}\n${welcome}`))), /look at the order/);
  assert.match(String(verdict(7, setupFile(`  await page.waitForTimeout(1000);\n${save}`))), /fixed wait guesses/);
  assert.match(String(verdict(7, setupFile(`  await page.waitForURL('**/dashboard');\n${save}`))), /address to change/);
  assert.match(String(verdict(7, setupFile(`  await page.waitForLoadState();\n${save}`))), /page loading/);
});

/* ---------- The captured output is what the lessons say it is ---------- */

test('every message a Predict reveal quotes is in the captured output', () => {
  assert.equal(out.hooksOneWorker.match(/beforeAll ran in worker/g)?.length, 1);
  assert.equal(out.hooksFourWorkers.match(/beforeAll ran in worker/g)?.length, 4);
  assert.match(out.askingResult, /ReferenceError: page is not defined/);
  assert.match(out.askingResult, /Expected: 0\nReceived: 1/);
  assert.match(out.wrapResult, /fixture: start\ntest A says hello\nfixture: finished\n.*✓  1[\s\S]*fixture: start\ntest B says hello\nfixture: finished\n.*✓  2/);
  assert.equal(out.wrapResult.match(/fixture: start/g)?.length, 2);
  assert.match(out.wrapMovedResult, /test A says hello\nfixture: start\nfixture: finished\n.*✓  1/);
  assert.match(out.extendOrder, /setup: account created\ntest A is using qa@example\.com\nteardown: account deleted/);
  assert.match(out.extendOrder, /test B is running\n/);
  assert.match(out.extendOrder, /setup: account created\ntest C is running\nteardown: account deleted\n.*✘/);
  assert.match(out.scopeResult, /✓  1 .*first visit/);
  assert.match(out.scopeResult, /✘  2 .*second visit/);
  assert.match(out.scopeResult, /✓  3 .*third visit/);
  assert.match(out.scopeResult, /Expected: 1\nReceived: 2/);
  assert.match(out.serialResult, /Expected: "Order created"\nReceived: "Order pending"/);
  assert.match(out.serialResult, /-  2 .*pay for the order/);
  assert.match(out.serialResult, /1 failed/);
  assert.match(out.serialResult, /2 did not run/);
  assert.match(out.authNoDependency, /Error reading storage state from playwright\/\.auth\/user\.json:\nENOENT: no such file or directory/);
  assert.match(out.authNoDependency, /Running 1 test/);
});

test('the real-task outputs show what her files give her', () => {
  assert.match(out.usersTaken, /Error: user qa@example\.com already exists/);
  assert.match(out.usersTaken, /3 failed/);
  assert.match(out.usersTaken, /1 passed/);
  assert.match(out.composeOrder, /account: created\nsignedIn: page opened for qa@example\.com\naccount: deleted/);
  assert.match(out.composeOrder, /this test asks for nothing\n/);
  assert.match(out.composeOrder, /account: created\naccount: deleted\n.*✘/);
  assert.match(out.flakyResult, /1 flaky/);
  assert.match(out.flakyResult, /\(retry #1\)/);
  assert.match(out.authTooEarly, /✓  1 \[setup\]/);
  assert.match(out.authTooEarly, /Error: element\(s\) not found/);
  assert.match(out.authPassed, /2 passed/);

  assert.ok(specs.requestSpec.includes("test('api: asks for request only'"));
  assert.ok(specs.requestSpec.includes("test('browser: asks for browser and page'"));
  assert.ok(specs.authSetupFile.includes('toBeVisible();\n  await page.context().storageState'));
  assert.ok(specs.authSetupTooEarly.includes("click();\n  await page.context().storageState"));
  assert.ok(specs.authConfigFile.includes("dependencies: ['setup']"));
  assert.ok(!specs.authConfigNoDependency.includes('dependencies'));
});

test('no captured block carries a path from the machine that made it', () => {
  for (const [name, text] of Object.entries(out)) {
    assert.doesNotMatch(String(text), /Prashanth|AppData|scratchpad|Error Context/, name);
  }
});

test('every lesson ends in a real task whose first step pastes a spec that is in specs.ts', () => {
  const pasted = lessons.map((_, i) => realTask(i + 1).steps[0].code?.code);
  assert.deepEqual(pasted, [
    specs.hooksSpec,
    specs.askingSpec,
    specs.wrapSpec,
    specs.composeSpec,
    specs.scopeSpec,
    specs.serialSpec,
    specs.fakeAppFile,
  ]);
});

test('the module says per worker in lesson 1 and worker scope in lesson 5, and keeps them apart', () => {
  const show = (n: number) => (lessons[n - 1].loop[0] as { body: { en: string } }).body.en;
  assert.match(show(1), /once per \*\*worker\*\*, not once per run/);
  assert.match(show(5), /scope: 'worker'/);
  assert.match(show(7), /\.gitignore/);
});

test('lesson 3 shows the Selenium version before the Playwright one, and keeps the first fixture small', () => {
  const show = lessons[2].loop[0] as { body: { en: string }; code?: unknown; selenium?: { playwright: { code: string }; java: { code: string } } };
  assert.ok(show.selenium, 'the bridge carries the comparison');
  assert.equal(show.code, undefined, 'no code block ahead of the Selenium one');
  assert.match(show.body.en, /@BeforeMethod/);
  const fixture = show.selenium.playwright.code;
  assert.match(fixture, /base\.extend<\{ greeting: string \}>/);
  assert.doesNotMatch(fixture, /request|api\/|\.delete\(/, 'no API call and no teardown in the first fixture');
});

test('lesson 4 keeps teardown and the account fixture, and says what the generic is', () => {
  const show = lessons[3].loop[0] as { body: { en: string }; selenium: { playwright: { code: string } } };
  assert.match(show.selenium.playwright.code, /type Account = \{ id: string \};/);
  assert.match(show.selenium.playwright.code, /await use\(account\);/);
  assert.match(show.selenium.playwright.code, /tells TypeScript/);
  assert.match(show.body.en, /teardown/);
});

test('lesson 5 opens with the situation, names the shape change, and explains the two generic slots', () => {
  const show = lessons[4].loop[0] as { body: { en: string; te: string }; code: { code: string }; selenium: { playwright: { code: string } } };
  assert.match(show.body.en, /^Say logging in takes/);
  assert.match(show.body.en, /changes shape/);
  assert.match(show.code.code, /account: async \(\{ request \}, use\)/, 'the lesson 4 shape sits beside the array shape');
  assert.match(show.code.code, /apiToken: \[/);
  const fixture = show.selenium.playwright.code;
  assert.match(fixture, /base\.extend<\{\}, \{ apiToken: string \}>/);
  assert.match(fixture, /first slot lists test-scoped[\s\S]*second lists worker-scoped[\s\S]*\{\} means none/);
});

test('9.7: the heading check still passes when a formatter wraps it over several lines', () => {
  assert.equal(verdict(7, setupFile(`  await expect(page.getByRole('heading')).toHaveText(\n    'Welcome back'\n  );\n${save}`)), 'pass');
  assert.equal(verdict(7, setupFile(`  await expect(\n    page.getByRole('heading', { name: 'Welcome back' })\n  ).toBeVisible();\n${save}`)), 'pass');
  assert.equal(verdict(7, setupFile(`  await page\n    .getByRole('heading', { name: 'Welcome back' })\n    .waitFor();\n${save}`)), 'pass');
  assert.equal(verdict(7, setupFile(`  await page.locator('h1', { hasText: 'Welcome back' }).waitFor();\n${save}`)), 'pass');
  // the wrapped check after the save is still the wrong order
  assert.match(String(verdict(7, setupFile(`${save}\n  await expect(page.getByRole('heading')).toHaveText(\n    'Welcome back'\n  );`))), /look at the order/);
});
