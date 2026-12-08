import { test } from 'node:test';
import assert from 'node:assert/strict';
import { evaluateLocator, judge } from '../src/gym/engine';
import type { MockPageId } from '../src/content/types';
import { mountInJsdom } from './helpers';

function verdict(page: MockPageId, src: string, targets: string[], use: 'act' | 'count' = 'act') {
  const { root, anchors } = mountInJsdom(page);
  const ev = evaluateLocator(root, src);
  assert.ok(ev.ok, `${src} should evaluate: ${!ev.ok && ev.message.en}`);
  return judge({ root, locator: ev.locator, matches: ev.resolution.matches, targets: targets.map((t) => anchors.get(t)!), use });
}

test('any locator that matches exactly the target passes, however it is written', () => {
  for (const src of [
    "page.getByRole('button', { name: 'Add to cart' }).first()",
    "page.getByTestId('product-card').filter({ hasText: 'Wireless Headphones' }).getByRole('button')",
    "page.getByRole('listitem').filter({ hasText: 'Wireless Headphones' }).getByText('Add to cart')",
    "page.locator('.card').first().locator('button')",
    "page.locator('li:first-child button')",
  ])
    assert.equal(verdict('products', src, ['add-headphones']).kind, 'pass', src);
});

test('strict mode: the target is in there, and she is told which number', () => {
  const v = verdict('products', "page.getByRole('button', { name: 'Add to cart' })", ['add-headphones']);
  assert.equal(v.kind, 'strict');
  assert.ok(v.kind === 'strict' && v.includesTarget && v.targetNumber === 1);
  assert.match(v.kind === 'strict' ? v.message.en : '', /matched 5 elements.*number 1/);
});

test('strict mode: the target is not among the matches', () => {
  const v = verdict('products', "page.getByRole('button', { name: 'Add to cart' })", ['add-cable']);
  assert.ok(v.kind === 'strict' && !v.includesTarget);
});

test('exactly one match, but a different element', () => {
  const v = verdict('login', "page.getByRole('button', { name: 'single sign-on' })", ['signin']);
  assert.equal(v.kind, 'other-one');
  assert.match(v.kind === 'other-one' ? v.message.en : '', /Strict mode is happy.*<button/);
});

test('nothing matched: the diagnosis names the step that emptied the chain', () => {
  const v = verdict('orders', "page.getByRole('row', { name: '#1042' }).getByRole('button', { name: 'Cancle' })", ['cancel-1042']);
  assert.equal(v.kind, 'none');
  const why = v.kind === 'none' ? v.why!.en : '';
  assert.match(why, /getByRole\('row', \{ name: '#1042' \}\)` found 1 element; then `.getByRole\('button', \{ name: 'Cancle' \}\)` found nothing inside them/);
  assert.match(why, /none whose accessible name contains `'Cancle'`/);
});

test('nothing matched: exact: true explained when the lax version would match', () => {
  const v = verdict('login', "page.getByText('sign in', { exact: true })", ['signin']);
  assert.match(v.kind === 'none' ? v.why!.en : '', /With `exact: true`.*2 elements would match/);
});

test('nothing matched: a role nothing on the page has (the span acting as a link)', () => {
  const v = verdict('login', "page.getByRole('link', { name: 'Forgot password?' })", ['forgot']);
  assert.match(v.kind === 'none' ? v.why!.en : '', /2 elements with role `'link'`, but none whose accessible name contains/);
});

test('nothing matched: a placeholder is not a label', () => {
  const v = verdict('products', "page.getByLabel('Search products')", ['search']);
  assert.match(v.kind === 'none' ? v.why!.en : '', /A placeholder is not a label/);
});

test('nothing matched: nth past the end', () => {
  const v = verdict('login', "page.getByRole('button').nth(2)", ['signin']);
  assert.match(v.kind === 'none' ? v.why!.en : '', /found 2 elements, so `.nth\(2\)` points past the end/);
});

test('count tasks: subset, superset, partial, exact', () => {
  const names = [1, 2, 3, 4, 5, 6].map((n) => `name-${n}`);
  assert.equal(verdict('products', "page.getByRole('heading', { level: 2 })", names, 'count').kind, 'pass');
  assert.match(
    (verdict('products', "page.getByRole('heading').filter({ hasText: 'Wireless' })", names, 'count') as { message: { en: string } }).message.en,
    /matched 2 of the 6/,
  );
  const sup = verdict('products', "page.getByRole('heading')", names, 'count');
  assert.ok(sup.kind === 'count-off' && sup.extras.length === 1 && /all 6, plus 1 more/.test(sup.message.en));
  assert.match(
    (verdict('products', "page.locator('h1, h2').filter({ hasNotText: 'Headphones' })", names, 'count') as { message: { en: string } }).message.en,
    /matched 5 elements: 4 of the 6 the task asks for, plus 1 element it does not ask for/,
  );
});

test('worth knowing: only for position picks and build details, phrased as facts', () => {
  const nth = verdict('products', "page.getByRole('button', { name: 'Add to cart' }).first()", ['add-headphones']);
  assert.ok(nth.kind === 'pass' && nth.note && /picks by position/.test(nth.note.en));
  const css = verdict('login', "page.locator('button.primary')", ['signin']);
  assert.ok(css.kind === 'pass' && css.note && /`\.primary`/.test(css.note.en));
  for (const src of ["page.getByRole('button', { name: 'Sign in' })", "page.getByTestId('login-submit')", "page.locator('[type=submit]')", "page.locator('#email')"]) {
    const target = src.includes('email') ? 'email' : 'signin';
    const v = verdict('login', src, [target]);
    assert.ok(v.kind === 'pass' && v.note === null, `${src} should pass with no note`);
  }
  for (const v of [nth, css]) if (v.kind === 'pass') assert.doesNotMatch(v.note!.en, /\byou\b|should|better|instead/i);
});
