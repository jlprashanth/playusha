import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadLesson } from '../src/content/curriculum';
import mod8 from '../src/content/modules/08-real-world';
import * as out from '../src/content/modules/08-real-world/real-output';
import * as specs from '../src/content/modules/08-real-world/specs';
import { checkCode } from '../src/lesson/validate';
import type { DoChoose, DoFix, DoWrite, Lesson, RealTaskStep } from '../src/content/types';

const lessons: Lesson[] = await Promise.all(mod8.lessons.map(loadLesson));
const doStep = (n: number) => lessons[n - 1].loop[2] as DoFix | DoWrite;
const chooseStep = (n: number) => lessons[n - 1].loop[2] as DoChoose;
const realTask = (n: number) => lessons[n - 1].loop[4] as RealTaskStep;
/** Returns 'pass', or the English "almost" text she would see. */
const verdict = (n: number, input: string) => {
  const step = doStep(n);
  const r = checkCode(input, step.check);
  return r.result === 'almost' ? (r.say ?? step.check.otherwise).en : r.result;
};

test('Module 8 has five lessons, in order', () => {
  assert.equal(mod8.number, 8);
  assert.equal(mod8.title.en, 'Real-world situations');
  assert.deepEqual(
    mod8.lessons.map((l) => l.id),
    [
      'm08-l01-iframes-frame-locator',
      'm08-l02-new-tabs-listen-act-await',
      'm08-l03-native-dialogs',
      'm08-l04-downloads',
      'm08-l05-locator-handlers',
    ],
  );
});

test('Module 8 varies its Do steps: write, choose and fix all appear', () => {
  const kinds = lessons.map((l) => (l.loop[2] as { task: string }).task);
  assert.deepEqual(kinds, ['write', 'choose', 'fix', 'write', 'fix']);
});

/* ---------- 8.1: an iframe inside an iframe ---------- */

const approve = ".getByRole('button', { name: 'Approve' }).click();";

test('8.1: two frame steps, in order from the page inward, written any of the ways that work', () => {
  const card = "frameLocator('iframe[title=\"Card payment\"]')";
  const bank = "frameLocator('iframe[title=\"Bank check\"]')";
  assert.equal(verdict(1, `await page.${card}.${bank}${approve}`), 'pass');
  assert.equal(verdict(1, `const bank = page.${card}.${bank};\nawait bank${approve}`), 'pass');
  assert.equal(verdict(1, `const card = page.${card};\nconst bank = card.${bank};\nawait bank${approve}`), 'pass');
  assert.equal(verdict(1, `await page.frameLocator('iframe').frameLocator('iframe')${approve}`), 'pass');
  assert.equal(verdict(1, `await page.frameLocator('[title="Card payment"]').frameLocator('[title="Bank check"]')${approve}`), 'pass');
  assert.equal(
    verdict(1, `await page.getByTitle('Card payment').contentFrame().getByTitle('Bank check').contentFrame()${approve}`),
    'pass',
  );
  assert.equal(
    verdict(1, `await page.locator('iframe[title="Card payment"]').contentFrame().locator('iframe[title="Bank check"]').contentFrame()${approve}`),
    'pass',
  );
  assert.equal(verdict(1, `await page.${card}.getByTitle('Bank check').contentFrame()${approve}`), 'pass');
  assert.equal(verdict(1, `await page.${card}.${bank}.getByText('Approve').click();`), 'pass');
});

test('8.1: the near-misses each get a specific pointer', () => {
  const card = "frameLocator('iframe[title=\"Card payment\"]')";
  const bank = "frameLocator('iframe[title=\"Bank check\"]')";
  assert.match(String(verdict(1, `await page.${bank}.${card}${approve}`)), /Card payment.*comes first/);
  assert.match(String(verdict(1, `await page${approve.replace(/^\./, '.')}`)), /searches only the page's own document/);
  assert.match(String(verdict(1, `await page.${card}${approve}`)), /One frame step reaches the first iframe/);
  assert.match(String(verdict(1, `await page.locator('iframe[title="Bank check"]')${approve}`)), /points at the iframe element itself/);
  assert.match(String(verdict(1, `await page.${card}.${bank}.getByRole('button', { name: 'Reject' }).click();`)), /look at this part again/);
});

/* ---------- 8.2: the heading is in the new tab ---------- */

test('8.2: exactly one choice is correct, and it asks the new tab', () => {
  const step = chooseStep(2);
  assert.equal(step.task, 'choose');
  const right = step.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /popup\.getByRole\('heading'/);
});

/* ---------- 8.3: a listener that never answers the dialog ---------- */

const bodyOf = (handler: string, after = '') =>
  `${handler}\nawait page.getByRole('button', { name: 'Save' }).click();${after}`;

test('8.3: the dialog is answered and the message is checked, in either place', () => {
  const capture = bodyOf(
    "let message = '';\npage.once('dialog', async (dialog) => {\n  message = dialog.message();\n  await dialog.accept();\n});",
    "\nexpect(message).toBe('Saved');",
  );
  assert.equal(verdict(3, capture), 'pass');
  assert.equal(
    verdict(3, bodyOf("page.once('dialog', async (dialog) => {\n  await dialog.accept();\n  expect(dialog.message()).toBe('Saved');\n});")),
    'pass',
  );
  assert.equal(
    verdict(3, bodyOf("page.on('dialog', async (dialog) => {\n  expect(dialog.message()).toBe('Saved');\n  await dialog.dismiss();\n});")),
    'pass',
  );
  assert.equal(verdict(3, capture.replace('toBe', 'toContain')), 'pass');
  assert.equal(verdict(3, capture.replace(/'/g, '"')), 'pass');
});

test('8.3: the starting code, and the near-misses', () => {
  assert.match(String(verdict(3, (doStep(3) as DoFix).buggy.code)), /only reads the message leaves the box open/);
  assert.match(
    String(
      verdict(
        3,
        "const dialogPromise = page.waitForEvent('dialog');\nawait page.getByRole('button', { name: 'Save' }).click();\nconst dialog = await dialogPromise;\nexpect(dialog.message()).toBe('Saved');\nawait dialog.accept();",
      ),
    ),
    /gives you the dialog only after the click returns/,
  );
  assert.match(
    String(verdict(3, "await page.getByRole('button', { name: 'Save' }).click();\npage.once('dialog', (dialog) => dialog.accept());")),
    /listener has to be in place before it/,
  );
  assert.match(String(verdict(3, bodyOf("page.once('dialog', (dialog) => dialog.accept());"))), /nothing checks what the box said/);
  assert.match(
    String(verdict(3, bodyOf("page.once('dialog', async (dialog) => {\n  await dialog.accept();\n  expect(dialog.message()).toBe('Saved!!');\n});").replace('Saved!!', 'Done'))),
    /look at this part again/,
  );
});

/* ---------- 8.4: read the file, and ask for the row the bug drops ---------- */

test('8.4: the file is read and the missing row is asked for, written several ways', () => {
  assert.equal(verdict(4, "const text = readFileSync(await download.path(), 'utf8');\nexpect(text).toContain('Ravi,3100');"), 'pass');
  assert.equal(verdict(4, "expect(readFileSync(await download.path(), 'utf8')).toContain('Ravi,3100');"), 'pass');
  assert.equal(
    verdict(4, "const lines = readFileSync(await download.path(), 'utf8').trim().split('\\n');\nexpect(lines).toContain('Ravi,3100');"),
    'pass',
  );
  assert.equal(
    verdict(4, "const path = await download.path();\nconst text = readFileSync(path, 'utf8');\nexpect(text).toContain('Ravi,3100');"),
    'pass',
  );
  assert.equal(verdict(4, "const text = readFileSync(await download.path(), 'utf8');\nexpect(text).toMatch(/Ravi,3100/);"), 'pass');
  assert.equal(
    verdict(4, "const text = readFileSync(await download.path(), 'utf8');\nexpect(text).toBe('name,total\\nPriya,4200\\nRavi,3100\\n');"),
    'pass',
  );
  assert.equal(
    verdict(4, "await download.saveAs('orders-copy.csv');\nconst text = readFileSync('orders-copy.csv', 'utf8');\nexpect(text).toContain('Ravi,3100');"),
    'pass',
  );
  assert.equal(verdict(4, "const text = await readFile(await download.path(), 'utf8');\nexpect(text).toContain('Ravi');"), 'pass');
});

test('8.4: the near-misses each get a specific pointer', () => {
  assert.match(
    String(verdict(4, "const text = readFileSync(download.path(), 'utf8');\nexpect(text).toContain('Ravi,3100');")),
    /`download.path\(\)` returns/,
  );
  assert.match(
    String(verdict(4, "const text = readFileSync(download.suggestedFilename(), 'utf8');\nexpect(text).toContain('Ravi,3100');")),
    /name the site proposed/,
  );
  assert.match(
    String(verdict(4, "const text = readFileSync(await download.path(), 'utf8');\nexpect(text).toContain('Priya,4200');")),
    /passes today/,
  );
  assert.match(String(verdict(4, 'expect(await download.failure()).toBeNull();')), /bug is in the file/);
  assert.match(String(verdict(4, "const stream = await download.createReadStream();")), /hands you a stream/);
  assert.match(
    String(verdict(4, "const text = readFileSync(await download.path(), 'utf8');\nexpect(text).not.toContain('Ravi,3100');")),
    /look at this part again/,
  );
});

/* ---------- 8.5: a handler that leaves the banner open ---------- */

const handler = (inner: string, options = '') =>
  `await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async () => {\n${inner}\n}${options});`;
const manage = "  await page.getByRole('button', { name: 'Manage choices' }).click();";
const save = "  await page.getByRole('button', { name: 'Save and close' }).click();";

test('8.5: the handler carries on to the button that closes the banner', () => {
  assert.equal(verdict(5, handler(`${manage}\n${save}`)), 'pass');
  assert.equal(verdict(5, handler(`${manage}\n  await page.getByText('Save and close').click();`)), 'pass');
  assert.equal(verdict(5, handler(`${manage}\n${save}`, ', { times: 1 }')), 'pass');
  assert.equal(verdict(5, handler(`${manage}\n${save}`).replace(/'/g, '"')), 'pass');
});

test('8.5: the starting code, and the near-misses', () => {
  assert.match(String(verdict(5, (doStep(5) as DoFix).buggy.code)), /look at this part again/);
  assert.match(String(verdict(5, handler(save))), /not on screen until \*\*Manage choices\*\*/);
  assert.match(String(verdict(5, `${handler(manage)}\n${save.trim()}`)), /Outside the handler it comes too late/);
  assert.match(String(verdict(5, handler(manage, ', { noWaitAfter: true }'))), /an option does not close it/);
});

/* ---------- The captured output is what the lessons say it is ---------- */

test('every message a Predict reveal quotes is in the captured output', () => {
  assert.match(out.checkoutNoFrame, /TimeoutError: locator\.fill: Timeout 5000ms exceeded\./);
  assert.match(out.checkoutNoFrame, /waiting for getByLabel\('Card number'\)/);
  assert.match(out.checkoutBareFrame, /strict mode violation: locator\('iframe'\) resolved to 2 elements/);
  assert.match(out.refundsAwaitFirst, /TimeoutError: page\.waitForEvent: Timeout 3000ms exceeded while waiting for event "popup"/);
  assert.match(out.deleteKept, /Expected: "Deleted"\nReceived: "Kept"/);
  assert.match(out.deleteHangs, /TimeoutError: locator\.click: Timeout 5000ms exceeded\./);
  assert.match(out.deleteHangs, /- performing click action\n\n/);
  assert.match(out.bannerBlocked, /- element is not enabled/);
  assert.match(out.bannerBlocked, /<div class="cookies">…<\/div> intercepts pointer events/);
});

test('the real-task outputs show what her files give her, and the edits ask for text that is there', () => {
  assert.match(out.cardNested, /locator\('iframe\[title="Card payment"\]'\)\.contentFrame\(\)\.getByRole\('button', \{ name: 'Approve' \}\)/);
  assert.match(out.consentStuck, /locator handler has finished, waiting for getByRole\('dialog', \{ name: 'Cookies' \}\) to be hidden/);
  assert.match(out.saveHangs, /performing click action/);
  assert.match(out.saveCouldNot, /Expected: "Saved"\nReceived: "Could not save"/);
  assert.match(out.renameUntitled, /Expected: "Q3 plan"\nReceived: "Untitled"/);
  assert.match(out.rowsMissing, /-   "Ravi,3100",/);
  assert.match(out.readsDontRun, /Expected: false\nReceived: true/);
  assert.match(out.tabsWrongPage, /Error: element\(s\) not found/);
  assert.match(out.tabsAwaitFirst, /Timeout 3000ms exceeded while waiting for event "popup"/);
  assert.match(out.signupTwoFrames, /strict mode violation: locator\('iframe'\) resolved to 2 elements/);

  assert.ok(specs.dialogsSpec.includes("alert('Could not save')"));
  assert.ok(specs.downloadsSpec.includes("exportPage(['Priya,4200']));"));
  assert.ok(specs.signupSpec.includes("page.frameLocator('iframe')."));
  assert.ok(specs.bannerTaskSpec.includes("isVisible()).toBe(false)"));
  assert.ok(specs.tabsSpec.includes("const popup = await page.waitForEvent('popup', { timeout: 3000 });"));
});

test('every lesson ends in a real task whose first step pastes a spec that is in specs.ts', () => {
  const pasted = lessons.map((_, i) => realTask(i + 1).steps[0].code?.code);
  assert.deepEqual(pasted, [specs.signupSpec, specs.tabsSpec, specs.dialogsSpec, specs.downloadsSpec, specs.bannerTaskSpec]);
});

test('the listen, act, await order is taught in lesson 2 and named again in lessons 3 and 4', () => {
  const show = (n: number) => (lessons[n - 1].loop[0] as { body: { en: string } }).body.en;
  assert.match(show(2), /\*\*listen, act, await\*\*/);
  assert.match(show(3), /as in the popup lesson/);
  assert.match(show(3), /no `await` step/i);
  assert.match(show(4), /same way as a popup/);
});

test('8.1: exact: true on the Approve button also passes', () => {
  const card = "frameLocator('iframe[title=\"Card payment\"]')";
  const bank = "frameLocator('iframe[title=\"Bank check\"]')";
  assert.equal(verdict(1, `await page.${card}.${bank}.getByRole('button', { name: 'Approve', exact: true }).click();`), 'pass');
  assert.equal(verdict(1, `const bank = page.${card}.${bank};\nawait bank.getByRole('button', { name: 'Approve', exact: true }).click();`), 'pass');
  assert.equal(verdict(1, `await page.${card}.${bank}.getByText('Approve', { exact: true }).click();`), 'pass');
  // one frame step is still not enough
  assert.notEqual(verdict(1, `await page.${bank}.getByRole('button', { name: 'Approve', exact: true }).click();`), 'pass');
});

test('8.5: the handler may take the banner as a parameter and use it, and blank lines are fine', () => {
  const withParam = (param: string, inner: string) =>
    `await page.addLocatorHandler(page.getByRole('dialog', { name: 'Cookies' }), async ${param} => {\n${inner}\n});`;
  assert.equal(verdict(5, withParam('(overlay)', `${manage}\n${save}`)), 'pass');
  assert.equal(
    verdict(5, withParam('(overlay)', "  await overlay.getByRole('button', { name: 'Manage choices' }).click();\n  await overlay.getByRole('button', { name: 'Save and close' }).click();")),
    'pass',
  );
  assert.equal(verdict(5, withParam('banner', `${manage}\n  await banner.getByText('Save and close').click();`)), 'pass');
  assert.equal(verdict(5, handler(`\n${manage}\n\n${save}\n`)), 'pass');
  // the parameter does not excuse a missing second click
  assert.notEqual(verdict(5, withParam('(overlay)', "  await overlay.getByRole('button', { name: 'Manage choices' }).click();")), 'pass');
  // and an unrelated name is not the banner
  assert.notEqual(
    verdict(5, withParam('(overlay)', "  await other.getByRole('button', { name: 'Manage choices' }).click();\n" + save)),
    'pass',
  );
});
