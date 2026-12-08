import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLocator } from '../src/gym/engine/build';
import { formatLocator, quote } from '../src/gym/engine/format';

const fmt = (src: string) => formatLocator(buildLocator(src));

test('canonical form: single quotes, no page., Playwright option order', () => {
  assert.equal(fmt('page.getByRole("button",{exact:true,name:"Save"})'), "getByRole('button', { name: 'Save', exact: true })");
  assert.equal(
    fmt("page.getByRole('checkbox', { disabled: false, checked: true, name: 'x' })"),
    "getByRole('checkbox', { name: 'x', checked: true, disabled: false })",
  );
  assert.equal(fmt("page.getByRole('heading', { level: 2, exact: true })"), "getByRole('heading', { level: 2 })");
  assert.equal(fmt("page.getByText('Hi', { exact: false })"), "getByText('Hi')");
  assert.equal(fmt("page.getByLabel('Email', { exact: true })"), "getByLabel('Email', { exact: true })");
});

test('first/last/nth, filters and chains', () => {
  assert.equal(fmt("page.locator('li').nth(0)"), "locator('li').first()");
  assert.equal(fmt("page.locator('li').nth(-1)"), "locator('li').last()");
  assert.equal(fmt("page.locator('li').nth(2)"), "locator('li').nth(2)");
  assert.equal(
    fmt("page.getByRole('row').filter({ hasNotText: 'Teja', hasText: 'Ravi' }).getByRole('button')"),
    "getByRole('row').filter({ hasText: 'Ravi' }).filter({ hasNotText: 'Teja' }).getByRole('button')",
  );
  assert.equal(fmt("page.locator('li').filter({})"), "locator('li')");
});

test("quote() escapes like Playwright's escapeWithQuotes", () => {
  assert.equal(quote("Don't"), "'Don\\'t'");
  assert.equal(quote('say "hi"'), `'say "hi"'`);
  assert.equal(quote('back\\slash'), "'back\\\\slash'");
  assert.equal(quote('two\nlines'), "'two\\nlines'");
});
