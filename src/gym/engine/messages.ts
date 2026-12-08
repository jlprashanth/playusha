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
  /* ---------- Judging what it matched ---------- */
  judgeStrictIncludes: {
    en: 'Almost — strict mode stopped this one. It matched {n} elements, and `.click()` needs exactly one. Your target is in there: it is number {pos}. Narrow it down to just that one.',
    te: 'Daggaraki vachav — strict mode ikkada aapesindi. Idi {n} elements ni match chesindi, kaani `.click()` ki exactly okkati kaavali. Nee target andulo undi: number {pos}. Daanni okkadaanike narrow cheyyi.',
  },
  judgeStrictExcludes: {
    en: 'Almost — strict mode stopped this one. It matched {n} elements, and `.click()` needs exactly one. None of these is the one the task asks for, so look at the page again for what makes that one different.',
    te: 'Daggaraki vachav — strict mode ikkada aapesindi. Idi {n} elements ni match chesindi, kaani `.click()` ki exactly okkati kaavali. Task adigindi veetilo ledu — page ni malli chudu, aa element ni vere vaatinunchi edi veru chesthundo.',
  },
  judgeOneOther: {
    en: 'Strict mode is happy — exactly one match — but it is `{preview}`, not the one the task asks for.',
    te: 'Strict mode ki ok — exactly okka match — kaani adi `{preview}`, task adigindi kaadu.',
  },
  judgeNone: {
    en: 'No elements matched `{locator}`.',
    te: '`{locator}` ki edi match avvaledu.',
  },
  judgeCountSubset: {
    en: 'Almost — that matched {got} of the {want}. Look at what is different about the other {missing}.',
    te: 'Daggaraki vachav — {want} lo {got} match ayyayi. Migilina {missing} lo emi veru undo chudu.',
  },
  judgeCountSuperset: {
    en: 'Almost — that matched all {want}, plus {extra} more. The extra ones are outlined in a different colour.',
    te: 'Daggaraki vachav — {want} anni match ayyayi, inka {extra} extra kuda. Extra vaatiki vere colour outline undi.',
  },
  judgeCountPartial: {
    en: 'Almost — that matched {got}: {hit} of the {want} the task asks for, plus {extra} it does not ask for.',
    te: 'Daggaraki vachav — idi {got} match chesindi: task adigina {want} lo {hit}, inka task adagani {extra}.',
  },

  /* ---------- Why nothing matched (facts, not verdicts) ---------- */
  diagFirstStep: {
    en: '`{step}` found nothing on this page.',
    te: '`{step}` ki ee page lo emi dorakaledu.',
  },
  diagInside: {
    en: '`{before}` found {count}; then `.{step}` found nothing inside them.',
    te: '`{before}` ki {count} dorikayi; tarvatha `.{step}` ki vaati lopala emi dorakaledu.',
  },
  diagFilter: {
    en: '`{before}` found {count}; then `.{step}` kept none of them.',
    te: '`{before}` ki {count} dorikayi; tarvatha `.{step}` vaatilo okkatini kuda unchaledu.',
  },
  diagNth: {
    en: '`{before}` found {count}, so `.{step}` points past the end. Counting starts at 0.',
    te: '`{before}` ki {count} dorikayi, anduke `.{step}` end ni daati veltundi. Counting 0 nundi start avuthundi.',
  },
  diagRoleNone: {
    en: "Nothing here has the role `'{role}'`.",
    te: "Ikkada `'{role}'` role unnadi edi ledu.",
  },
  diagRoleName: {
    en: "Here there {count} with role `'{role}'`, but none whose accessible name contains `'{name}'`.",
    te: "Ikkada `'{role}'` role tho {countTe} unnayi, kaani evvari accessible name lo `'{name}'` ledu.",
  },
  diagExact: {
    en: 'With `exact: true` the whole text has to match, capitals included. Without it, {count} would match.',
    te: '`exact: true` unte full text match avvali, capitals tho saha. Adi lekunda {count} match avthayi.',
  },
  diagTextNone: {
    en: "No element's text contains `'{value}'` here.",
    te: "Ikkada ye element text lo `'{value}'` ledu.",
  },
  diagLabelNone: {
    en: "No label, aria-label or aria-labelledby text contains `'{value}'` here. A placeholder is not a label.",
    te: "Ikkada ye label, aria-label leda aria-labelledby text lo `'{value}'` ledu. Placeholder label kaadu.",
  },
  diagAttrNone: {
    en: "No `{attr}` attribute contains `'{value}'` here.",
    te: "Ikkada ye `{attr}` attribute lo `'{value}'` ledu.",
  },
  diagTestIdNone: {
    en: "No element has `data-testid` exactly `'{value}'`. Test ids always match the whole id.",
    te: "Ye element ki `data-testid` exactly `'{value}'` ledu. Test ids eppudu full id ne match chesthayi.",
  },
  diagCssNone: {
    en: 'The CSS selector `{sel}` matched nothing here.',
    te: 'CSS selector `{sel}` ki ikkada edi match avvaledu.',
  },

  /* ---------- "Worth knowing" after a pass: facts about the page or Playwright ---------- */
  noteNth: {
    en: 'Worth knowing: `.{method}()` picks by position, so it depends on the order on the page. If these were sorted differently, the same locator would point at a different element. Text or a role name that belongs to the element stays with it.',
    te: 'Telusukovalsindi: `.{method}()` position batti pick chesthundi, anduke page meedi order meeda depend avuthundi. Ivi vere order lo unte, ade locator vere element ni chupisthundi. Element ki sontha text leda role name daanitho ne untayi.',
  },
  noteCss: {
    en: 'Worth knowing: `{part}` comes from how this page is built and styled, and a redesign can change it without anything changing for the user. Roles, names and text are what the user sees.',
    te: 'Telusukovalsindi: `{part}` ee page ni ela build/style chesaro daani nundi vasthundi — user ki emi maarakapoyina redesign lo adi maaripovachu. Roles, names, text — ivi user chuse vi.',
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
