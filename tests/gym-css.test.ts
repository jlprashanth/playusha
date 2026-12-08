import { test } from 'node:test';
import assert from 'node:assert/strict';
import { compounds, scopedSelector, splitSelectorList } from '../src/gym/engine/css';

test('selector lists split on top-level commas only', () => {
  assert.deepEqual(splitSelectorList('a, b > c'), ['a', 'b > c']);
  assert.deepEqual(splitSelectorList('li:is(.a, .b), [data-x="1,2"]'), ['li:is(.a, .b)', '[data-x="1,2"]']);
});

test('compound parts split on combinators, not inside (), [] or quotes', () => {
  assert.deepEqual(compounds('ul > li.card  button'), ['ul', 'li.card', 'button']);
  assert.deepEqual(compounds('tr:nth-child(2n+1) ~ tr'), ['tr:nth-child(2n+1)', 'tr']);
  assert.deepEqual(compounds('[class~=x]>a[title="a > b"]'), ['[class~=x]', 'a[title="a > b"]']);
  assert.deepEqual(compounds('a+b'), ['a', 'b']);
});

test('chained selectors are scoped part by part', () => {
  assert.equal(scopedSelector('table button'), ':scope table button');
  assert.equal(scopedSelector('#a, #b'), ':scope #a, :scope #b');
});
