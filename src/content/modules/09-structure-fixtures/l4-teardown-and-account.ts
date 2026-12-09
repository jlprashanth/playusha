import { defineLesson } from '../../curriculum';
import { composeSpec, extendSpec } from './specs';
import { composeOrder } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show: the fixture from lesson 3 grows a cleanup, then a real account */
    {
      kind: 'show',
      body: {
        en: 'Last lesson\'s fixture had nothing to clean up. A real one often does: a test creates an account, so the account has to be deleted afterwards. Everything after `await use(account)` runs once the test is over, even when the test stops. That part is called teardown, and it is where the delete goes. The part before `use` is setup.',
        te: 'Ee mundu lesson fixture lo cleanup cheyyalsindi emi ledu. Nijamaina fixture ki chaala sarlu untundi: test oka account create chesthundi, so tarvatha aa account ni delete cheyyali. `await use(account)` tarvatha unna antha test aipoyaka run avthundi, test aagipoyina kuda. Aa bhagam peru teardown, delete akkade pettali. `use` mundu unna bhagam setup.',
      },
      selenium: {
        java: {
          lang: 'java',
          code: `public class BaseTest {
  protected Account account;

  @BeforeMethod public void createAccount() { account = api.createAccount(); }
  @AfterMethod  public void deleteAccount() { api.deleteAccount(account.id); }
}

public class OrdersTest extends BaseTest { /* … */ }`,
        },
        playwright: {
          lang: 'ts',
          code: `// tests/fixtures.ts
import { test as base } from '@playwright/test';

type Account = { id: string };

// <{ account: Account }> tells TypeScript what this fixture hands over.
// It only feeds autocomplete: you can leave it unexplained for now.
export const test = base.extend<{ account: Account }>({
  // { request }: this fixture asks for Playwright's own \`request\` fixture
  account: async ({ request }, use) => {
    const response = await request.post('/api/accounts');
    const account = await response.json();   // setup
    await use(account);                       // the test runs here
    await request.delete(\`/api/accounts/\${account.id}\`);   // teardown
  },
});

// tests/orders.spec.ts
import { test } from './fixtures';

test('lists the orders', async ({ page, account }) => {
  // account was created before this line, and is deleted after the test
});`,
        },
        note: {
          en: 'A base class grows by inheritance, with one parent at a time, and every subclass gets all of it. Fixtures combine by name: a test asks for any number of them, and each one can ask for others.',
          te: 'Base class inheritance tho perugutundi, okesari oka parent, prathi subclass ki antha vasthundi. Fixtures peru tho kalusthayi: test enni fixtures ayina adagochu, prathi fixture inkonni adagochu.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A fixture logs on each side of `use`. Test A asks for it, B does not, and C asks and then stops. **In what order do the lines print?** Does B print anything from the fixture? Does C print its teardown line?',
        te: 'Oka fixture `use` rendu vaipula log chesthundi. Test A adugutundi, B adagadu, C adigi aagipothundi. **Lines ye order lo print avthayi?** B fixture nunchi emaina print chesthunda? C tana teardown line print chesthunda?',
      },
      code: { lang: 'ts', filename: 'tests/extend.spec.ts', code: extendSpec },
      nudge: {
        en: 'Where does a test body run, compared with the `use` call? And which tests does Playwright build `account` for?',
        te: 'Test body `use` call tho polisthe ekkada run avthundi? Mariyu `account` ni Playwright ye tests ki build chesthundi?',
      },
      reveal: {
        en: '**A:** `setup: account created`, then `test A is using qa@example.com`, then `teardown: account deleted`. The test body sits between the two fixture lines, because it runs at `use`.\n\n**B:** only `test B is running`. Nobody asked for `account`, so it was never built, and there are no fixture lines at all.\n\n**C:** `setup`, `test C is running`, then `teardown`, and only then is C reported as stopped. Code after `use` runs whether the test passes or stops, which is why cleanup goes there.',
        te: '**A:** `setup: account created`, tarvatha `test A is using qa@example.com`, tarvatha `teardown: account deleted`. Test body rendu fixture lines madhya untundi, endukante adi `use` daggara run avthundi.\n\n**B:** `test B is running` matrame. `account` ni evaru adagaledu, so adi build kaaledu, fixture lines asalu levu.\n\n**C:** `setup`, `test C is running`, tarvatha `teardown`, appude C aagipoyindani report avthundi. `use` tarvatha code test pass ayina, aagipoyina run avthundi, anduke cleanup akkada pettali.',
      },
    },

    /* 3. Do: a scratch folder that is removed afterwards */
    {
      kind: 'do',
      task: 'write',
      decision:
        'She has to design a whole fixture for a resource Show did not use. Three decisions are hers: the folder is made before `use`, the same folder is what `use` hands to the test, and the removal goes after `use`, so that it also runs when the test stops. Putting the removal above `use` or leaving out `await` are the two natural slips, and each has its own pointer.',
      prompt: {
        en: 'Write the `scratch` fixture for the test below. Every test gets its own new folder, and the folder is gone afterwards, **even when the test stops**. Write just the `scratch:` entry.',
        te: 'Kinda unna test kosam `scratch` fixture raayi. Prathi test ki sontham kotha folder vasthundi, test aagipoyina kuda afterwards aa folder undakoodadu. `scratch:` entry matrame raayi.',
      },
      context: {
        lang: 'ts',
        filename: 'tests/report.spec.ts',
        code: `import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const test = base.extend<{ scratch: string }>({
  // write the scratch fixture here
});

test('writes the report', async ({ scratch }) => {
  await writeFile(join(scratch, 'report.csv'), 'name,total\\nRavi,3100\\n');
  // …
});`,
      },
      answerLang: 'ts',
      placeholder: 'scratch: async ({}, use) => {',
      check: {
        accept: [
          /^scratch:\s*async\s*\(\s*\{\s*\}\s*,\s*use\s*\)\s*=>\s*\{[\s\S]*?(?:const|let)\s+(\w+)\s*=\s*(?:await\s+)?mkdtemp(?:Sync)?\([\s\S]*?await\s+use\(\s*\1\s*\)[\s\S]*?\brm(?:Sync)?\(\s*\1\b[\s\S]*$/,
        ],
        almost: [
          {
            when: /^(?![\s\S]*\buse\()/,
            say: {
              en: 'Almost — the fixture has to hand the folder to the test with `use(…)`. Without that call the test cannot start.',
              te: 'Daggaraki vachav — fixture folder ni test ki `use(…)` tho ivvali. Aa call lekapothe test start avvadu.',
            },
          },
          {
            when: /(?<!await )\buse\(/,
            say: {
              en: 'Almost — `use` returns a promise that settles when the test is over, so it needs `await`. Without it, the lines below run at once, before the test.',
              te: 'Daggaraki vachav — `use` test aipoyaka settle ayye promise ni istundi, so daaniki `await` kavali. Lekapothe daani kinda lines test mundu, ventane run avthayi.',
            },
          },
          {
            when: /\brm(?:Sync)?\([\s\S]*await\s+use\(/,
            say: {
              en: 'Almost — look at where the removal sits. The test runs at `use`, so a removal above it runs before the test has made anything.',
              te: 'Daggaraki vachav — removal ekkada undo chudu. Test `use` daggara run avthundi, so daani paina unna removal test emi create cheyyakamunde run avthundi.',
            },
          },
          {
            when: /^(?![\s\S]*\brm(?:Sync)?\()/,
            say: {
              en: 'Almost — nothing removes the folder yet. Teardown is whatever comes after `use`.',
              te: 'Daggaraki vachav — folder ni inka evaru teeyadam ledu. Teardown ante `use` tarvatha unna edaina.',
            },
          },
          {
            when: /^(?![\s\S]*mkdtemp)/,
            say: {
              en: 'Almost — the folder has to be made first. `mkdtemp` creates a new folder with a name nobody else has.',
              te: 'Daggaraki vachav — mundu folder create cheyyali. `mkdtemp` evariki lenti peru tho kotha folder create chesthundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: the fixture makes the folder, passes that same folder to `await use(…)`, and removes that same folder on the line after it.',
          te: 'Daggaraki vachav — ee part inkosari chudu: fixture folder create chesi, ade folder ni `await use(…)` ki istundi, daani taruvati line lo ade folder ni teestundi.',
        },
      },
      hints: [
        {
          en: 'A fixture has three parts in a fixed order: make the thing, hand it to the test, clean it up. Which line is the hand-over?',
          te: 'Fixture ki moodu bhagalu oka order lo untayi: kavalsindi create chey, test ki ivvu, cleanup chey. Hand-over line edi?',
        },
        {
          en: 'The test runs at `await use(dir)`. So `mkdtemp` goes above it, and `rm` goes below it, where it runs after the test whether the test passed or stopped.',
          te: 'Test `await use(dir)` daggara run avthundi. So `mkdtemp` daani paina, `rm` daani kinda, akkada test pass ayina aagipoyina test tarvatha run avthundi.',
        },
        {
          code: `scratch: async ({}, use) => {
  const dir = await mkdtemp(join(tmpdir(), 'pw-'));
  await use(dir);
  await rm(dir, { recursive: true, force: true });
},`,
          why: {
            en: 'The folder exists before the test starts, and the test gets its path. The `rm` below `use` runs once the test is over, on a pass and on a stop. Nothing in the test body has to remember to clean up.',
            te: 'Test start ayye mundu folder untundi, test ki daani path vasthundi. `use` kinda unna `rm` test aipoyaka run avthundi, pass ayina aagipoyina. Test body lo cleanup gurtu pettukovalsindi emi ledu.',
          },
        },
      ],
      success: {
        en: 'The test runs at `use`, so setup goes above it and cleanup below it. Because the code after `use` runs when the test stops too, the folder is removed either way.',
        te: 'Test `use` daggara run avthundi, so setup daani paina, cleanup daani kinda. `use` tarvatha code test aagipoyina kuda run avthundi kabatti, edi ayina folder tolagipothundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what runs before `use`, at `use` and after it? Why does the cleanup go after `use` and not at the end of the test, and how is that different from a `BaseTest` with `@BeforeMethod` and `@AfterMethod`?',
        te: 'Nee maatallo cheppu: `use` mundu, `use` daggara, `use` tarvatha emi run avthundi? Cleanup test chivara kaakunda `use` tarvatha enduku pettali, idi `@BeforeMethod`, `@AfterMethod` unna `BaseTest` nunchi ela veru?',
      },
      starter: {
        en: 'use is the point where… before it… after it…',
        te: 'use ante… daani mundu… daani tarvatha…',
      },
      modelAnswer: {
        en: '`use` is the hinge of a fixture. Everything above it is setup. The test itself runs at the `use` call, with the value I passed in. Everything below it is teardown, which runs when the test is over, whether it passed or stopped. So setup and cleanup sit side by side in one function, and a stopped test does not skip the cleanup. In a `BaseTest`, setup and teardown are two methods in a parent class, every subclass gets them, and a class has one parent. A fixture is built only for tests that name it. Fixtures compose: one can ask for another by name, with no hierarchy.',
        te: '`use` fixture ki hinge. Daani paina unna antha setup. Test eh `use` call daggara, nenu ichina value tho run avthundi. Daani kinda unna antha teardown, adi test aipoyaka run avthundi, pass ayina aagipoyina. So setup, cleanup oke function lo pakka pakkana untayi, aagipoyina test cleanup ni skip cheyyadu. `BaseTest` lo setup, teardown parent class lo rendu methods, prathi subclass ki vasthayi, oka class ki oke parent. Fixture daanini peru pettina tests ki matrame build avthundi. Fixtures kalusthayi: okati inkodaanni peru tho adagochu, hierarchy lekunda.',
      },
      keyIdeas: [
        {
          en: 'Above `use` is setup, the test runs at `use`, and below `use` is teardown',
          te: '`use` paina setup, test `use` daggara run avthundi, `use` kinda teardown',
        },
        {
          en: 'Teardown runs when the test stops too, so cleanup does not belong at the end of the test body',
          te: 'Test aagipoyina kuda teardown run avthundi, so cleanup test body chivara undakoodadu',
        },
        {
          en: 'A fixture is built only for tests that ask for it, and fixtures ask for each other by name instead of inheriting',
          te: 'Fixture adigina tests ki matrame build avthundi, fixtures inherit cheyyakunda peru tho okadaanni okati adugutayi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Build a fixture that asks for another one, and watch the order of setup and teardown. One test asks for nothing, and one stops on purpose.',
        te: 'Inko fixture ni adige fixture build chesi, setup, teardown order chudu. Oka test emi adagadu, inkoka test kavalane aagipothundi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `compose.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `compose.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/compose.spec.ts', code: composeSpec },
          command: 'npx playwright test compose.spec.ts --project=chromium --reporter=list --workers=1',
        },
        {
          text: {
            en: '`account` is created first, although the `signedIn` fixture asked for `page` before it. The test that asks for nothing prints one line. The test that stops still prints `account: deleted`. It looks like this.',
            te: '`signedIn` fixture `account` kante mundu `page` adigina, `account` mundu create avthundi. Emi adagani test okate line print chesthundi. Aagipoyina test kuda `account: deleted` print chesthundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: composeOrder },
        },
        {
          text: {
            en: 'In the `signedIn` fixture, add this line just below `await use(page);`. Before you run, decide whether it prints before or after `account: deleted`.',
            te: '`signedIn` fixture lo `await use(page);` kinda ee line add chey. Run cheyyakamundu, adi `account: deleted` mundu print avthundo, tarvatha avthundo decide chesuko.',
          },
          code: { lang: 'ts', code: `console.log('signedIn: finished');` },
          command: 'npx playwright test compose.spec.ts --project=chromium --reporter=list --workers=1',
        },
      ],
      expect: {
        en: 'First run: `2 passed`, `1 failed`, and the order `account: created`, `signedIn: page opened…`, `account: deleted` for the first test. After the new line: `signedIn: finished` prints just before `account: deleted`, because a fixture is torn down before the one it asked for.',
        te: 'First run: `2 passed`, `1 failed`, first test ki order `account: created`, `signedIn: page opened…`, `account: deleted`. Kotha line tarvatha: `signedIn: finished` `account: deleted` ki mundu print avthundi, endukante fixture, adigina daani kante mundu teardown avthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The log lines come in a different order from the list above',
            te: 'Log lines paina unna list kante veru order lo vasthunnayi',
          },
          fix: {
            en: 'Run it with `--workers=1`, as in the command. With several workers the tests run side by side, and their lines mix.',
            te: 'Command lo laage `--workers=1` tho run cheyyi. Chaala workers unte tests pakka pakkana run avthayi, vaati lines kalisipothayi.',
          },
        },
      ],
    },
  ],
});
