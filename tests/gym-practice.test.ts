import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alsoWorks, practice } from '../src/content/gym/practice';
import { evaluateLocator, judge } from '../src/gym/engine';
import { mountInJsdom } from './helpers';

for (const c of practice) {
  const answer = c.do.hints[2].code;
  test(`practice "${c.id}": the hint answer and every alternative pass`, () => {
    for (const src of [answer, ...(alsoWorks[c.id] ?? [])]) {
      const { root, anchors } = mountInJsdom(c.do.page);
      const ev = evaluateLocator(root, src);
      assert.ok(ev.ok, `${src}: ${!ev.ok && ev.message.en}`);
      const targets = c.do.target.map((t) => anchors.get(t)!);
      const v = judge({ root, locator: ev.locator, matches: ev.resolution.matches, targets, use: c.do.use });
      assert.equal(v.kind, 'pass', `${src} → ${v.kind}: ${'message' in v ? v.message.en : ''}`);
    }
  });
}

test('every practice challenge has alternatives, and ids are unique', () => {
  assert.equal(new Set(practice.map((c) => c.id)).size, practice.length);
  assert.equal(practice.length, 11);
  for (const c of practice) assert.ok((alsoWorks[c.id] ?? []).length >= 2, c.id);
  for (const id of Object.keys(alsoWorks)) assert.ok(practice.some((c) => c.id === id), id);
});
