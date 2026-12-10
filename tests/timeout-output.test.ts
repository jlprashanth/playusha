import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadLesson } from '../src/content/curriculum';
import mod6 from '../src/content/modules/06-actions-forms';
import mod7 from '../src/content/modules/07-debugging';
import * as out6 from '../src/content/modules/06-actions-forms/real-output';
import * as out7 from '../src/content/modules/07-debugging/real-output';

/**
 * Playwright 1.65.2, test timeout hit while an action is still retrying
 * (no actionTimeout). Run on a project made by `npm init playwright@latest`:
 *  - selectOption on a missing option: five runs, one line every time, no call log.
 *  - click behind an overlay: sometimes the call log is printed (once with
 *    browser logs above it), more often not. Whether it appears is a race.
 *  - with actionTimeout, the action's own TimeoutError always carries the call log.
 * Both modules must say this, and neither may say the call log is simply absent or simply present.
 */
const text = (b: unknown) => JSON.stringify(b);

test('captures: without actionTimeout selectOption prints one line; with it, a TimeoutError and call log', () => {
  assert.equal(out7.selectHang, 'Test timeout of 30000ms exceeded.');
  assert.match(out6.planProNotFound, /^TimeoutError: locator\.selectOption: Timeout 5000ms exceeded\.\nCall log:/);
  assert.match(out7.promoQuick, /^TimeoutError: locator\.click: Timeout 5000ms exceeded\.\nCall log:/);
});

test('Module 6 lesson 4 says the call log is usually missing, and that it is a race', async () => {
  const l = await loadLesson(mod6.lessons.find((x) => x.id === 'm06-l04-native-select')!);
  const t = text(l.loop[1]);
  assert.match(t, /usually missing/);
  assert.match(t, /a race/);
  assert.doesNotMatch(t, /prints only `Test timeout of 30000ms exceeded\.`, with no call log/);
});

test('Module 7 lesson 6 says many hangs print nothing but the first line, and the capture shows the lucky case', async () => {
  const l = await loadLesson(mod7.lessons.find((x) => x.id === 'm07-l06-debugging-order')!);
  const t = text(l.loop);
  assert.match(t, /Many 30-second hangs print nothing else/);
  assert.match(t, /call log far down or none at all/);
  assert.match(out7.promoHang, /Call log:/);
});

test('Module 2 lessons 2, 4 and 5 treat the call log under the test timeout as a race, not as always there', async () => {
  const mod2 = (await import('../src/content/modules/02-reading-errors')).default;
  const get = async (id: string) => text((await loadLesson(mod2.lessons.find((x) => x.id === id)!)).loop);
  const l2 = await get('m02-l02-not-found');
  assert.match(l2, /usually printed here/);
  assert.match(l2, /Playwright can leave it out/);
  assert.match(l2, /whether the call log is printed is a race/);
  assert.doesNotMatch(l2, /the call log has only/); // the unhedged wording
  const l4 = await get('m02-l04-timeouts');
  assert.match(l4, /a click stopped by the test clock may print none/);
  const l5 = await get('m02-l05-covered');
  assert.match(l5, /whether the call log is printed is a race/);
});
