import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalise } from '../src/lesson/validate';

test('smart quotes and double quotes still become single quotes', () => {
  assert.equal(normalise('page.getByRole(‘button’)'), "page.getByRole('button')");
  assert.equal(normalise('page.getByRole(“button”)'), "page.getByRole('button')");
  assert.equal(normalise('page.getByRole("button")'), "page.getByRole('button')");
});

test('a backtick string with no ${} is a plain string, so it becomes single quotes', () => {
  assert.equal(normalise('page.goto(`https://example.com`)'), "page.goto('https://example.com')");
});

test('a template literal with ${} keeps its backticks', () => {
  assert.equal(normalise('page.goto(`${baseURL}/login`)'), 'page.goto(`${baseURL}/login`)');
  assert.equal(normalise('const s = `Hi ${user.name}, ${n} items`;'), 'const s = `Hi ${user.name}, ${n} items`');
});

test('nested braces and escaped backticks inside a template literal survive', () => {
  assert.equal(normalise('`a ${fn({ x: 1 })} \\` b`'), '`a ${fn({ x: 1 })} \\` b`');
});

test('two template literals on one line are handled independently', () => {
  assert.equal(normalise('f(`plain`, `x${y}`)'), "f('plain', `x${y}`)");
});

test('an unclosed backtick still becomes a quote, as before', () => {
  assert.equal(normalise('page.goto(`https://example.com)'), "page.goto('https://example.com)");
});

test('the rest of normalisation is unchanged', () => {
  assert.equal(normalise('$ npx playwright test —headed  ;'), 'npx playwright test --headed');
});
