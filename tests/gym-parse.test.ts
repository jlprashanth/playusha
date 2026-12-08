import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildLocator, type Step } from '../src/gym/engine/build';
import { GymInputError } from '../src/gym/engine/errors';
import { gymMessages, type GymMessageKey } from '../src/gym/engine/messages';

/** Steps without spans, for readable assertions. */
function steps(src: string): Omit<Step, 'span'>[] {
  return buildLocator(src).steps.map(({ span: _span, ...rest }) => {
    for (const k of Object.keys(rest) as (keyof typeof rest)[]) if (rest[k] === undefined) delete rest[k];
    return rest;
  });
}

/** Asserts the input is refused with a given message, kind and caret position. */
function refused(src: string, key: GymMessageKey, kind: GymInputError['kind'], at?: string | number) {
  try {
    buildLocator(src);
  } catch (e) {
    assert.ok(e instanceof GymInputError, `expected a GymInputError for ${src}, got ${e}`);
    const template = gymMessages[key].en.split('{')[0];
    assert.ok(e.bi.en.startsWith(template), `for ${src}\n  expected message "${key}"\n  got: ${e.bi.en}`);
    assert.equal(e.kind, kind, `kind for ${src}`);
    if (typeof at === 'string') assert.equal(src.slice(e.start, e.end), at, `caret for ${src}`);
    if (typeof at === 'number') assert.equal(e.start, at, `caret for ${src}`);
    assert.ok(e.bi.te.trim().length > 0);
    return e;
  }
  assert.fail(`expected ${src} to be refused with ${key}`);
}

/* ---------- What parses ---------- */

test('getByRole with every supported option', () => {
  assert.deepEqual(steps("page.getByRole('button', { name: 'Save', exact: true, disabled: false })"), [
    { kind: 'role', role: 'button', name: 'Save', exact: true, disabled: false },
  ]);
  assert.deepEqual(steps("page.getByRole('heading', { level: 2 })"), [{ kind: 'role', role: 'heading', level: 2 }]);
  assert.deepEqual(steps("page.getByRole('checkbox', { checked: true })"), [{ kind: 'role', role: 'checkbox', checked: true }]);
});

test('the text-like methods, test id and CSS', () => {
  assert.deepEqual(steps("page.getByLabel('Email')"), [{ kind: 'label', value: 'Email' }]);
  assert.deepEqual(steps("page.getByPlaceholder('Search')"), [{ kind: 'placeholder', value: 'Search' }]);
  assert.deepEqual(steps("page.getByText('Welcome', { exact: true })"), [{ kind: 'text', value: 'Welcome', exact: true }]);
  assert.deepEqual(steps("page.getByAltText('Logo')"), [{ kind: 'alt', value: 'Logo' }]);
  assert.deepEqual(steps("page.getByTitle('View cart')"), [{ kind: 'title', value: 'View cart' }]);
  assert.deepEqual(steps("page.getByTestId('submit')"), [{ kind: 'testid', value: 'submit' }]);
  assert.deepEqual(steps("page.locator('form button.primary')"), [{ kind: 'css', selector: 'form button.primary' }]);
});

test('chaining, filter and position', () => {
  assert.deepEqual(
    steps("page.getByRole('row').filter({ hasText: 'Ravi', hasNotText: 'Teja' }).getByRole('button').nth(-1)"),
    [
      { kind: 'role', role: 'row' },
      { kind: 'filter', hasText: 'Ravi', hasNotText: 'Teja' },
      { kind: 'role', role: 'button' },
      { kind: 'nth', method: 'nth', index: -1 },
    ],
  );
  assert.deepEqual(steps("page.locator('li').first()").at(-1), { kind: 'nth', method: 'first', index: 0 });
  assert.deepEqual(steps("page.locator('li').last()").at(-1), { kind: 'nth', method: 'last', index: -1 });
});

test('quotes: double, backtick, iOS smart quotes, escapes', () => {
  assert.deepEqual(steps('page.getByText("Don\'t")'), [{ kind: 'text', value: "Don't" }]);
  assert.deepEqual(steps('page.getByText(`Welcome`)'), [{ kind: 'text', value: 'Welcome' }]);
  assert.deepEqual(steps('page.getByText(‘Welcome’)'), [{ kind: 'text', value: 'Welcome' }]);
  assert.deepEqual(steps('page.getByText(“Welcome”)'), [{ kind: 'text', value: 'Welcome' }]);
  assert.deepEqual(steps("page.getByText('it\\'s')"), [{ kind: 'text', value: "it's" }]);
});

test('await, a trailing semicolon, newlines, trailing commas and quoted keys are fine', () => {
  assert.equal(steps("await page.getByRole('button');").length, 1);
  assert.equal(steps("page\n  .getByRole('row')\n  .getByRole('button', { 'name': 'Cancel', },)").length, 2);
});

/* ---------- Syntax, with the caret in the right place ---------- */

test('empty input', () => refused('   ', 'empty', 'syntax'));
test('unclosed options object points at the )', () =>
  refused("page.getByRole('button', { name: 'Save' )", 'unclosedObject', 'syntax', ')'));
test('unclosed call points at the end', () => {
  const src = "page.getByRole('button'";
  refused(src, 'unclosedCall', 'syntax', src.length);
});
test('unclosed string points at the opening quote', () => refused("page.getByText('Welcome)", 'unclosedString', 'syntax', 15));
test('missing comma between arguments', () =>
  refused("page.getByRole('button' { name: 'Save' })", 'expectedCommaOrClose', 'syntax', '{'));
test('missing comma between options', () =>
  refused("page.getByRole('button', { name: 'Save' exact: true })", 'expectedCommaOrBrace', 'syntax', 'exact'));
test('unquoted text', () => refused('page.getByRole(button)', 'unquotedText', 'syntax', 'button'));
test('unquoted option value', () => refused("page.getByRole('button', { name: Save })", 'unquotedText', 'syntax', 'Save'));
test('missing colon', () => refused("page.getByRole('button', { name 'Save' })", 'expectedColon', 'syntax', "'Save'"));
test('missing value', () => refused("page.getByRole('button', { name: })", 'expectedValue', 'syntax', '}'));
test('bad option name position', () => refused("page.getByRole('button', { 4: 'x' })", 'expectedPropName', 'syntax', '4'));
test('method without brackets', () => refused('page.getByRole', 'missingParens', 'syntax', 'getByRole'));
test('dot with nothing after it', () => refused('page.', 'expectedMethodName', 'syntax'));
test('page on its own', () => refused('page', 'pageAlone', 'syntax'));
test('two locators without a dot', () =>
  refused("page.getByRole('row') getByRole('button')", 'expectedDot', 'syntax', 'getByRole'));
test('something extra after the locator', () => refused("page.getByRole('row'))", 'trailing', 'syntax', ')'));
test('a character that cannot appear', () => refused("page.getByRole('row')[0]", 'unexpectedChar', 'syntax', '['));
test('missing page.', () => refused("getByRole('button')", 'startWithPage', 'syntax', 'getByRole'));
test('a variable instead of page', () => refused("row.getByRole('button')", 'variable', 'syntax', 'row'));
test('missing argument value', () => refused("page.getByRole(, 'x')", 'expectedArg', 'syntax', ','));

/* ---------- Methods, arguments and options ---------- */

test('typo in a method name gets a suggestion', () => {
  const e = refused("page.getByRol('button')", 'unknownMethodSuggest', 'syntax', 'getByRol');
  assert.match(e.bi.en, /Did you mean `getByRole`/);
  refused("page.getbytext('x')", 'unknownMethodSuggest', 'syntax');
});
test('unknown method far from any real one', () => refused("page.findTheThing('x')", 'unknownMethod', 'syntax'));
test('role typo and Selenium-style role names get a suggestion', () => {
  assert.match(refused("page.getByRole('btn')", 'unknownRoleSuggest', 'syntax', "'btn'").bi.en, /'button'/);
  assert.match(refused("page.getByRole('buton')", 'unknownRoleSuggest', 'syntax').bi.en, /'button'/);
  assert.match(refused("page.getByRole('Button')", 'unknownRoleSuggest', 'syntax').bi.en, /'button'/);
  assert.match(refused("page.getByRole('tr')", 'unknownRoleSuggest', 'syntax').bi.en, /'row'/);
});
test('an unknown role with nothing close', () => refused("page.getByRole('zzzzzzzz')", 'unknownRole', 'syntax'));
test('option typo gets a suggestion', () =>
  assert.match(refused("page.getByRole('button', { naem: 'Save' })", 'unknownOptionSuggest', 'syntax', 'naem').bi.en, /`name`/));
test('an option the method does not have', () =>
  refused("page.getByText('Hi', { name: 'x' })", 'unknownOption', 'syntax', 'name'));
test('duplicate option', () => refused("page.getByRole('button', { name: 'a', name: 'b' })", 'duplicateOption', 'syntax'));
test('exact in quotes', () => refused("page.getByText('Hi', { exact: 'true' })", 'optionNotBool', 'syntax', "'true'"));
test('name as a number', () => refused("page.getByRole('button', { name: 5 })", 'optionNotString', 'syntax', '5'));
test('level in quotes', () => refused("page.getByRole('heading', { level: '2' })", 'optionNotLevel', 'syntax', "'2'"));
test('checked on a button (Playwright refuses this too)', () =>
  refused("page.getByRole('button', { checked: true })", 'optionRoleOnly', 'syntax', 'checked'));
test('level on a button', () => refused("page.getByRole('button', { level: 1 })", 'optionRoleOnly', 'syntax', 'level'));
test('missing role', () => refused('page.getByRole()', 'argMissing', 'syntax', 'getByRole'));
test('role as a number', () => refused('page.getByRole(5)', 'argNotString', 'syntax', '5'));
test('options not in braces', () => refused("page.getByRole('button', 'Save')", 'optionsObject', 'syntax', "'Save'"));
test('too many arguments', () => refused("page.getByRole('button', {}, {})", 'argTooMany', 'syntax'));
test('getByTestId has no options', () => refused("page.getByTestId('x', { exact: true })", 'testIdNoOptions', 'syntax'));
test('nth needs a whole number', () => {
  refused("page.locator('li').nth('2')", 'nthNotInt', 'syntax', "'2'");
  refused("page.locator('li').nth(1.5)", 'nthNotInt', 'syntax', '1.5');
  refused("page.locator('li').nth()", 'nthNotInt', 'syntax');
});
test('first() takes nothing', () => refused("page.locator('li').first(1)", 'noArgs', 'syntax', '1'));
test('filter needs an object', () => refused("page.locator('li').filter('Ravi')", 'filterObject', 'syntax', "'Ravi'"));
test('filter/first/nth need a locator before them', () => refused('page.first()', 'needsLocator', 'syntax', 'first'));

/* ---------- Not a locator ---------- */

test('expect(...) wrapper', () => refused("expect(page.getByRole('button')).toBeVisible()", 'expectWrapper', 'not-locator', 'expect'));
test('an action at the end', () => refused("page.getByRole('button').click()", 'action', 'not-locator', 'click'));
test('a page method', () => refused("page.goto('https://x.test')", 'pageMethod', 'not-locator', 'goto'));
test('page-level action is a page method too', () => refused("page.click('button')", 'pageMethod', 'not-locator'));
test('element-handle API', () => {
  refused("page.$('button')", 'elementHandle', 'not-locator', '$');
  refused("page.waitForSelector('button')", 'elementHandle', 'not-locator');
});

/* ---------- Real Playwright, not in the gym yet ---------- */

test('regex', () => refused("page.getByRole('button', { name: /save/i })", 'regex', 'unsupported', '/save/i'));
test('regex as the first argument', () => refused('page.getByText(/Welcome/)', 'regex', 'unsupported', '/Welcome/'));
test('template literal with ${}', () => refused('page.getByText(`Hi ${name}`)', 'template', 'unsupported'));
test('.or() and .and()', () => {
  refused("page.getByRole('button').or(page.getByRole('link'))", 'unsupportedMethod', 'unsupported', 'or');
  refused("page.getByRole('button').and(page.getByTitle('x'))", 'unsupportedMethod', 'unsupported', 'and');
});
test('getByRole options not in the gym', () => {
  refused("page.getByRole('button', { pressed: true })", 'unsupportedOption', 'unsupported', 'pressed');
  refused("page.getByRole('button', { includeHidden: true })", 'unsupportedOption', 'unsupported', 'includeHidden');
});
test('filter has / visible not in the gym', () => {
  refused("page.locator('li').filter({ has: 'x' })", 'unsupportedOption', 'unsupported', 'has');
  refused("page.locator('li').filter({ visible: true })", 'unsupportedOption', 'unsupported', 'visible');
  refused("page.locator('li').filter({ has: page.getByRole('button') })", 'unsupportedOption', 'unsupported', 'page');
});
test('locator() with options', () => refused("page.locator('li', { hasText: 'x' })", 'locatorOptions', 'unsupported'));
test("Playwright's own selector syntax in locator()", () => {
  for (const s of ['text=Save', '//button', 'xpath=//button', 'li >> text=Save', 'button:has-text("Save")', 'button:visible', '"Save"', 'internal:role=button'])
    refused(`page.locator('${s.replace(/'/g, "\\'")}')`, 'cssEngine', 'unsupported');
});
test('selectors that depend on html/body/:root', () => {
  refused("page.locator('body > header')", 'cssRoot', 'unsupported');
  refused("page.locator('html button')", 'cssRoot', 'unsupported');
  refused("page.locator(':root button')", 'cssRoot', 'unsupported');
});
test("plain CSS that only looks similar is fine", () => {
  assert.equal(steps("page.locator('.bodyText, #html-preview, [data-text=x], a:hover')").length, 1);
});
test("getByRole('document') is refused (the mock page has no <html>)", () =>
  refused("page.getByRole('document')", 'documentRole', 'unsupported'));
