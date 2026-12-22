import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DEFAULT_NAME, hasTenglish, resolveName } from '../src/name';

test('the known names resolve in any case, with their Telugu form', () => {
  const known = { en: 'Prathyusha', te: 'ప్రత్యూష' };
  for (const raw of ['yusha', 'Yusha', 'YUSHA', 'prathyusha', 'Prathyusha', 'pRaThYuShA', ' yusha ']) {
    assert.deepEqual(resolveName(raw), known, raw);
  }
});

test('any other name is trimmed, cleaned and capitalised, with no Telugu form', () => {
  const cases: Record<string, string> = {
    '  keerthi ': 'Keerthi',
    'venkata   rao': 'Venkata Rao',
    'venkata\trao': 'Venkata Rao',
    'ravi - kumar': 'Ravi Kumar',
    'sam123!': 'Sam',
    '<b>anu</b>': 'Banub',
    "o'brien": 'Obrien',
    McDonald: 'McDonald',
    josé: 'José',
    'రవి': 'రవి',
    constructor: 'Constructor',
  };
  for (const [raw, en] of Object.entries(cases)) assert.deepEqual(resolveName(raw), { en }, raw);
});

test('a name of 20 characters is kept, and one of 21 is ignored', () => {
  assert.deepEqual(resolveName('a'.repeat(20)), { en: 'A' + 'a'.repeat(19) });
  assert.equal(resolveName('a'.repeat(21)), undefined);
  // The limit is on the cleaned name.
  assert.deepEqual(resolveName(`${'1'.repeat(30)}anu`), { en: 'Anu' });
});

test('nothing usable, or no param at all, resolves to nothing', () => {
  for (const raw of ['!!!', '', '   ', '123', '\u0301', null]) assert.equal(resolveName(raw), undefined, String(raw));
});

test('Tenglish is only available to a name with a Telugu form', () => {
  assert.equal(hasTenglish(DEFAULT_NAME), false); // Tester
  assert.equal(hasTenglish(resolveName('keerthi')!), false);
  assert.equal(hasTenglish(resolveName('yusha')!), true); // Prathyusha
  assert.equal(hasTenglish(resolveName('prathyusha')!), true);
});
