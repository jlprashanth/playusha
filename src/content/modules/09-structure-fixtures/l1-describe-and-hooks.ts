import { defineLesson } from '../../curriculum';
import { hooksSpec } from './specs';
import { hooksFourWorkers, hooksOneWorker, usersTaken } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`test.describe` groups tests and scopes the hooks inside it. `beforeEach` and `afterEach` run around every test in the group. `beforeAll` and `afterAll` run once per **worker**, not once per run. A worker is one process, and a parallel run starts several. So with four workers, a `beforeAll` that creates a user creates four. That only shows up where parallelism is on, and that is often CI.',
        te: '`test.describe` tests ni group chesthundi, daani lopala hooks ni scope chesthundi. `beforeEach`, `afterEach` group lo prathi test chuttu run avthayi. `beforeAll`, `afterAll` prathi **worker** ki okkasari run avthayi, run ki okkasari kaadu. Worker ante oka process, parallel run lo konni start avthayi. So four workers unte, user ni create chese `beforeAll` four users ni create chesthundi. Idi parallelism on unnappude kanipisthundi, adi chaala sarlu CI lo.',
      },
      code: {
        lang: 'ts',
        code: `test.describe('orders page', () => {
  test.beforeAll(async () => {
    // once per worker that runs a test from this group
  });

  test.beforeEach(async ({ page }) => {
    await page.goto('/orders'); // before every test in the group
  });

  test.afterEach(async ({ page }) => {
    // after every test in the group, even one that stopped
  });

  test('lists the orders', async ({ page }) => { /* … */ });
});`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `public class OrdersTest extends BaseTest {
  @BeforeClass  public void seedUser()  { /* once per class */ }
  @BeforeMethod public void openOrders() { driver.get(baseUrl + "/orders"); }
  @AfterMethod  public void cleanUp()    { /* after every test */ }
}`,
        },
        playwright: {
          lang: 'ts',
          code: `test.describe('orders page', () => {
  test.beforeAll(async () => { /* once per worker */ });
  test.beforeEach(async ({ page }) => { await page.goto('/orders'); });
  test.afterEach(async () => { /* after every test */ });
});`,
        },
        note: {
          en: 'TestNG hooks come from the class a test extends, and `@BeforeClass` runs once per class. Playwright hooks sit in the file, scoped by `describe`, and `beforeAll` runs once per worker, so one run can execute it several times.',
          te: 'TestNG hooks test extend chese class nunchi vasthayi, `@BeforeClass` class ki okkasari run avthundi. Playwright hooks file lone untayi, `describe` tho scope avthayi, `beforeAll` prathi worker ki okkasari run avthundi, so oka run lo adi chaala sarlu run avvochu.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'This file has one `beforeAll` and four tests, and your config has `fullyParallel: true`. It is run twice: with `--workers=1`, then with `--workers=4`. **How many times does `beforeAll ran in worker …` print each time?** Why?',
        te: 'Ee file lo oka `beforeAll`, nalugu tests unnayi, nee config lo `fullyParallel: true` undi. Rendu sarlu run avthundi: `--workers=1` tho, tarvatha `--workers=4` tho. **Prathi sari `beforeAll ran in worker …` enni sarlu print avthundi?** Enduku?',
      },
      code: { lang: 'ts', filename: 'tests/hooks.spec.ts', code: hooksSpec },
      nudge: {
        en: 'What is a worker, and which tests does each worker get when `fullyParallel` is on? Who runs the hook before a worker\'s first test?',
        te: 'Worker ante enti, `fullyParallel` on unnappudu prathi worker ki ye tests vasthayi? Worker first test mundu hook ni evaru run chesthaaru?',
      },
      reveal: {
        en: '**Once with one worker, four times with four.**\n\nWith `--workers=1` there is one line, `beforeAll ran in worker 0`. With `--workers=4` there are four lines, for workers 0 to 3, in any order. `fullyParallel: true` sends the tests of one file to different workers, and each worker runs the hook before its first test.\n\nAll four tests pass because the hook only prints. If it created a user, you would have four. A worker that is replaced after a stopped test runs the hook again too.',
        te: '**One worker tho okkasari, four tho nalugu sarlu.**\n\n`--workers=1` tho okate line, `beforeAll ran in worker 0`. `--workers=4` tho nalugu lines, workers 0 nunchi 3 varaku, ye order lo ayina. `fullyParallel: true` oka file lo tests ni veru veru workers ki pampisthundi, prathi worker first test mundu hook ni run chesthundi.\n\nHook print matrame chesthundi kabatti nalugu tests pass avthayi. Adi user ni create chesthe, neeku nalugu users untaru. Aagipoyina test tarvatha replace ayye worker kuda hook ni malli run chesthundi.',
      },
    },

    /* 3. Do: the same email in every worker */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Locally, with one worker, the file passes, so nothing looks broken. She has to read the message as "the second worker made the same user", see that the hook runs once in each worker, and choose what makes the email differ. The worker number is the obvious source, but a per-test unique value in `beforeEach` also works. Show says the hook runs per worker, and never shows how to tell workers apart.',
      prompt: {
        en: 'On CI this file stops three of its four tests. On your laptop, with one worker, it passes. **Change the hook** so that every worker creates its own user and no two share an email.',
        te: 'CI lo ee file nalugu tests lo moodu aagipothayi. Nee laptop lo, oka worker tho, pass avthundi. **Hook ni marchu**, prathi worker tana user ni create cheyyali, rendu workers oke email vadakoodadu.',
      },
      context: { lang: 'text', filename: 'terminal: users.spec.ts --workers=4', code: usersTaken },
      buggy: {
        lang: 'ts',
        filename: 'tests/users.spec.ts',
        code: `test.beforeAll(async () => {
  createUser('qa@example.com');
});`,
      },
      check: {
        accept: [
          // the email is built from something that differs per worker or per test (no argument needed)
          /^(?=[\s\S]*test\.(?:beforeAll|beforeEach)\()(?=[\s\S]*createUser\([^\n]*(?:test\.info\(\)\.(?:workerIndex|parallelIndex)|process\.env\.TEST_(?:WORKER|PARALLEL)_INDEX|randomUUID\(\)|Date\.now\(\)))[\s\S]+$/,
          // the same, from the hook's second argument, which has to be named in the brackets
          /^(?=[\s\S]*test\.(?:beforeAll|beforeEach)\()[\s\S]*,\s*(\w+)\s*\)\s*=>[\s\S]*createUser\([^\n]*\1\.(?:workerIndex|parallelIndex|testId|title)[\s\S]*$/,
        ],
        almost: [
          {
            when: /^(?=[\s\S]*\b(?:workerInfo|testInfo)\.)(?![\s\S]*,\s*(?:workerInfo|testInfo)\s*\))/,
            say: {
              en: 'Almost — the worker number has to come into the hook. The hook gets two arguments, the fixtures and then the worker info, so the second one has to be named in the brackets after `async (`.',
              te: 'Daggaraki vachav — worker number hook loki raavali. Hook ki rendu arguments vasthayi, fixtures, tarvatha worker info, so `async (` tarvatha brackets lo rendodi peru pettali.',
            },
          },
          {
            when: /serial|workers\s*[:=]\s*1|--workers/,
            say: {
              en: 'Almost — one worker would hide this, and CI turns parallelism back on. The hook still runs once in each worker, so the email is what has to differ.',
              te: 'Daggaraki vachav — oka worker daanini daachesthundi, CI parallelism ni malli on chesthundi. Hook prathi worker lo run avthune untundi, so email ye maaralli.',
            },
          },
          {
            when: /createUser\(\s*'[^'$]*'\s*\)/,
            say: {
              en: 'Almost — look at the email. A fixed string is the same in every worker, and the second worker finds the first one\'s user already there.',
              te: 'Daggaraki vachav — email chudu. Fixed string prathi worker lo ade, rendo worker ki modati worker user appatike untadu.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: `createUser` has to get an email that differs for each worker, and the hook has to be able to see what makes it differ.',
          te: 'Daggaraki vachav — ee part inkosari chudu: `createUser` ki prathi worker ki maare email ivvali, aa maarpu enti ani hook ki telisela undali.',
        },
      },
      hints: [
        {
          en: 'The message names the email, and the hook runs once in each of the four workers. What do the four workers have that is not the same?',
          te: 'Message email peru cheptundi, hook nalugu workers lo prathi daanilo okkasari run avthundi. Nalugu workers ki ye vishayam okela ledu?',
        },
        {
          en: 'Playwright numbers its workers. The hook\'s second argument is the worker info, and `workerInfo.workerIndex` is that number. Put it in the email.',
          te: 'Playwright tana workers ki numbers istundi. Hook rendo argument worker info, `workerInfo.workerIndex` aa number. Daanini email lo pettu.',
        },
        {
          code: `test.beforeAll(async ({}, workerInfo) => {
  createUser(\`qa-\${workerInfo.workerIndex}@example.com\`);
});`,
          why: {
            en: 'Each worker runs the hook once and builds an email from its own number, so `qa-0@…`, `qa-1@…` and so on never meet. A `beforeEach` with `randomUUID()` in the email would also work, and creates one user per test instead of one per worker.',
            te: 'Prathi worker hook ni okkasari run chesi tana number tho email create chesthundi, so `qa-0@…`, `qa-1@…` okadaanito okati dhee kottukovu. Email lo `randomUUID()` unna `beforeEach` kuda pani chesthundi, adi worker ki okati kaakunda test ki oka user ni create chesthundi.',
          },
        },
      ],
      success: {
        en: 'The hook still runs once per worker, and each worker now owns a different user. The file passed with one worker only because there was never a second worker to collide with.',
        te: 'Hook ippudu kuda prathi worker ki okkasari run avthundi, prathi worker ki veru user undi. Oka worker tho file pass ayyindi, endukante daanitho dhee kottukune rendo worker ledu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: when does `beforeAll` run, and why can a file pass on your laptop and stop on CI? How is that different from `@BeforeClass`?',
        te: 'Nee maatallo cheppu: `beforeAll` eppudu run avthundi, oka file nee laptop lo pass ayyi CI lo enduku aagipothundi? Idi `@BeforeClass` nunchi ela veru?',
      },
      starter: {
        en: 'beforeAll runs once per… so with four workers…',
        te: 'beforeAll prathi… ki okkasari run avthundi, so four workers unte…',
      },
      modelAnswer: {
        en: '`beforeAll` runs once in each worker that runs a test from its group, not once per run. A worker is a separate process. With one worker on a laptop the hook runs once. With four on CI it runs four times, and again in any worker replaced after a stopped test. If the hook creates a user with a fixed email, the second worker finds that user already there. The file passes locally and stops on CI. `@BeforeClass` runs once per class, and TestNG threads in one JVM share what it set up. Playwright workers share nothing, so setup has to give each worker something of its own, such as an email built from `workerInfo.workerIndex`.',
        te: '`beforeAll` daani group lo test run chese prathi worker lo okkasari run avthundi, run ki okkasari kaadu. Worker veru process. Laptop lo oka worker tho hook okkasari run avthundi. CI lo nalugu tho nalugu sarlu run avthundi, aagipoyina test tarvatha replace ayye worker lo malli kuda. Hook fixed email tho user ni create chesthe, rendo worker ki aa user appatike untadu. File local lo pass ayyi CI lo aagipothundi. `@BeforeClass` class ki okkasari run avthundi, oka JVM lo TestNG threads daani setup ni share chesukuntayi. Playwright workers emi share cheyyavu, so setup prathi worker ki daani sontham edo ivvali, `workerInfo.workerIndex` tho create chesina email laaga.',
      },
      keyIdeas: [
        {
          en: '`beforeAll` runs once per worker, so the number of runs follows the number of workers',
          te: '`beforeAll` prathi worker ki okkasari run avthundi, so runs sankhya workers sankhyaki saripothundi',
        },
        {
          en: 'A fixed email, name or id in a `beforeAll` collides as soon as two workers run it',
          te: '`beforeAll` lo fixed email, name, id unte, rendu workers run chesina ventane dhee kottukuntayi',
        },
        {
          en: 'Workers are separate processes that share nothing, so each one needs data of its own',
          te: 'Workers veru processes, emi share cheyyavu, so prathi daaniki daani sontham data kavali',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Count the runs of a `beforeAll` yourself: once with one worker, then with four, then with two. Your config already has `fullyParallel: true`.',
        te: 'Oka `beforeAll` enni sarlu run avthundo neeve count chey: oka worker tho, tarvatha nalugu tho, tarvatha rendu tho. Nee config lo appatike `fullyParallel: true` undi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `hooks.spec.ts`, paste this in and save. Run it with one worker.',
            te: '`tests` folder lo `hooks.spec.ts` create chesi, idi paste chesi save chey. Oka worker tho run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/hooks.spec.ts', code: hooksSpec },
          command: 'npx playwright test hooks.spec.ts --project=chromium --reporter=list --workers=1',
        },
        {
          text: {
            en: 'One `beforeAll` line, then four tests. It looks like this.',
            te: 'Okate `beforeAll` line, tarvatha nalugu tests. Idi laage untundi.',
          },
          code: { lang: 'text', code: hooksOneWorker },
        },
        {
          text: {
            en: 'Run it again with four workers, and count the `beforeAll` lines.',
            te: 'Nalugu workers tho malli run chesi, `beforeAll` lines count chey.',
          },
          command: 'npx playwright test hooks.spec.ts --project=chromium --reporter=list --workers=4',
        },
        {
          text: {
            en: 'Four lines, one for each worker. The order of the lines changes from run to run. It looks like this.',
            te: 'Nalugu lines, prathi worker ki okati. Lines order prathi run ki maruthundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: hooksFourWorkers },
        },
        {
          text: {
            en: 'Now run it with two workers. Before you look, decide how many lines you expect.',
            te: 'Ippudu rendu workers tho run cheyyi. Chudakamundu, enni lines vastayo decide chesuko.',
          },
          command: 'npx playwright test hooks.spec.ts --project=chromium --reporter=list --workers=2',
        },
      ],
      expect: {
        en: 'One worker: one `beforeAll ran in worker 0` line. Four workers: four lines, for workers 0 to 3. Two workers: two lines. All four tests pass every time, because the hook only prints.',
        te: 'Oka worker: okate `beforeAll ran in worker 0` line. Nalugu workers: nalugu lines, workers 0 nunchi 3 varaku. Rendu workers: rendu lines. Hook print matrame chesthundi kabatti nalugu tests prathi sari pass avthayi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'With four workers I see only one `beforeAll` line',
            te: 'Nalugu workers tho naaku okate `beforeAll` line kanipisthundi',
          },
          fix: {
            en: 'Check `playwright.config.ts` for `fullyParallel`. When it is `false`, all the tests of one file go to one worker, so the hook runs once. Set it to `true` and run again.',
            te: '`playwright.config.ts` lo `fullyParallel` chudu. Adi `false` ayite oka file lo anni tests oke worker ki veltayi, so hook okkasari run avthundi. `true` chesi malli run cheyyi.',
          },
        },
      ],
    },
  ],
});
