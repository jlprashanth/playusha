import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { loadLesson } from '../src/content/curriculum';
import mod11 from '../src/content/modules/11-ci-basics';
import * as out from '../src/content/modules/11-ci-basics/real-output';
import * as specs from '../src/content/modules/11-ci-basics/specs';
import { checkCode } from '../src/lesson/validate';
import type { Bi, DoChoose, DoFix, DoWrite, Lesson, RealTaskStep } from '../src/content/types';

const lessons: Lesson[] = await Promise.all(mod11.lessons.map(loadLesson));
const doStep = (n: number) => lessons[n - 1].loop[2] as DoFix | DoWrite;
const chooseStep = (n: number) => lessons[n - 1].loop[2] as DoChoose;
const realTask = (n: number) => lessons[n - 1].loop[4] as RealTaskStep;
/** Returns 'pass', or the English "almost" text she would see. */
const verdict = (n: number, input: string) => {
  const step = doStep(n);
  const r = checkCode(input, step.check);
  return r.result === 'almost' ? (r.say ?? step.check.otherwise).en : r.result;
};

test('Module 11 has seven lessons, in order', () => {
  assert.equal(mod11.number, 11);
  assert.equal(mod11.title.en, 'Running tests in CI');
  assert.deepEqual(
    mod11.lessons.map((l) => l.id),
    [
      'm11-l01-what-ci-is',
      'm11-l02-first-workflow',
      'm11-l03-npm-ci',
      'm11-l04-artifacts',
      'm11-l05-ci-only-settings',
      'm11-l06-docker',
      'm11-l07-tiers-and-sharding',
    ],
  );
});

test('Module 11 varies its Do steps, and no two neighbours match', () => {
  const kinds = lessons.map((l) => (l.loop[2] as { task: string }).task);
  assert.deepEqual(kinds, ['choose', 'write', 'choose', 'write', 'fix', 'choose', 'write']);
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

/* ---------- 11.1, 11.3 and 11.6: one right answer each ---------- */

test('11.1: Team C is the only one that has all three parts', () => {
  const right = chooseStep(1).options.filter((o) => o.correct);
  assert.deepEqual(right.map((o) => o.label.en), ['Team C']);
  assert.match((chooseStep(1).context as { code: string }).code, /Team C {3}A file in the repo starts the suite on every push and pull request/);
});

test('11.3: the right fix regenerates and commits the lock file', () => {
  const right = chooseStep(3).options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /Run `npm install` on your laptop.*commit it and push/);
  assert.match(chooseStep(3).context!.code, /Invalid: lock file's @playwright\/test@1\.60\.0 does not satisfy/);
});

test('11.6: the right fix moves the image tag to the pinned version', () => {
  const right = chooseStep(6).options.filter((o) => o.correct);
  assert.equal(right.length, 1);
  assert.match(right[0].label.en, /image tag to `v1\.65\.2-noble`/);
});

/* ---------- 11.2: Firefox ---------- */

test('11.2: Firefox with its libraries, written any of the ways that work', () => {
  assert.equal(verdict(2, 'npx playwright install --with-deps firefox'), 'pass');
  assert.equal(verdict(2, '- run: npx playwright install --with-deps firefox'), 'pass');
  assert.equal(verdict(2, 'run: npx playwright install firefox --with-deps'), 'pass');
  assert.equal(verdict(2, 'npx playwright install --with-deps firefox;'), 'pass');
});

test('11.2: each near-miss gets its own pointer', () => {
  assert.match(verdict(2, 'npx playwright install-deps firefox'), /does not download Firefox/);
  assert.match(verdict(2, 'npx playwright install --with-deps chromium'), /not that browser/);
  assert.match(verdict(2, 'npx playwright install --with-deps'), /downloads every browser/);
  assert.match(verdict(2, 'npx playwright install firefox'), /also needs the libraries/);
  assert.match(verdict(2, 'npx playwright install'), /also needs the libraries/);
});

/* ---------- 11.4: the traces step ---------- */

const traces = (extra: { ifLine?: string | null; name?: string; path?: string; days?: string } = {}) => {
  const ifLine = extra.ifLine === undefined ? 'if: ${{ !cancelled() }}' : extra.ifLine;
  return [
    '- uses: actions/upload-artifact@v7',
    ...(ifLine ? [`  ${ifLine}`] : []),
    '  with:',
    `    name: ${extra.name ?? 'traces'}`,
    `    path: ${extra.path ?? 'test-results/'}`,
    `    retention-days: ${extra.days ?? '7'}`,
  ].join('\n');
};

test('11.4: the upload step, with any condition that still runs after a red step', () => {
  assert.equal(verdict(4, traces()), 'pass');
  assert.equal(verdict(4, traces({ ifLine: 'if: ${{ always() }}' })), 'pass');
  assert.equal(verdict(4, traces({ ifLine: 'if: ${{ failure() }}' })), 'pass');
  assert.equal(verdict(4, traces({ ifLine: 'if: always()' })), 'pass');
  assert.equal(verdict(4, traces({ path: 'test-results' })), 'pass');
  assert.equal(verdict(4, traces({ path: '"test-results/"', name: '"traces"' })), 'pass');
  assert.equal(verdict(4, traces().replace('@v7', '@v4')), 'pass');
});

test('11.4: each near-miss gets its own pointer', () => {
  assert.match(verdict(4, traces({ ifLine: null })), /every later step is skipped/);
  assert.match(verdict(4, traces({ ifLine: 'if: ${{ success() }}' })), /`success\(\)` is what a step already has/);
  assert.match(verdict(4, traces({ path: 'playwright-report/' })), /look at `path`/);
  assert.match(verdict(4, traces({ name: 'playwright-report' })), /look at `name`/);
  assert.match(verdict(4, traces({ days: '14' })), /`retention-days`/);
  assert.match(verdict(4, '- run: upload test-results'), /done by an action/);
});

/* ---------- 11.5: both settings the other way round ---------- */

test('11.5: the starting config does not pass, and each way of writing the fix does', () => {
  const buggy = (doStep(5) as DoFix).buggy.code;
  assert.notEqual(verdict(5, buggy), 'pass');
  assert.match(verdict(5, buggy), /look at `forbidOnly`/);
  const fixed = buggy.replace('forbidOnly: !inCI', 'forbidOnly: inCI').replace('retries: inCI ? 0 : 2', 'retries: inCI ? 2 : 0');
  assert.equal(verdict(5, fixed), 'pass');
  assert.equal(verdict(5, fixed.replace('forbidOnly: inCI', 'forbidOnly: !!process.env.CI')), 'pass');
  assert.equal(verdict(5, fixed.replace('retries: inCI ? 2 : 0', 'retries: process.env.CI ? 2 : 0')), 'pass');
});

test('11.5: fixing one setting points at the other', () => {
  const buggy = (doStep(5) as DoFix).buggy.code;
  assert.match(verdict(5, buggy.replace('retries: inCI ? 0 : 2', 'retries: inCI ? 2 : 0')), /look at `forbidOnly`/);
  assert.match(verdict(5, buggy.replace('forbidOnly: !inCI', 'forbidOnly: inCI')), /look at `retries`/);
});

/* ---------- 11.7: machine 3 of 4, without the smoke tests ---------- */

test('11.7: the shard and the opposite of the tag, in either order', () => {
  assert.equal(verdict(7, 'npx playwright test --shard=3/4 --grep-invert "@smoke"'), 'pass');
  assert.equal(verdict(7, "npx playwright test --shard=3/4 --grep-invert '@smoke'"), 'pass');
  assert.equal(verdict(7, 'npx playwright test --grep-invert "@smoke" --shard=3/4'), 'pass');
  assert.equal(verdict(7, 'npx playwright test --shard 3/4 --grep-invert=@smoke'), 'pass');
});

test('11.7: each near-miss gets its own pointer', () => {
  assert.match(verdict(7, 'npx playwright test --shard=3/4 --grep "@smoke"'), /leave them out/);
  assert.match(verdict(7, 'npx playwright test --shard=4/3 --grep-invert "@smoke"'), /machine 3 of 4/);
  assert.match(verdict(7, 'npx playwright test --shard=3/4'), /also runs the `@smoke` tests/);
  assert.match(verdict(7, 'npx playwright test --grep-invert "@smoke"'), /not its own slice/);
});

/* ---------- The files in specs.ts are what the lessons say they are ---------- */

test('the real tasks paste the files from specs.ts', () => {
  const pasted = (n: number) => realTask(n).steps.flatMap((s) => (s.code ? [s.code.code] : []));
  assert.ok(pasted(1).includes(specs.gitignoreFile));
  assert.ok(pasted(1).includes(specs.configV1));
  assert.ok(pasted(1).includes(specs.basicsSpec));
  assert.ok(pasted(2).includes(specs.workflowV1));
  assert.ok(pasted(4).includes(specs.workflowV2));
  assert.ok(pasted(5).includes(specs.configV2));
  assert.ok(pasted(5).includes(specs.deadSpec));
  assert.ok(pasted(6).includes(specs.workflowDocker));
  assert.ok(pasted(7).includes(specs.taggedSpec));
  assert.ok(pasted(7).includes(specs.workflowSmoke));
  assert.ok(pasted(7).includes(specs.workflowNightly));
});

test('every Do answer that is a file or a line is the one the real task uses', () => {
  // 11.4: the traces step is the second upload in the workflow she pastes, apart from the artifact name
  const answer = (doStep(4).hints[2] as { code: string }).code;
  assert.match(answer, /if: \$\{\{ !cancelled\(\) \}\}/);
  assert.match(specs.workflowV2, /actions\/upload-artifact@v7\n {8}if: \$\{\{ !cancelled\(\) \}\}\n {8}with:\n {10}name: test-results\n {10}path: test-results\//);
  // 11.5: the fixed settings are the ones in the config she pastes
  assert.match(specs.configV2, /forbidOnly: inCI,/);
  assert.match(specs.configV2, /retries: inCI \? 2 : 0,/);
  assert.match(specs.configV2, /maxFailures: inCI \? 5 : 0,/);
  assert.match(specs.configV2, /trace: 'on-first-retry'/);
  assert.match(specs.configV2, /fullyParallel: true/);
});

test('the workflows say what the lessons say about them', () => {
  const steps = ['actions/checkout@v7', 'actions/setup-node@v7', 'cache: npm', 'npm ci', 'npx playwright install --with-deps chromium', 'npx playwright test'];
  let last = -1;
  for (const s of steps) {
    const at = specs.workflowV1.indexOf(s, last + 1);
    assert.ok(at > last, `${s} comes after the step before it`);
    last = at;
  }
  assert.doesNotMatch(specs.workflowV1, /npm install/);
  assert.doesNotMatch(specs.workflowNoInstall, /playwright install/);
  assert.match(specs.workflowV2.split('npx playwright test')[1], /if: \$\{\{ !cancelled\(\) \}\}[\s\S]*if: \$\{\{ !cancelled\(\) \}\}/);
  assert.doesNotMatch(specs.uploadNoIf, /if:/);
  assert.match(specs.workflowDocker, /image: mcr\.microsoft\.com\/playwright:v1\.65\.2-noble/);
  assert.match(specs.workflowDocker, /options: --ipc=host/);
  assert.doesNotMatch(specs.workflowDocker, /playwright install/);
  assert.match(specs.workflowDockerOld, /v1\.60\.0-noble/);
  assert.match(specs.workflowSmoke, /--grep "@smoke"/);
  assert.match(specs.workflowNightly, /--shard=\$\{\{ matrix\.shard \}\}\/3/);
  assert.match(specs.workflowNightly, /name: test-results-shard-\$\{\{ matrix\.shard \}\}/);
  assert.match(specs.workflowNightly, /workflow_dispatch/);
});

test('every workflow is indented with spaces and uses a tagged version of each action', () => {
  for (const [name, text] of Object.entries(specs)) {
    if (!name.startsWith('workflow')) continue;
    assert.doesNotMatch(text, /\t/, name);
    for (const m of text.matchAll(/uses: (\S+)/g)) assert.match(m[1], /@v\d+$/, `${name}: ${m[1]}`);
  }
});

test('the specs match the tests in the captured output', () => {
  assert.equal((specs.basicsSpec.match(/^test\(/gm) ?? []).length, 3);
  assert.match(specs.brokenSpec, /toHaveText\('2'\)/);
  assert.match(specs.onlySpec, /test\.only\('a click adds one to the counter'/);
  assert.equal((specs.taggedSpec.match(/\{ tag: '@smoke' \}/g) ?? []).length, 2);
  assert.match(specs.configV1, /fullyParallel: true/);
  assert.match(specs.configV1, /trace: 'retain-on-failure'/);
  assert.match(specs.gitignoreFile, /node_modules\/\ntest-results\/\nplaywright-report\//);
});

/* ---------- The captured output is what the lessons say it is ---------- */

test('the captured runs show what the lessons quote', () => {
  assert.match(out.localPassed, /Running 3 tests using 3 workers/);
  assert.match(out.localPassed, /3 passed/);
  assert.match(out.brokenResult, /Expected: "2"\nReceived: "1"/);
  assert.match(out.brokenResult, /attachment #2: trace \(application\/zip\)/);
  assert.match(out.brokenResult, /npx playwright show-trace test-results\\basics-a-click-adds-one-to-the-counter-chromium\\trace\.zip/);
  assert.match(out.brokenResult, /1 failed[\s\S]*2 passed/);
  assert.match(out.resultsListing, /basics-a-click-adds-one-to-the-counter-chromium\\trace\.zip/);
  assert.match(out.noBrowsersResult, /Executable doesn't exist at/);
  assert.match(out.noBrowsersResult, /Looks like Playwright was just installed or updated\./);
  assert.match(out.npmCiMismatch, /npm error code EUSAGE/);
  assert.match(out.npmCiMismatch, /Invalid: lock file's @playwright\/test@1\.60\.0 does not satisfy @playwright\/test@1\.65\.2/);
  assert.match(out.npmCiTilde, /Invalid: lock file's @playwright\/test@1\.65\.2 does not satisfy @playwright\/test@1\.64\.1/);
  assert.match(out.npmInstallResult, /└── @playwright\/test@1\.65\.2/);
  assert.match(out.lockLs, /└── @playwright\/test@1\.60\.0/);
  assert.match(out.onlyCIResult, /item focused with '\.only' is not allowed due to the 'forbidOnly' option/);
  assert.match(out.onlyLocalResult, /Running 1 test using 1 worker[\s\S]*1 passed/);
  assert.match(out.retriesResult, /\(retry #1\)[\s\S]*\(retry #2\)/);
  assert.match(out.retriesResult, /1 failed[\s\S]*2 passed/);
  assert.match(out.retriesListing, /retry1\\trace\.zip/);
  assert.doesNotMatch(out.retriesListing, /retry2\\trace\.zip/);
  assert.match(out.deadResult, /Testing stopped early after 5 maximum allowed failures\./);
  assert.match(out.deadResult, /5 failed/);
  assert.match(out.deadResult, /3 did not run/);
  assert.match(out.deadResult, /1 error was not a part of any test/);
  assert.match(out.smokeResult, /Running 2 tests using 2 workers[\s\S]*@smoke[\s\S]*2 passed/);
  assert.match(out.shardOneResult, /Running 1 test using 1 worker, shard 1 of 3/);
  assert.match(out.shardTwoResult, /Running 1 test using 1 worker, shard 2 of 3/);
  assert.match(out.shardNoParallelResult, /Running 3 tests using 1 worker, shard 1 of 3/);
});

test('the dead-environment run is the one the Predict reveal counts', () => {
  const attempts = (out.deadResult.match(/✘/g) ?? []).length;
  assert.equal(attempts, 15);
  assert.match(JSON.stringify(lessons[4].loop[1]), /That is 15 runs/);
  assert.equal(specs.deadSpec.match(/\['home', .*'logout'\]/)![0].split(',').length, 8);
});

test('no captured block carries a path from the machine that made it', () => {
  for (const [name, text] of Object.entries(out)) {
    assert.doesNotMatch(String(text), /Prashanth|AppData\\Local\\Temp|scratchpad|Error Context/, name);
  }
});

/* ---------- The two messages that are NOT captured are still Playwright's own words ---------- */

const bundle = readFileSync('node_modules/playwright-core/lib/coreBundle.js', 'utf8');
const playwrightVersion = JSON.parse(readFileSync('node_modules/@playwright/test/package.json', 'utf8')).version as string;

test('the Linux-only messages use lines that are in the installed Playwright source', () => {
  for (const line of [
    'Host system is missing dependencies to run browsers.',
    'Please install them with the following command:',
    'Alternatively, use apt:',
    '<3 Playwright Team',
    'Looks like Playwright was just updated to ',
    'Please update docker image as well.',
    '-  current: ',
    '- required: ',
  ]) {
    assert.ok(bundle.includes(line), `not in the Playwright source: ${line}`);
  }
  for (const text of [out.hostDepsMessage, out.dockerMismatchMessage]) {
    assert.match(text, /Playwright Team/);
    assert.match(text, /^Error: browserType\.launch:/);
  }
  assert.match(out.hostDepsMessage, /Host system is missing dependencies to run browsers\./);
  assert.match(out.dockerMismatchMessage, /Executable doesn't exist at \/ms-playwright\//);
  assert.match(out.dockerMismatchMessage, /Please update docker image as well\./);
});

test('the lessons name the Playwright version that is installed', () => {
  assert.equal(playwrightVersion, '1.65.2');
  assert.match(out.dockerMismatchMessage, /updated to 1\.65\.2/);
  assert.match(out.dockerMismatchMessage, /required: mcr\.microsoft\.com\/playwright:v1\.65\.2-noble/);
  assert.match(specs.workflowDocker, /v1\.65\.2-noble/);
});

/* ---------- What the Do steps and the real tasks promise ---------- */

test('the module teaches the three things the brief names, in so many words', () => {
  const text = (n: number) => JSON.stringify(lessons[n - 1].loop);
  assert.match(text(2), /--with-deps/);
  assert.match(text(2), /libnss3/);
  assert.match(text(3), /npm ci/);
  assert.match(text(3), /new minor version/);
  assert.match(text(4), /if: \$\{\{ !cancelled\(\) \}\}/);
  assert.match(text(4), /Module 7/);
  assert.match(text(5), /retries: 2/);
  assert.match(text(5), /forbidOnly/);
  assert.match(text(5), /maxFailures/);
  assert.match(text(5), /on-first-retry/);
  assert.match(text(6), /--ipc=host/);
  assert.match(text(6), /64MB/);
  assert.match(text(7), /@smoke/);
  assert.match(text(7), /compose/);
});

test('the real tasks take her from no repository to a trace from a failed run', () => {
  const task = (n: number) => JSON.stringify(realTask(n));
  assert.match(task(1), /Public/);
  assert.match(task(1), /git push -u origin main/);
  assert.match(task(2), /\.github\/workflows\/playwright\.yml/);
  assert.match(task(4), /Break a test on purpose/);
  assert.match(task(4), /Expand-Archive/);
  assert.match(task(4), /show-trace/);
  assert.match(task(4), /git revert --no-edit HEAD/);
});

test('every PowerShell command with a tag quotes it, because a bare @name is a variable there', () => {
  for (let n = 1; n <= 7; n++)
    for (const step of realTask(n).steps)
      if (step.command) assert.doesNotMatch(step.command, /(?<!")@smoke(?!")/, `lesson ${n}: ${step.command}`);
});

test('11.2: a step name on the line before run: also passes', () => {
  assert.equal(verdict(2, '- name: Install Firefox\n  run: npx playwright install --with-deps firefox'), 'pass');
  assert.equal(verdict(2, '- name: Install Firefox and its libraries\n  run: npx playwright install firefox --with-deps'), 'pass');
  assert.equal(verdict(2, 'name: Install Firefox\nrun: npx playwright install --with-deps firefox'), 'pass');
  // a name does not excuse the missing libraries
  assert.match(verdict(2, '- name: Install Firefox\n  run: npx playwright install firefox'), /also needs the libraries/);
});

test('11.4: trailing # comments, as the Show step writes them, also pass', () => {
  const commented = [
    '- uses: actions/upload-artifact@v7    # the upload action',
    '  if: ${{ !cancelled() }}      # run after a red step too',
    '  with:',
    '    name: traces     # the name shown on the run page',
    '    path: test-results/    # the folder to upload',
    '    retention-days: 7          # GitHub deletes it after a week',
  ].join('\n');
  assert.equal(verdict(4, commented), 'pass');
  assert.equal(verdict(4, traces({ ifLine: 'if: always() # even when red', days: "'7' # a week" })), 'pass');
  // a comment does not make the wrong folder right
  assert.match(verdict(4, commented.replace('path: test-results/', 'path: playwright-report/')), /look at `path`/);
});

test('11.5: forbidOnly as a ternary, and Boolean(process.env.CI), also pass', () => {
  const buggy = (doStep(5) as DoFix).buggy.code;
  const fixed = buggy.replace('forbidOnly: !inCI', 'forbidOnly: inCI').replace('retries: inCI ? 0 : 2', 'retries: inCI ? 2 : 0');
  assert.equal(verdict(5, fixed.replace('forbidOnly: inCI', 'forbidOnly: inCI ? true : false')), 'pass');
  assert.equal(verdict(5, fixed.replace('forbidOnly: inCI', 'forbidOnly: Boolean(process.env.CI)')), 'pass');
  assert.equal(verdict(5, fixed.replace('retries: inCI ? 2 : 0', 'retries: Boolean(process.env.CI) ? 2 : 0')), 'pass');
  // the inverted ternary is still the bug
  assert.notEqual(verdict(5, fixed.replace('forbidOnly: inCI', 'forbidOnly: inCI ? false : true')), 'pass');
});
