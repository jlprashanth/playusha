import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateLocator, judge } from '../src/gym/engine';
import { mountInJsdom } from './helpers';
import { lessonLocates } from './lessonLocates';

const locates = await lessonLocates();

for (const { lessonId, step } of locates) {
  test(`lesson ${lessonId}: the hint answer and every alternative pass`, () => {
    for (const src of [step.hints[2].code!, ...(step.alsoWorks ?? [])]) {
      const { root, anchors } = mountInJsdom(step.page);
      const ev = evaluateLocator(root, src);
      assert.ok(ev.ok, `${src}: ${!ev.ok && ev.message.en}`);
      const targets = step.target.map((t) => anchors.get(t)!);
      const v = judge({ root, locator: ev.locator, matches: ev.resolution.matches, targets, use: step.use });
      assert.equal(v.kind, 'pass', `${src} → ${v.kind}: ${'message' in v ? v.message.en : ''}`);
    }
  });
}

test('Module 3 has a locate challenge in each of lessons 2 to 5, each with alternatives', () => {
  const ids = locates.map((l) => l.lessonId);
  for (const id of ['m03-l02-role-and-name', 'm03-l03-label-text-testid', 'm03-l04-strict-and-filter', 'm03-l05-chaining-scoping'])
    assert.ok(ids.includes(id), id);
  for (const { lessonId, step } of locates) assert.ok((step.alsoWorks ?? []).length >= 2, lessonId);
});

test('other plausible locators are judged on what they match, not rejected by string', () => {
  const cases: { lesson: string; src: string; kind: string }[] = [
    // Pending: text alone matches the chip and two statuses
    { lesson: 'm03-l02-role-and-name', src: "page.getByText('Pending')", kind: 'strict' },
    // #1044 is the text of a table cell, not the checkbox
    { lesson: 'm03-l03-label-text-testid', src: "page.getByText('#1044')", kind: 'none' },
    // Price: no filter, six buttons
    { lesson: 'm03-l04-strict-and-filter', src: "page.getByRole('button', { name: 'Add to cart' })", kind: 'strict' },
    // Row of Sana: the checkbox label has no name in it
    { lesson: 'm03-l05-chaining-scoping', src: "page.getByLabel('Sana')", kind: 'none' },
  ];
  for (const c of cases) {
    const { step } = locates.find((l) => l.lessonId === c.lesson)!;
    const { root, anchors } = mountInJsdom(step.page);
    const ev = evaluateLocator(root, c.src);
    assert.ok(ev.ok, c.src);
    const v = judge({
      root,
      locator: ev.locator,
      matches: ev.resolution.matches,
      targets: step.target.map((t) => anchors.get(t)!),
      use: step.use,
    });
    assert.notEqual(v.kind, 'pass', c.src);
    console.log(`  ${c.src} → ${v.kind}`);
  }
});
