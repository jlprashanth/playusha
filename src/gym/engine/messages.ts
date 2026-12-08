import type { Bi } from '../../content/types';

/**
 * Every message the locator gym can show about her INPUT (syntax, refusals)
 * or about what it matched. `{name}`-style placeholders are filled by `say`.
 *
 * Same tone rules as all content (the content checker walks this object as
 * feedback): never "wrong", never "fail", no scores; start near-misses with
 * "Almost — …" / "Daggaraki vachav — …". Technical terms stay English.
 */
export const gymMessages = {
  /* ---------- Syntax ---------- */
  empty: {
    en: 'Type a locator first — something like `page.getByRole(…)`.',
    te: 'Mundu oka locator type cheyyi — `page.getByRole(…)` laantidi.',
  },
  unexpectedChar: {
    en: "Almost — `{ch}` can't go here. A locator is made of `page.`, method names, brackets, commas, and text in quotes.",
    te: 'Daggaraki vachav — `{ch}` ikkada raadu. Locator lo `page.`, method names, brackets, commas, quotes lo text — ive untayi.',
  },
  unclosedString: {
    en: 'Almost — the text that starts with {quote} never closes. Add a matching {quote} at the end of it.',
    te: 'Daggaraki vachav — {quote} tho start ayina text close avvaledu. Daani end lo inko {quote} pettu.',
  },
  startWithPage: {
    en: 'Almost — every locator starts from `page.` Try `page.{name}(…)`.',
    te: 'Daggaraki vachav — prathi locator `page.` tho start avuthundi. `page.{name}(…)` try cheyyi.',
  },
  variable: {
    en: '`{name}` would be a variable in your own test file. In the gym, start from `page.` and write the whole chain.',
    te: '`{name}` nee test file lo oka variable avuthundi. Gym lo `page.` nundi start chesi full chain raayi.',
  },
  pageAlone: {
    en: "Almost — `page` on its own is not a locator yet. Add a method after it, like `page.getByRole('button')`.",
    te: "Daggaraki vachav — `page` okkate inka locator kaadu. Daani tarvatha oka method pettu, `page.getByRole('button')` laaga.",
  },
  optionsObject: {
    en: "Almost — options go in `{ }`, like `{ name: 'Save' }`.",
    te: "Daggaraki vachav — options `{ }` lo untayi, `{ name: 'Save' }` laaga.",
  },
  expectedDot: {
    en: 'Almost — after `{after}` I expected a `.` before the next method.',
    te: 'Daggaraki vachav — `{after}` tarvatha next method mundu `.` undali.',
  },
  expectedMethodName: {
    en: 'Almost — after the `.` I expected a method name, like `getByRole`.',
    te: 'Daggaraki vachav — `.` tarvatha `getByRole` laanti method name undali.',
  },
  missingParens: {
    en: 'Almost — `{name}` needs brackets after it: `{name}(…)`.',
    te: 'Daggaraki vachav — `{name}` tarvatha brackets kaavali: `{name}(…)`.',
  },
  unclosedCall: {
    en: 'Almost — the `(` after `{name}` never closes. Add `)` at the end.',
    te: 'Daggaraki vachav — `{name}` tarvatha unna `(` close avvaledu. End lo `)` pettu.',
  },
  expectedCommaOrClose: {
    en: 'Almost — after {after} I expected `,` or `)`.',
    te: 'Daggaraki vachav — {after} tarvatha `,` leda `)` undali.',
  },
  unclosedObject: {
    en: 'Almost — the `{` that opens the options never closes. Add `}` before the `)`.',
    te: 'Daggaraki vachav — options open chesina `{` close avvaledu. `)` mundu `}` pettu.',
  },
  expectedCommaOrBrace: {
    en: 'Almost — after {after} I expected `,` (for another option) or `}` (to close the options).',
    te: 'Daggaraki vachav — {after} tarvatha `,` (inko option ki) leda `}` (options close cheyyadaniki) undali.',
  },
  expectedPropName: {
    en: "Almost — inside `{ }` each option looks like `name: 'Save'`.",
    te: "Daggaraki vachav — `{ }` lopala prathi option `name: 'Save'` laaga untundi.",
  },
  expectedColon: {
    en: 'Almost — after `{name}` I expected a `:`, like `{name}: …`.',
    te: 'Daggaraki vachav — `{name}` tarvatha `:` undali, `{name}: …` laaga.',
  },
  expectedValue: {
    en: 'Almost — `{name}:` needs a value after it.',
    te: 'Daggaraki vachav — `{name}:` tarvatha oka value undali.',
  },
  unquotedText: {
    en: "Almost — `{word}` needs quotes around it: `'{word}'`. Text in a locator always goes in quotes.",
    te: "Daggaraki vachav — `{word}` ki quotes kaavali: `'{word}'`. Locator lo text eppudu quotes lone untundi.",
  },
  expectedArg: {
    en: 'Almost — I expected a value here: text in quotes, a number, or `{ … }` options.',
    te: 'Daggaraki vachav — ikkada oka value undali: quotes lo text, oka number, leda `{ … }` options.',
  },
  trailing: {
    en: 'Almost — the locator looks finished after `{after}`, but there is more after it: `{extra}`.',
    te: 'Daggaraki vachav — `{after}` daggare locator ayipoyindi, kaani tarvatha inka undi: `{extra}`.',
  },

  /* ---------- Not a locator ---------- */
  expectWrapper: {
    en: 'Just the locator is enough here — leave out `expect(…)`. The line above the page shows how it will be used.',
    te: 'Ikkada locator okkate chaalu — `expect(…)` teeseyyi. Page paina unna line lo idi ela use avthundo undi.',
  },
  action: {
    en: 'Just the locator is enough here — leave off `.{name}(…)`. The gym highlights everything the locator matches.',
    te: 'Ikkada locator okkate chaalu — `.{name}(…)` teeseyyi. Locator match chesina prathi danini gym highlight chesthundi.',
  },
  elementHandle: {
    en: '`{name}` is the older element-handle API. Locators replace it — try a `getBy…` method or `page.locator(…)`.',
    te: '`{name}` paatha element-handle API. Daani badulu locators vachayi — oka `getBy…` method leda `page.locator(…)` try cheyyi.',
  },
  pageMethod: {
    en: '`page.{name}()` is a page method, not a locator. Start with a `getBy…` method or `page.locator(…)`.',
    te: '`page.{name}()` page method, locator kaadu. Oka `getBy…` method leda `page.locator(…)` tho start cheyyi.',
  },

  /* ---------- Real Playwright, not in the gym yet ---------- */
  regex: {
    en: 'Regular expressions like `/Save/i` are real Playwright — they are just not in the gym yet. Use text in quotes here.',
    te: '`/Save/i` laanti regular expressions real Playwright lo unnayi — gym lo inka levu. Ikkada quotes lo text vaadu.',
  },
  template: {
    en: 'Template literals with `${…}` are not in the gym yet — write the text out in quotes.',
    te: '`${…}` unna template literals gym lo inka levu — text ni quotes lo raayi.',
  },
  unsupportedMethod: {
    en: '`.{name}()` is real Playwright — it is just not in the gym yet.',
    te: '`.{name}()` real Playwright lo undi — gym lo inka ledu.',
  },
  unsupportedOption: {
    en: 'The `{name}` option is real Playwright — it is just not in the gym yet.',
    te: '`{name}` option real Playwright lo undi — gym lo inka ledu.',
  },
  locatorOptions: {
    en: '`page.locator()` with options is real Playwright, but not in the gym yet. `.filter({ hasText: … })` after it does the same job here.',
    te: 'Options tho `page.locator()` real Playwright lo undi, kaani gym lo inka ledu. Daani tarvatha `.filter({ hasText: … })` ikkada ade pani chesthundi.',
  },
  cssEngine: {
    en: "`{sel}` uses Playwright's own selector syntax ({what}), which is not in the gym yet. Plain CSS works here, and so do the `getBy…` methods.",
    te: '`{sel}` Playwright sontha selector syntax ({what}) vaaduthundi, adi gym lo inka ledu. Ikkada plain CSS pani chesthundi, `getBy…` methods kuda.',
  },
  cssRoot: {
    en: 'In a real page this selector would involve `{tag}`, and the practice page has no `{tag}` of its own, so it would match differently here. Start from an element on the page.',
    te: 'Real page lo ee selector `{tag}` ni kuda touch chesthundi, kaani practice page ki sontha `{tag}` ledu — anduke ikkada vere laaga match avuthundi. Page lo unna oka element nundi start cheyyi.',
  },
  documentRole: {
    en: "The practice page has no `<html>` element, so `'document'` would match differently here than in a real page. That role is not in the gym.",
    te: "Practice page ki `<html>` element ledu, anduke `'document'` real page lo kanna ikkada vere laaga match avuthundi. Aa role gym lo ledu.",
  },

  /* ---------- Methods and arguments ---------- */
  unknownMethodSuggest: {
    en: '`{name}` is not a locator method. Did you mean `{suggestion}`?',
    te: '`{name}` locator method kaadu. `{suggestion}` ani anukunnava?',
  },
  unknownMethod: {
    en: '`{name}` is not a locator method in the gym. Try `getByRole`, `getByText`, `getByLabel`, `locator` or `filter`.',
    te: '`{name}` gym lo locator method kaadu. `getByRole`, `getByText`, `getByLabel`, `locator` leda `filter` try cheyyi.',
  },
  needsLocator: {
    en: "`.{name}(…)` works on a locator, not on `page`. Put it after one, like `page.getByRole('button').{name}(…)`.",
    te: "`.{name}(…)` locator meeda pani chesthundi, `page` meeda kaadu. Oka locator tarvatha pettu, `page.getByRole('button').{name}(…)` laaga.",
  },
  argMissing: {
    en: 'Almost — `{name}` needs {what} inside the brackets, like `{example}`.',
    te: 'Daggaraki vachav — `{name}` brackets lopala {what} kaavali, `{example}` laaga.',
  },
  argNotString: {
    en: 'Almost — `{name}` takes text in quotes here, like `{example}`.',
    te: 'Daggaraki vachav — `{name}` ikkada quotes lo text teeskuntundi, `{example}` laaga.',
  },
  argTooMany: {
    en: 'Almost — `{name}` takes {count} here, and there is an extra one at the end.',
    te: 'Daggaraki vachav — `{name}` ikkada {count} teeskuntundi, end lo inkokati extra undi.',
  },
  noArgs: {
    en: 'Almost — `.{name}()` takes nothing inside the brackets.',
    te: 'Daggaraki vachav — `.{name}()` brackets lopala emi teeskodu.',
  },
  unknownRoleSuggest: {
    en: "`'{role}'` is not an ARIA role. Did you mean `'{suggestion}'`?",
    te: "`'{role}'` ARIA role kaadu. `'{suggestion}'` ani anukunnava?",
  },
  unknownRole: {
    en: "`'{role}'` is not an ARIA role. Common ones are 'button', 'link', 'textbox', 'checkbox', 'heading', 'row' and 'cell'.",
    te: "`'{role}'` ARIA role kaadu. Ekkuvaga vaadevi: 'button', 'link', 'textbox', 'checkbox', 'heading', 'row', 'cell'.",
  },
  unknownOptionSuggest: {
    en: '`{fn}` does not have a `{name}` option. Did you mean `{suggestion}`?',
    te: '`{fn}` ki `{name}` ane option ledu. `{suggestion}` ani anukunnava?',
  },
  unknownOption: {
    en: '`{fn}` does not have a `{name}` option. It takes: {list}.',
    te: '`{fn}` ki `{name}` ane option ledu. Idi teeskunevi: {list}.',
  },
  duplicateOption: {
    en: 'Almost — `{name}` appears twice in the same `{ }`.',
    te: 'Daggaraki vachav — `{name}` okate `{ }` lo rendu saarlu undi.',
  },
  optionNotBool: {
    en: 'Almost — `{name}` takes `true` or `false`, without quotes.',
    te: 'Daggaraki vachav — `{name}` ki `true` leda `false`, quotes lekunda.',
  },
  optionNotString: {
    en: "Almost — `{name}` takes text in quotes, like `{name}: 'Save'`.",
    te: "Daggaraki vachav — `{name}` ki quotes lo text kaavali, `{name}: 'Save'` laaga.",
  },
  optionNotLevel: {
    en: 'Almost — `level` takes a whole number without quotes, like `level: 2`.',
    te: 'Daggaraki vachav — `level` ki quotes lekunda oka whole number kaavali, `level: 2` laaga.',
  },
  optionRoleOnly: {
    en: "`{name}` only works with these roles: {roles}. `'{role}'` is not one of them, and real Playwright stops with an error here too.",
    te: "`{name}` ee roles tho maatrame pani chesthundi: {roles}. `'{role}'` andulo ledu — real Playwright kuda ikkada error isthundi.",
  },
  testIdNoOptions: {
    en: '`getByTestId` takes just the id. It always matches the whole id exactly, so it has no options.',
    te: '`getByTestId` id okkate teeskuntundi. Adi eppudu full id ni exact ga match chesthundi, anduke options levu.',
  },
  nthNotInt: {
    en: 'Almost — `nth` takes a whole number, counting from 0. `.nth(0)` is the first one.',
    te: 'Daggaraki vachav — `nth` ki 0 nundi count chese whole number kaavali. `.nth(0)` ante first di.',
  },
  filterObject: {
    en: "Almost — `filter` takes options in `{ }`, like `.filter({ hasText: 'Ravi' })`.",
    te: "Daggaraki vachav — `filter` ki `{ }` lo options kaavali, `.filter({ hasText: 'Ravi' })` laaga.",
  },
  cssInvalid: {
    en: "Almost — the browser could not read `{sel}` as a CSS selector. Check the brackets and quotes inside it.",
    te: 'Daggaraki vachav — browser `{sel}` ni CSS selector ga chadavaledu. Daani lopala brackets, quotes chudu.',
  },
  internalError: {
    en: 'The gym tripped over that one — that is on the gym, not your locator. Try writing it a slightly different way.',
    te: 'Gym ikkada tadabadindi — adi gym problem, nee locator di kaadu. Konchem vere laaga raasi chudu.',
  },
} satisfies Record<string, Bi>;

export type GymMessageKey = keyof typeof gymMessages;

/** Fills `{name}` placeholders in both languages. */
export function say(key: GymMessageKey, params: Record<string, string | number> = {}): Bi {
  const fill = (s: string) => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in params ? String(params[k]) : m));
  const t = gymMessages[key];
  return { en: fill(t.en), te: fill(t.te) };
}
