import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadLesson } from '../src/content/curriculum';
import mod12 from '../src/content/modules/12-interview-prep';
import * as out from '../src/content/modules/12-interview-prep/real-output';
import * as specs from '../src/content/modules/11-ci-basics/specs';
import * as notes from '../src/content/modules/12-interview-prep/specs';
import { checkCode } from '../src/lesson/validate';
import type { Bi, DoChoose, DoFix, Lesson, RealTaskStep, SayItBackStep, ShowStep } from '../src/content/types';

const lessons: Lesson[] = await Promise.all(mod12.lessons.map(loadLesson));
const doStep = (n: number) => lessons[n - 1].loop[2] as DoFix;
const chooseStep = (n: number) => lessons[n - 1].loop[2] as DoChoose;
const realTask = (n: number) => lessons[n - 1].loop[4] as RealTaskStep;
const show = (n: number) => lessons[n - 1].loop[0] as ShowStep;
/** Returns 'pass', or the English "almost" text she would see. */
const verdict = (n: number, input: string) => {
  const step = doStep(n);
  const r = checkCode(input, step.check);
  return r.result === 'almost' ? (r.say ?? step.check.otherwise).en : r.result;
};

test('Module 12 has six lessons, in order', () => {
  assert.equal(mod12.number, 12);
  assert.equal(mod12.title.en, 'Interview preparation');
  assert.deepEqual(
    mod12.lessons.map((l) => l.id),
    [
      'm12-l01-your-project',
      'm12-l02-questions-everyone-gets',
      'm12-l03-scenario-questions',
      'm12-l04-honest-about-limits',
      'm12-l05-red-flags',
      'm12-l06-questions-to-ask',
    ],
  );
});

test('Module 12 gives her a weak answer to improve in every Do step', () => {
  const kinds = lessons.map((l) => (l.loop[2] as { task: string }).task);
  assert.deepEqual(kinds, ['fix', 'fix', 'choose', 'fix', 'fix', 'choose']);
  // every fix starts from prose, which the app shows in a plain text box
  for (const n of [1, 2, 4, 5]) assert.equal(doStep(n).buggy.lang, 'text');
});

test('every lesson ends its Say it back on a question she can answer out loud', () => {
  for (const l of lessons) {
    const s = l.loop[3] as SayItBackStep;
    assert.match(s.prompt.en, /out loud/i, l.title.en);
    assert.ok(s.keyIdeas.length >= 3, l.title.en);
  }
});

/* ---------- Voice: no sentence over 25 words, in either language ---------- */

function* bis(value: unknown, path: string): Generator<[string, Bi]> {
  if (value && typeof value === 'object' && 'en' in value && 'te' in value && Object.keys(value).length === 2) {
    yield [path, value as Bi];
  } else if (Array.isArray(value)) {
    for (const [i, v] of value.entries()) yield* bis(v, `${path}[${i}]`);
  } else if (value && typeof value === 'object' && !(value instanceof RegExp)) {
    for (const [k, v] of Object.entries(value)) yield* bis(v, `${path}.${k}`);
  }
}

test('no sentence in the module runs past 25 words', () => {
  const tooLong: string[] = [];
  lessons.forEach((lesson, i) => {
    for (const [path, bi] of bis(lesson.loop, `l${i + 1}`)) {
      // the quoted sentences she is shown to choose between are spoken answers, not prose
      if (/options\[\d\]\.label/.test(path)) continue;
      for (const lang of ['en', 'te'] as const) {
        const sentences = bi[lang]
          .replace(/`[^`]*`/g, 'CODE')
          .replace(/\*\*/g, '')
          .split(/[.?!](?=\s|$)|\n+|:\s*$/);
        for (const s of sentences) {
          const words = s.trim().split(/\s+/).filter(Boolean).length;
          if (words > 25) tooLong.push(`${path}.${lang} (${words}): ${s.trim().slice(0, 70)}…`);
        }
      }
    }
  });
  assert.deepEqual(tooLong, []);
});

test('the module is calm: no pressure words anywhere she reads', () => {
  const text = lessons.flatMap((l, i) => [...bis(l.loop, `l${i + 1}`)].map(([, bi]) => bi.en + ' ' + bi.te)).join('\n');
  assert.doesNotMatch(text, /\byou (must|have to|need to|should)\b|\b(only way|guarantee)\b/i);
});

/* ---------- 12.1: the project answer ---------- */

test('12.1: Show uses a different example from the notes, so the numbers are a decision', () => {
  const code = show(1).code!.code;
  for (const n of ['140', '38', '11']) assert.doesNotMatch(code, new RegExp(`\\b${n}\\b`));
});

test('12.1: an answer with the story passes, in any order or wording', () => {
  assert.equal(
    verdict(
      1,
      'I work on a shop checkout suite of 140 tests. It took 38 minutes and 9 tests were flaky. I changed the login to be reused, because it ran 140 times. Now it takes 11 minutes.',
    ),
    'pass',
  );
  // smart quotes, extra spaces and line breaks do not matter
  assert.equal(
    verdict(1, '140 tests, 38 minutes,\n9 flaky.  I cut it to 11 minutes since I removed repeated logins.'),
    'pass',
  );
});

test('12.1: each missing part gets its own pointer', () => {
  const full = 'I have 140 tests. 38 minutes down to 11, with 9 flaky ones. I did it because logins repeated.';
  assert.equal(verdict(1, full), 'pass');
  assert.match(verdict(1, weakWords()), /no number/);
  assert.match(verdict(1, 'I have 140 tests, with 9 flaky, because of sleeps.'), /run time before and after/);
  assert.match(verdict(1, 'I have 140 tests, 38 minutes down to 11, because of logins. I did it.'), /flaky before/);
  assert.match(verdict(1, 'I did it because of logins. 38 minutes to 11, 9 flaky.'), /size first/);
  assert.match(verdict(1, 'We have 140 tests, 38 minutes down to 11, 9 flaky, because of logins.'), /with "I"/);
  assert.match(verdict(1, 'I have 140 tests. 38 minutes down to 11. 9 flaky.'), /add the decision/);
});

function weakWords() {
  return notes.weakProject + ' It was big.';
}

test('12.1: the hint answer uses only facts from the notes, and leaves the noise out', () => {
  const answer = doStep(1).hints[2].code!;
  for (const noise of ['212', 'Dell', '16 GB', 'team of 6']) assert.doesNotMatch(answer, new RegExp(noise));
  for (const fact of ['140', '38', '11', '9']) assert.match(notes.projectNotes, new RegExp(`\\b${fact}\\b`));
});

/* ---------- 12.2: Playwright over Selenium ---------- */

test('12.2: a mechanism and a named cost pass, and a slogan does not', () => {
  assert.equal(
    verdict(
      2,
      'Playwright waits for each element before acting, so I wrote no sleeps. The cost is that it has no real Safari, so Selenium suits some teams.',
    ),
    'pass',
  );
  assert.equal(
    verdict(2, 'Its trace viewer shows me every step of a red test. But my team has a large existing Java suite, so moving is costly.'),
    'pass',
  );
});

test('12.2: each near-miss gets its own pointer', () => {
  assert.match(verdict(2, 'Playwright waits for the element. Playwright is modern. No real Safari.'), /still a slogan/);
  assert.match(verdict(2, 'Playwright is faster. It has no real Safari.'), /no mechanism/);
  assert.match(verdict(2, 'Playwright waits for each element and shows a trace.'), /add the cost/);
});

/* ---------- 12.3: the 90-minute suite ---------- */

test('12.3: the one answer that looks before it spends', () => {
  const right = chooseStep(3).options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /where the 90 minutes go/);
  assert.equal(chooseStep(3).options.length, 4);
  // the right answer is not the first in the list
  assert.notEqual(chooseStep(3).options.findIndex((o) => o.correct), 0);
});

test('12.3: its real task prints the output captured from a run', () => {
  const texts = realTask(3).steps.flatMap((s) => [s.command, s.code?.code]);
  assert.ok(texts.includes('npx playwright test --repeat-each=20 --reporter=line'));
  assert.ok(texts.includes(out.repeatResult));
  assert.match(out.repeatResult, /Running 60 tests using 6 workers/);
  assert.match(out.ciRepeatResult, /Running 15 tests/);
});

/* ---------- 12.4: the bank team ---------- */

test('12.4: an answer that moves some, keeps some and names why', () => {
  assert.equal(
    verdict(
      4,
      'Partly. I would move the modern web app. But Playwright has no IE mode, so Selenium stays for those pages, and Appium stays for the native apps.',
    ),
    'pass',
  );
  assert.equal(
    verdict(
      4,
      'I would keep Selenium for the admin pages that need Internet Explorer, and Appium for the iOS app and the Android app. Only the web app moves.',
    ),
    'pass',
  );
});

test('12.4: each near-miss gets its own pointer', () => {
  assert.match(verdict(4, 'I would move everything to Playwright, it is the best tool.'), /still in it/);
  assert.match(verdict(4, 'I would move the web app and keep Appium for the apps.'), /only open in a mode/);
  assert.match(verdict(4, 'I would move the web app. The IE mode pages stay with Selenium.'), /two apps/);
  assert.match(verdict(4, 'I would move the web app. IE pages and native apps are different, with their own tools.'), /what you would keep/);
});

test('12.4: the team names three situations, and the limits in Show do not name them', () => {
  assert.match(notes.bankTeam, /IE mode/);
  assert.match(notes.bankTeam, /Appium/);
  assert.match(notes.bankTeam, /Java/);
  assert.doesNotMatch(show(4).code!.code, /bank|900|admin pages/i);
});

test('12.4: its real task prints the captured browser list', () => {
  const texts = realTask(4).steps.flatMap((s) => [s.command, s.code?.code]);
  assert.ok(texts.includes('npx playwright install --list'));
  assert.ok(texts.includes(out.browsersResult));
  assert.match(out.browsersResult, /webkit-\d+/);
});

/* ---------- 12.5: six habits ---------- */

const GOOD_FRAMEWORK = doStep(5).hints[2].code!;

test('12.5: the weak answer holds all six habits', () => {
  const w = notes.weakFramework;
  assert.match(w, /Codegen/);
  assert.match(w, /\/\/div\[3\]/);
  assert.match(w, /waitForTimeout\(5000\)/);
  assert.match(w, /retries to 5/);
  assert.match(w, /92 percent/);
  assert.match(w, /developers keep changing/);
  assert.equal(verdict(5, w).startsWith('Almost'), true);
});

test('12.5: removing each habit on its own is not enough, and each gets a pointer', () => {
  const w = notes.weakFramework;
  // one habit left at a time, everything else fixed
  const withHabit = (habit: string) => GOOD_FRAMEWORK + ' ' + habit;
  assert.match(verdict(5, withHabit('Sometimes I add await page.waitForTimeout(5000).')), /fixed pause is still there/);
  assert.match(verdict(5, withHabit('A few locators look like //div[3]/button.')), /still an XPath/);
  assert.match(verdict(5, withHabit('Honestly, I recorded all the tests with Codegen.')), /recorded all the tests/);
  assert.match(verdict(5, withHabit('Retries are set to 5.')), /look at the retries/);
  assert.match(verdict(5, withHabit('We have 92 percent coverage.')), /coverage number/);
  assert.match(verdict(5, withHabit('The developers keep changing the UI.')), /blames the developers/);
  assert.ok(w.length > 0);
});

test('12.5: a habit deleted without a replacement gets a pointer too', () => {
  const none = (s: string) => verdict(5, s);
  const base = GOOD_FRAMEWORK;
  assert.match(none(base.replace(/ Locators are getByRole first, then test ids\./, '')), /took the XPath out|test ids/);
  assert.match(none(base.replace(/I read the trace to find the cause, and I wait for the condition with an assertion\./, 'I fix it.')), /took the pause out|evidence/);
  assert.match(none(base.replace('I use Codegen only to find a locator, which I then rewrite', 'I use Codegen a lot')), /mention Codegen/);
  assert.match(none(base.replace(/We judge quality by the bugs the tests catch before release, not by the coverage number\./, '')), /took the number out/);
  assert.match(none(base.replace(/ When the UI changes, the developers and I agree on test ids together, so nothing surprises us\./, '')), /took the blame out/);
});

test('12.5: naming a habit in order to avoid it is fine', () => {
  assert.equal(
    verdict(
      5,
      'I write the tests by hand. I do not use waitForTimeout: I wait for the condition with an assertion on what changes. Locators are getByRole first. A flaky test goes to the trace, to find the cause, and CI has two retries. Coverage is not how I judge quality: I look at the bugs the tests catch. Developers and I agree on test ids together, and I never use XPath for everything.',
    ),
    'pass',
  );
});

test('12.5: the real task prints the lines the two searches really printed', () => {
  const cmds = realTask(5).steps.map((s) => s.command).filter(Boolean);
  assert.deepEqual(cmds, [
    'Select-String -Path tests\\*.ts -Pattern "waitForTimeout|xpath|\\.only"',
    'Select-String -Path tests\\*.ts -Pattern "locator\\(\'//"',
  ]);
  assert.equal(out.searchFlagged.split('\n').length, 3);
  assert.match(out.searchFlagged, /^tests\\flagged\.spec\.ts:5: {2}await page\.waitForTimeout\(3000\);/);
});

/* ---------- 12.6: asking back ---------- */

test('12.6: the follow-up that asks who looks and whether flaky tests are listed', () => {
  const right = chooseStep(6).options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /who looks at it, and is there a list of the flaky ones/);
  assert.match(chooseStep(6).context!.code, /rerun it until it goes green/);
  // not the first option, and the blunt one is not praised
  assert.notEqual(chooseStep(6).options.findIndex((o) => o.correct), 0);
  const blunt = chooseStep(6).options.find((o) => /just fix/.test(o.label.en))!;
  assert.match(blunt.feedback.en, /sound like blame/);
});

/* ---------- The real tasks use the project she already has ---------- */

test('real tasks run on ci-practice, whose three tests are the ones listed', () => {
  const names = ['the heading is shown', 'a click adds one to the counter', 'an empty name shows an error'];
  for (const n of names) {
    assert.ok(specs.basicsSpec.includes(n));
    assert.ok(out.listResult.includes(n));
    assert.ok(out.runResult.includes(n));
  }
  assert.match(out.listResult, /Total: 3 tests in 1 file/);
  assert.match(out.runResult, /3 passed \(/);
});

test('the notes file sits outside the repository, so nothing private is pushed', () => {
  const cmds = lessons.flatMap((_, i) => realTask(i + 1).steps.map((s) => s.command).filter(Boolean));
  const opens = cmds.filter((c) => c!.startsWith('code '));
  assert.ok(opens.length >= 3);
  for (const c of opens) assert.equal(c, 'code $HOME\\Documents\\playwright-interview.md');
});

test('12.1: a lower-case "i", as a phone keyboard may leave it, still counts as saying what you did', () => {
  assert.equal(
    verdict(1, 'i work on a suite of 140 tests. it took 38 minutes and 9 were flaky. i reused the login because it ran every time. now it takes 11 minutes.'),
    'pass',
  );
  assert.equal(verdict(1, 'I have 140 tests. 38 minutes down to 11, with 9 flaky ones. i did it Because logins repeated.'), 'pass');
  // a lower-case "i" is never told to "say I"
  assert.doesNotMatch(verdict(1, 'i have 140 tests. 38 minutes down to 11. 9 flaky.'), /with "I"/);
  // with nobody doing the work, the pointer is still there
  assert.match(verdict(1, 'We have 140 tests, 38 minutes down to 11, 9 flaky, because of logins.'), /with "I"/);
});

test('12.2: "old" in a plain description is not a slogan, and locators and routing count as mechanisms', () => {
  assert.equal(
    verdict(2, 'I moved our old Selenium suite because Playwright waits for each element before acting. The cost is no real Safari, only WebKit.'),
    'pass',
  );
  for (const mechanism of [
    'Its locators find elements by role, so I stopped writing XPath.',
    'With getByRole I find the button the way a user does.',
    'Strict mode stops a click that matches two buttons.',
    'I can route the API calls and return my own data.',
    'I intercept the network request and check what was sent.',
  ]) {
    assert.equal(verdict(2, `${mechanism} The cost is that the Java binding trails the TypeScript one.`), 'pass', mechanism);
  }
  // slogans and missing parts are still caught
  assert.match(verdict(2, 'Playwright is modern. Its locators find elements by role. No real Safari.'), /still a slogan/);
  assert.match(verdict(2, 'Selenium is old and Playwright is faster. It has no real Safari.'), /no mechanism/);
});

test('12.4: ruling a boast out is not a boast', () => {
  const rest = ' I would keep Selenium for the IE mode pages, and Appium stays for the native apps.';
  assert.equal(verdict(4, 'I would not move the whole team to Playwright.' + rest), 'pass');
  assert.equal(verdict(4, "I wouldn't move the whole team at once." + rest), 'pass');
  assert.equal(verdict(4, 'Playwright is not the best tool for everything here.' + rest), 'pass');
  assert.equal(verdict(4, 'I would never replace everything in one go, and Selenium is not outdated.' + rest), 'pass');
  // said as a claim, it is still pointed out
  assert.match(verdict(4, 'I would move the whole team to Playwright.' + rest), /still in it/);
  assert.match(verdict(4, 'Playwright is the best tool.' + rest), /still in it/);
});

test('12.5: getByText, getByPlaceholder and "user-facing" locators replace the XPath too', () => {
  const xpathLine = 'Locators are getByRole first, then test ids.';
  assert.ok(GOOD_FRAMEWORK.includes(xpathLine));
  // the rest of the good answer must not already name a locator, or this test proves nothing
  const without = GOOD_FRAMEWORK.replace(' ' + xpathLine, '');
  assert.notEqual(verdict(5, without), 'pass');
  for (const replacement of [
    'Locators use getByText for what the user reads.',
    'Locators use getByPlaceholder on the search box.',
    'I use user-facing locators first.',
  ]) {
    assert.equal(verdict(5, without + ' ' + replacement), 'pass', replacement);
  }
});
