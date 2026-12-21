import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadLesson } from '../src/content/curriculum';
import mod7 from '../src/content/modules/07-debugging';
import * as out from '../src/content/modules/07-debugging/real-output';
import * as specs from '../src/content/modules/07-debugging/specs';
import { checkCode } from '../src/lesson/validate';
import type { DoChoose, DoFix, DoWrite, Lesson, PredictStep, RealTaskStep } from '../src/content/types';

const lessons: Lesson[] = await Promise.all(mod7.lessons.map(loadLesson));
const doStep = (n: number) => lessons[n - 1].loop[2] as DoFix | DoWrite;
const chooseStep = (n: number) => lessons[n - 1].loop[2] as DoChoose;
const realTask = (n: number) => lessons[n - 1].loop[4] as RealTaskStep;
const reveal = (n: number) => (lessons[n - 1].loop[1] as PredictStep).reveal.en;
/** Returns 'pass', or the English "almost" text she would see. */
const verdict = (n: number, input: string) => {
  const step = doStep(n);
  const r = checkCode(input, step.check);
  return r.result === 'almost' ? (r.say ?? step.check.otherwise).en : r.result;
};

test('Module 7 has six lessons, in order, and the module is named for the tools', () => {
  assert.equal(mod7.number, 7);
  assert.equal(mod7.title.en, 'Debugging and the tools');
  assert.deepEqual(
    mod7.lessons.map((l) => l.id),
    [
      'm07-l01-which-tool',
      'm07-l02-reading-a-trace',
      'm07-l03-ui-mode',
      'm07-l04-codegen',
      'm07-l05-inspector-and-pause',
      'm07-l06-debugging-order',
    ],
  );
});

test('Module 7 varies its Do steps: write, choose, choose, write, fix, write', () => {
  const kinds = lessons.map((l) => (l.loop[2] as { task: string }).task);
  assert.deepEqual(kinds, ['write', 'choose', 'choose', 'write', 'fix', 'write']);
});

/* ---------- 7.1: no trace, because nothing was retried ---------- */

test('7.1: a retry, or recording every run, both pass; the same retry-based mode does not', () => {
  const base = 'npx playwright test cart.spec.ts --project=chromium';
  assert.equal(verdict(1, `${base} --retries=1`), 'pass');
  assert.equal(verdict(1, `${base} --retries 2`), 'pass');
  assert.equal(verdict(1, `${base} --trace on`), 'pass');
  assert.equal(verdict(1, `${base} --trace=on`), 'pass');
  assert.equal(verdict(1, `${base} --trace=retain-on-failure`), 'pass');
  assert.equal(verdict(1, `${base} --reporter=list --retries=1`), 'pass');
  assert.equal(verdict(1, 'npx playwright test --retries=1'), 'pass');
});

test('7.1: the near-misses each get a specific pointer', () => {
  const base = 'npx playwright test cart.spec.ts --project=chromium';
  assert.match(String(verdict(1, `${base} --trace=on-first-retry`)), /records only on a retry/);
  assert.match(String(verdict(1, `${base} --trace on-all-retries`)), /records only on a retry/);
  assert.match(String(verdict(1, `${base} --retries=0`)), /at least 1/);
  assert.match(String(verdict(1, `${base} --headed`)), /does not leave a file behind/);
  assert.match(String(verdict(1, base)), /look at this part again/);
  assert.match(String(verdict(1, `${base} --retries=1 --trace=off`)), /look at this part again/);
});

test('7.1: the Predict reveal names the traces the capture found', () => {
  const lines = out.basketTraces.split('\n');
  assert.equal(lines.length, 2);
  for (const l of lines) assert.ok(reveal(1).includes(l.replace(/\\/g, '\\')), l);
  assert.match(out.basketTraces, /^basket-B-.*-retry1\\trace\.zip\nbasket-C-.*-retry1\\trace\.zip$/);
  assert.doesNotMatch(out.basketTraces, /basket-A|retry2/);
  assert.doesNotMatch(out.cartFolder, /trace\.zip/);
  assert.match(out.ordersTraces, /^orders-place-an-order-chromium-retry1\\trace\.zip$/);
});

/* ---------- 7.2: reading a trace ---------- */

test('7.2: exactly one choice is correct, and it takes the 500 to its owner', () => {
  const step = chooseStep(2);
  assert.equal(step.task, 'choose');
  const right = step.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /address check returned 500/);
});

test('7.2: what the Do context and the Predict reveal quote is in the captured output', () => {
  assert.match(out.checkoutActions, /12\. +\d:\d\d\.\d+ +Click +5\.0s +✗/);
  assert.match(out.checkoutClick, /locator resolved to <button id="pay" disabled>Pay now<\/button>/);
  assert.match(out.checkoutClick, /element is not enabled/);
  assert.match(out.checkoutRequests, /GET +500 +address-check/);
  assert.match(out.checkoutRequests, /GET +200 +offers/);
  const ctx = (chooseStep(2).context ?? { code: '' }).code;
  assert.ok(ctx.includes(out.checkoutActions) && ctx.includes(out.checkoutClick) && ctx.includes(out.checkoutRequests));

  assert.match(out.ordersError, /Received: "Placing order"/);
  assert.match(out.ordersActions, /Click +\d+ms/);
  assert.match(out.ordersActions, /Expect "toHaveText" +5\.0s +✗/);
  assert.match(out.ordersRequests, /POST +500 +orders/);
  assert.match(out.ordersConsole, /POST \/api\/orders failed with 500/);
  assert.match(reveal(2), /`POST orders` with status `500`/);
  assert.match(reveal(2), /`POST \/api\/orders failed with 500`/);
  assert.match(reveal(2), /`Expect "toHaveText"` took 5\.0s/);
});

/* ---------- 7.3: UI Mode, and a Java colleague ---------- */

test('7.3: exactly one choice is correct, and it is the trace, not UI Mode', () => {
  const step = chooseStep(3);
  const right = step.options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /record a trace on the CI run/);
});

/* ---------- 7.4: Codegen output, rewritten ---------- */

const joinTest = (body: string, name = 'a visitor can join the club') =>
  `test('${name}', async ({ page }) => {\n${body}\n});`;
const joinSteps = [
  "await page.goto('http://localhost:4320/');",
  "await page.getByLabel('Full name').fill('Priya Rao');",
  "await page.getByLabel('Email').fill('priya@example.com');",
  "await page.getByLabel('I agree to the terms').check();",
  "await page.getByRole('button', { name: 'Join now' }).click();",
];
const welcome = "await expect(page.getByRole('status')).toHaveText('Welcome, Priya Rao');";

test('7.4: a rewrite with no pointless clicks, a real name and a check passes, written several ways', () => {
  assert.equal(verdict(4, joinTest([...joinSteps, welcome].join('\n'))), 'pass');
  assert.equal(verdict(4, joinTest([...joinSteps, welcome].join('\n')).replace(/'/g, '"')), 'pass');
  assert.equal(
    verdict(
      4,
      joinTest(
        [
          joinSteps[0],
          "await page.getByRole('textbox', { name: 'Full name' }).fill('Priya Rao');",
          "await page.getByRole('textbox', { name: 'Email' }).fill('priya@example.com');",
          "await page.getByRole('checkbox', { name: 'I agree to the terms' }).check();",
          joinSteps[4],
          "await expect(page.getByRole('status')).toContainText('Welcome');",
        ].join('\n'),
      ),
    ),
    'pass',
  );
  assert.equal(verdict(4, joinTest([...joinSteps, "await expect(page.getByText('Welcome, Priya Rao')).toBeVisible();"].join('\n'))), 'pass');
  assert.equal(verdict(4, `import { test, expect } from '@playwright/test';\n\n${joinTest([...joinSteps, welcome].join('\n'))}`), 'pass');
});

test('7.4: the recording as it stands, and the near-misses, each get a specific pointer', () => {
  assert.match(String(verdict(4, out.codegenJoin)), /`fill` focuses the field by itself/);
  assert.match(
    String(
      verdict(
        4,
        joinTest(
          [
            joinSteps[0],
            "await page.getByLabel('Full name').fill('Priya Rao');",
            "await page.getByLabel('Email').fill('priya@example.com');",
            joinSteps[3],
            joinSteps[4],
            welcome,
          ].join('\n'),
          'test',
        ),
      ),
    ),
    /still called `test`/,
  );
  assert.match(String(verdict(4, joinTest(joinSteps.join('\n')))), /nothing checks the result/);
  assert.match(
    String(verdict(4, joinTest([...joinSteps, "await expect(page.getByRole('status')).toBeVisible();"].join('\n')))),
    /does not look at the welcome message/,
  );
  assert.match(String(verdict(4, joinTest([...joinSteps.slice(0, 3), welcome].join('\n')))), /look at this part again/);
});

test('7.4: the Predict reveal quotes what the Codegen capture wrote', () => {
  assert.match(out.codegenPlaylist, /getByRole\('textbox', \{ name: 'Song title' \}\)\.click\(\);\n.*\.fill\('Jai Ho'\)/);
  assert.match(out.codegenPlaylist, /getByRole\('button', \{ name: 'Add song' \}\)/);
  assert.match(out.codegenPlaylist, /page\.getByText\('Favourite'\)\.click\(\)/);
  assert.match(out.codegenPlaylist, /page\.locator\('span'\)\.click\(\)/);
  assert.match(reveal(4), /`page\.locator\('span'\)`/);
  assert.match(out.codegenJoin, /test\('test', async/);
  assert.match(out.codegenTodo, /getByRole\('listitem'\)\.filter\(\{ hasText: 'buy milk' \}\)\.getByLabel\('Toggle Todo'\)\.check\(\)/);
});

/* ---------- 7.5: a pause that is guarded and in the right place ---------- */

const pauseBody = (pause: string, before = '') =>
  `${before}await page.setContent(basketPage);\n${pause}\nawait page.getByRole('button', { name: 'Apply code' }).click();\nawait expect(page.getByRole('status')).toHaveText('Total: 36');`;

test('7.5: a guarded pause, just before the click, passes in either form', () => {
  assert.equal(verdict(5, pauseBody('if (process.env.DEBUG_BASKET) await page.pause();')), 'pass');
  assert.equal(verdict(5, pauseBody('if (process.env.DEBUG_BASKET) {\n  await page.pause();\n}')), 'pass');
  assert.equal(verdict(5, pauseBody("if (process.env.DEBUG_BASKET === '1') await page.pause();")), 'pass');
  assert.equal(verdict(5, pauseBody('if (process.env.DEBUG_BASKET) await page.pause();').replace(/'/g, '"')), 'pass');
  assert.equal(
    verdict(5, "await page.setContent(basketPage);\nawait page.getByRole('button', { name: 'Apply code' }).hover();\nif (process.env.DEBUG_BASKET) await page.pause();\nawait page.getByRole('button', { name: 'Apply code' }).click();"),
    'pass',
  );
});

test('7.5: the starting code, and the near-misses, each get a specific pointer', () => {
  assert.match(String((verdict(5, (doStep(5) as DoFix).buggy.code))), /runs every time, for everyone/);
  assert.match(String(verdict(5, pauseBody('await page.pause();'))), /runs every time, for everyone/);
  assert.match(
    String(verdict(5, "if (process.env.DEBUG_BASKET) await page.pause();\nawait page.setContent(basketPage);\nawait page.getByRole('button', { name: 'Apply code' }).click();")),
    /before the page exists/,
  );
  assert.match(String(verdict(5, pauseBody('if (process.env.DEBUG) await page.pause();'))), /called `DEBUG_BASKET`/);
  assert.match(String(verdict(5, pauseBody(''))), /look at this part again/);
});

test('7.5: the captured runs show what the lesson says about the pause and slowMo', () => {
  assert.match(out.discountDisabled, /locator resolved to <button disabled id="apply">Apply code<\/button>/);
  assert.match(out.discountDisabled, /element is not enabled/);
  assert.match(out.pausePlain, /1 passed/);
  const ms = (s: string) => {
    const m = s.match(/\((\d+)ms\)|\((\d+\.\d+)s\)/)!;
    return m[1] ? Number(m[1]) : Number(m[2]) * 1000;
  };
  assert.ok(ms(out.pauseSlow) > 5 * ms(out.pausePlain), 'slowMo makes the run clearly longer');
  assert.ok(specs.pauseSpec.includes('if (process.env.DEBUG_BASKET) await page.pause();'));
});

/* ---------- 7.6: lower the action timeout, so the call log comes first ---------- */

test('7.6: actionTimeout well under the test timeout passes, written several ways', () => {
  assert.equal(verdict(6, 'actionTimeout: 5000,'), 'pass');
  assert.equal(verdict(6, 'actionTimeout: 5000'), 'pass');
  assert.equal(verdict(6, 'actionTimeout: 5_000,'), 'pass');
  assert.equal(verdict(6, 'actionTimeout: 10_000,'), 'pass');
  assert.equal(verdict(6, 'actionTimeout: 15000,'), 'pass');
  assert.equal(verdict(6, 'actionTimeout: 5 * 1000,'), 'pass');
  assert.equal(verdict(6, 'use: { trace: \'on-first-retry\', actionTimeout: 5000 },'), 'pass');
});

test('7.6: the near-misses each get a specific pointer', () => {
  assert.match(String(verdict(6, 'actionTimeout: 30000,')), /as long as the test's own 30 seconds/);
  assert.match(String(verdict(6, 'actionTimeout: 60_000,')), /as long as the test's own 30 seconds/);
  assert.match(String(verdict(6, 'actionTimeout: 0,')), /as long as the test's own 30 seconds/);
  assert.match(String(verdict(6, 'navigationTimeout: 5000,')), /`navigationTimeout` is for/);
  assert.match(String(verdict(6, 'timeout: 5000,')), /clock for the whole test/);
  assert.match(String(verdict(6, 'expect: { timeout: 5000 },')), /clock for the whole test, or for one `expect`/);
  assert.match(String(verdict(6, 'retries: 1,')), /look at this part again/);
});

test('7.6: the Predict output is a real 30-second hang, and the second run carries the call log first', () => {
  assert.match(out.promoHang, /^Test timeout of 30000ms exceeded\./);
  assert.match(out.promoHang, /Browser logs:/);
  assert.ok(out.promoHang.indexOf('Browser logs:') < out.promoHang.indexOf('Call log:'));
  assert.match(out.promoHang, /57 × waiting for element to be visible, enabled and stable/);
  assert.match(out.promoHang, /<div class="newsletter-overlay">…<\/div> intercepts pointer events/);
  assert.match(out.promoQuick, /^TimeoutError: locator\.click: Timeout 5000ms exceeded\.\nCall log:/);
  assert.match(out.promoQuick, /<div class="newsletter-overlay">…<\/div> intercepts pointer events/);
  assert.match(out.promoPassed, /1 passed/);
  assert.ok(specs.promoTimeoutSpec.includes('test.use({ actionTimeout: 5000 });'));
  assert.equal(specs.promoTimeoutSpec.replace("test.use({ actionTimeout: 5000 });\n\n", ''), specs.promoSpec);
  assert.ok(specs.promoSpec.includes('class="newsletter-overlay"') && specs.promoSpec.includes('>Close</button>'));
});

/* ---------- Real tasks ---------- */

test('every real task pastes a spec that is in specs.ts, where it has one', () => {
  assert.equal(realTask(1).steps[1].code?.code, specs.ordersSpec);
  assert.equal(realTask(3).steps[0].code?.code, specs.basketSpec);
  assert.equal(realTask(5).steps[0].code?.code, specs.pauseSpec);
  assert.equal(realTask(6).steps[0].code?.code, specs.promoSpec);
  assert.equal(realTask(4).steps.find((s) => s.code?.filename === 'tests/todo.spec.ts')?.code?.code, specs.todoSpec);
});

test('the real-task commands use flags that this Playwright has, and the trace path matches the capture', () => {
  const commands = lessons.flatMap((_, i) => realTask(i + 1).steps.flatMap((s) => (s.command ? [s.command] : [])));
  for (const c of commands) assert.doesNotMatch(c, /--slow-mo/, 'Playwright Test has no --slow-mo flag');
  const l2 = realTask(2).steps.flatMap((s) => (s.command ? [s.command] : []));
  assert.ok(l2[0].endsWith(`test-results/${out.ordersTraces.replace(/\\/g, '/')}`), l2[0]);
  assert.ok(l2.includes('npx playwright trace actions --grep "Navigate|Click|Expect"'));
  assert.match(out.ordersOpen, /Playwright: +1\.65\.2/);
});

test('every kind of real output used is either run in the lesson or quoted from a capture', () => {
  assert.ok(specs.ordersSpec.includes('server.listen(4310'));
  assert.ok(specs.checkoutSpec.includes('server.listen(4311'));
  assert.ok(specs.joinSpec.includes('server.listen(4320'));
  assert.match(out.codegenJoin, /localhost:4320/);
});

test('7.5: a braced guard on one line passes with the semicolon inside the braces', () => {
  assert.equal(verdict(5, pauseBody('if (process.env.DEBUG_BASKET) { await page.pause(); }')), 'pass');
  assert.equal(verdict(5, pauseBody('if (process.env.DEBUG_BASKET) { await page.pause() }')), 'pass');
  assert.equal(verdict(5, pauseBody("if (process.env.DEBUG_BASKET === '1') { await page.pause(); }")), 'pass');
  // an unguarded pause, and a guard before the page exists, are still caught
  assert.match(String(verdict(5, pauseBody('await page.pause();'))), /runs every time, for everyone/);
  assert.match(
    String(verdict(5, "if (process.env.DEBUG_BASKET) { await page.pause(); }\nawait page.setContent(basketPage);\nawait page.getByRole('button', { name: 'Apply code' }).click();")),
    /before the page exists/,
  );
});

test('7.6: no space after the colon, and a timeout under a second, also pass', () => {
  assert.equal(verdict(6, 'actionTimeout:5000,'), 'pass');
  assert.equal(verdict(6, 'actionTimeout:5_000'), 'pass');
  assert.equal(verdict(6, 'actionTimeout: 500,'), 'pass');
  assert.equal(verdict(6, 'actionTimeout:750'), 'pass');
  assert.equal(verdict(6, 'actionTimeout: 5*1000,'), 'pass');
  // too long is still pointed out, with or without the space
  assert.match(String(verdict(6, 'actionTimeout:30000,')), /as long as the test's own 30 seconds/);
});
