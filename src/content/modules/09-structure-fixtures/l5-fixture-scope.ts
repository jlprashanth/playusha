import { defineLesson } from '../../curriculum';
import { scopeSpec } from './specs';
import { scopeResult } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Say logging in takes four seconds. Every test builds its own fixture by default, so ten tests that log in wait forty seconds. `scope: \'worker\'` builds the fixture once per worker instead, and every test that worker runs shares it. That buys speed and costs isolation: each test now sees what the last one left. To attach `scope`, the fixture changes shape, from a bare function to an array holding the function and an options object. A worker fixture cannot ask for `page` or `context`, because those are built per test. A worker is also replaced after a test stops, and its worker fixtures are built again.',
        te: 'Login ki naalugu seconds padthundi anukundam. Fixture default ga prathi test ki daani sontham ga build avthundi, so login chese padi tests ki nalabhai seconds aagali. `scope: \'worker\'` daanini prathi worker ki okkasari build chesi, aa worker run chese prathi test tho share chesthundi. Idi speed istundi, isolation teesesthundi: prathi test, mundu test vadilindi chusthundi. `scope` pettadaniki fixture shape maruthundi: bare function nunchi, function, options object rendu unna array ki. Worker fixture `page`, `context` adagaledu, endukante avi prathi test ki build avthayi. Test aagipoyaka worker kuda replace avthundi, daani worker fixtures malli build avthayi.',
      },
      code: {
        lang: 'ts',
        code: `// Lesson 4, a test fixture: name, then a function
account: async ({ request }, use) => {
  /* … */
},

// This lesson, a worker fixture: name, then an array of [function, options]
apiToken: [
  async ({}, use) => {   // the same kind of function as above
    /* … */
  },
  { scope: 'worker' },   // the options go here, and they are why it is an array
],`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `public class OrdersTest {
  static WebDriver driver;   // one driver for every test in the class

  @BeforeClass public static void start() { driver = new ChromeDriver(); }
}`,
        },
        playwright: {
          lang: 'ts',
          code: `// <{}, { apiToken: string }>: the first slot lists test-scoped fixtures,
// the second lists worker-scoped ones. {} means none of the first kind.
// Copy it as it is.
export const test = base.extend<{}, { apiToken: string }>({
  apiToken: [
    async ({}, use) => {   // {}: no other fixtures needed, as in lesson 3
      const token = await logIn();   // slow: runs once per worker
      await use(token);
    },
    { scope: 'worker' },
  ],
});`,
        },
        note: {
          en: 'A `static` driver in `@BeforeClass` is shared by every test in the class, with its cookies and open pages. A worker fixture shares in the same way, for each worker, and carries the same risk.',
          te: '`@BeforeClass` lo `static` driver class lo prathi test share chesukuntundi, daani cookies, open pages tho patu. Worker fixture ade laaga share chesthundi, prathi worker ki, ade risk tho.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A worker-scoped `visits` counter starts at 0. Three tests each add one and expect to be the first. The run uses one worker. **Which tests pass and which stop?** For the one that stops, what is `Received`?',
        te: 'Worker-scoped `visits` counter 0 tho start avthundi. Moodu tests prathi okati okati add chesi, tamanu first ani expect chesthayi. Run oka worker vaadutundi. **Ye tests pass avthayi, ye tests aagipothayi?** Aagipoyedaaniki `Received` enti?',
      },
      code: { lang: 'ts', filename: 'tests/scope.spec.ts', code: scopeSpec },
      nudge: {
        en: 'Who owns `visits` between one test and the next? And what happens to a worker when a test stops in it?',
        te: 'Oka test nunchi inkodaaniki `visits` evari daggara untundi? Worker lo test aagipothe aa worker ki emi avthundi?',
      },
      reveal: {
        en: '**The first and the third pass. The second stops** with `Expected: 1` and `Received: 2`.\n\n`visits` is built once for the worker, so the second test sees the count the first one left. The third passes for a different reason. When a test stops, Playwright discards the worker and starts a new one, which builds `visits` again at 0.\n\nThat pass is not a sign the sharing is safe. Had the second test passed, the third would have seen 3.',
        te: '**Modatidi, moododi pass avthayi. Rendodi aagipothundi**, `Expected: 1`, `Received: 2` tho.\n\n`visits` worker ki okkasari build avthundi, so rendo test modati test vadilina count ni chusthundi. Moododi pass ayye karanam veru. Test aagipothe Playwright aa worker ni padesi kotha daanini start chesthundi, adi `visits` ni malli 0 tho build chesthundi.\n\nAa pass sharing safe ani cheppadam kaadu. Rendo test pass ayite, moododi 3 chusedi.',
      },
    },

    /* 3. Do: which fixture is safe to share */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Show gives one reason to share (slow) and one cost (shared state), but not which of four fixtures sits on which side. She has to sort them: a fixture that tests change cannot be shared, a fixture that needs `page` cannot be a worker fixture at all, and one that is only read is safe. The price list is chosen because it is read-only and slow to build, so both halves of the trade point the same way.',
      prompt: {
        en: 'All four of these are slow to build. **Which one is safe to make worker-scoped?**',
        te: 'Ee nalugu build avvadaniki slow. **Veetilo edi worker-scoped cheyyadaniki safe?**',
      },
      options: [
        {
          label: {
            en: '`cart`: an empty cart that each test fills with its own products and then totals',
            te: '`cart`: prathi test tana sontha products tho fill chesi, tarvatha total check chese empty cart',
          },
          correct: false,
          feedback: {
            en: 'Almost — each test changes the cart. Shared, the second test would start with the first test\'s products, and its totals would be off.',
            te: 'Daggaraki vachav — prathi test cart ni maarchutundi. Share ayite rendo test modati test products tho start avthundi, daani totals tappipothayi.',
          },
        },
        {
          label: {
            en: '`signedInPage`: a `page` that has already signed in, ready for the test to use',
            te: '`signedInPage`: appatike sign in ayi, prathi test vaadukodaniki ready ga unna `page`',
          },
          correct: false,
          feedback: {
            en: 'Almost — a worker fixture cannot ask for `page`, because `page` is made for each test. A page is also a thing tests click on and move, so sharing one would carry state across.',
            te: 'Daggaraki vachav — worker fixture `page` adagaledu, endukante `page` prathi test ki create avthundi. Page ni tests click chesi kadilisthayi, so okati share ayite state mundu ki velthundi.',
          },
        },
        {
          label: {
            en: '`order`: a new order that each test edits, and then checks the result of',
            te: '`order`: prathi test edit chesi, tarvatha result check chese kotha order',
          },
          correct: false,
          feedback: {
            en: 'Almost — each test edits it, so the next test starts from the last one\'s edits. Tests that run in a different order, or on another worker, would see different data.',
            te: 'Daggaraki vachav — prathi test edit chesthundi, so next test mundu test edits tho start avthundi. Veru order lo, leka inkoka worker lo run ayye tests veru data chusthayi.',
          },
        },
        {
          label: {
            en: '`priceList`: prices parsed once from a large CSV file, which tests only read',
            te: '`priceList`: CSV nunchi okkasari parse chesina prices, tests chaduvuthayi matrame',
          },
          correct: true,
          feedback: {
            en: 'Nothing changes it, so one test cannot affect the next, and the slow parse happens once per worker. A shared fixture is safe when tests only read it.',
            te: 'Daanini evaru maarcharu, so oka test inkodaanni prabhavitam cheyyadu, slow parse worker ki okkasari jarugutundi. Tests chaduvuthe matrame unte shared fixture safe.',
          },
        },
      ],
      hints: [
        {
          en: 'A worker fixture is shared by every test that worker runs. For each one, ask what the second test would find if the first had already used it.',
          te: 'Worker fixture aa worker run chese prathi test share chesukuntundi. Prathi daaniki, modati test vaadesthe rendo test ki emi dorukutundo adugu.',
        },
        {
          en: 'Sort them. Two are written to by tests, one needs `page` and so cannot be a worker fixture at all, and one is only read.',
          te: 'Veetini sort chey. Rendu daanilo tests raasthayi, okati `page` kavali so asalu worker fixture kaadu, okati chaduvuthare.',
        },
        {
          text: {
            en: '`priceList`: prices parsed once from a large CSV file, which tests only read',
            te: '`priceList`: pedda CSV file nunchi okkasari parse chesina prices, tests chaduvuthayi matrame',
          },
          why: {
            en: 'It is the only one that is both slow and unchanged by tests. The cart and the order are written to, and `signedInPage` needs `page`, which a worker fixture cannot ask for.',
            te: 'Idi okkate slow ga undi, tests maarchaka pothe. Cart, order lo tests raasthayi, `signedInPage` ki `page` kavali, adi worker fixture adagaledu.',
          },
        },
      ],
      success: {
        en: 'Worker scope suits something that is slow to build and that tests only read. Once a test writes to it, the next test inherits what was written.',
        te: 'Worker scope build avvadaniki slow ga undi, tests chaduvuthe matrame unna daaniki saripothundi. Oka test daanilo raasthe, next test aa raasindi inherit chesukuntundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what does `scope: \'worker\'` buy, and what does it cost? Why was the third test in the prediction a passing one, and why is that no comfort?',
        te: 'Nee maatallo cheppu: `scope: \'worker\'` valla emi labham, emi kharchu? Prediction lo moodo test enduku pass ayyindi, adi enduku oorata kaadu?',
      },
      starter: {
        en: 'A worker fixture is built once, so… but then every test…',
        te: 'Worker fixture okkasari build avthundi, so… kani appudu prathi test…',
      },
      modelAnswer: {
        en: 'A worker fixture is built once per worker and shared with all its tests. Something slow, like a login or a parsed file, is paid for once instead of once per test. The cost is shared mutable state. If a test changes it, the next test in that worker starts from the change. So results can depend on test order, and on which worker a test lands on. In the prediction the third test passed only because the second one stopped and Playwright replaced the worker, so `visits` started again at 0. That hides the sharing and does not prove it safe. I keep worker scope for things tests only read. A worker fixture cannot use `page`, since that is per test. A `static` driver in `@BeforeClass` has the same trade.',
        te: 'Worker fixture prathi worker ki okkasari build ayyi daani anni tests tho share avthundi. Login, parse chesina file laanti slow vishayam prathi test ki kaakunda okkasari kharchu avthundi. Kharchu shared mutable state. Oka test maarchithe, aa worker lo next test aa maarpu tho start avthundi. So results test order meeda, test ye worker ki padindo daani meeda aadharapadathayi. Prediction lo moodo test pass ayyindi, endukante rendodi aagipoyi Playwright worker ni replace chesindi, so `visits` malli 0 nunchi start ayyindi. Adi sharing ni daachesthundi, safe ani nirupinchadu. Worker scope tests chaduvuthe matrame unnavaatiki petthanu. Worker fixture `page` vaadaledu, endukante adi prathi test ki. `@BeforeClass` lo `static` driver ki ade trade undi.',
      },
      keyIdeas: [
        {
          en: 'Worker scope builds a fixture once per worker, which saves time on slow setup',
          te: 'Worker scope fixture ni prathi worker ki okkasari build chesthundi, slow setup lo time bachayisthundi',
        },
        {
          en: 'The cost is shared mutable state: a test can change what the next test finds',
          te: 'Kharchu shared mutable state: oka test next test dorike daanini maarchagaladu',
        },
        {
          en: 'Options attach to a fixture by turning it into an array: `[function, { scope: \'worker\' }]`',
          te: 'Fixture ki options attach cheyyalante daanini array ga marchali: `[function, { scope: \'worker\' }]`',
        },
        {
          en: 'A pass after a stopped test can come from a replaced worker, not from safe sharing',
          te: 'Aagipoyina test tarvatha pass, replace ayina worker valla raavachu, safe sharing valla kaadu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Run the worker-scoped counter, then take the scope off and run it again.',
        te: 'Worker-scoped counter ni run chesi, tarvatha scope teesesi malli run cheyyi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `scope.spec.ts`, paste this in and save. Run it with one worker.',
            te: '`tests` folder lo `scope.spec.ts` create chesi, idi paste chesi save chey. Oka worker tho run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/scope.spec.ts', code: scopeSpec },
          command: 'npx playwright test scope.spec.ts --project=chromium --reporter=list --workers=1',
        },
        {
          text: {
            en: 'The second test stops with `Received: 2`, and the third passes. It looks like this.',
            te: 'Rendo test `Received: 2` tho aagipothundi, moododi pass avthundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: scopeResult },
        },
        {
          text: {
            en: 'Replace the whole `base.extend` block with this one. The fixture is the same, back in the plain function shape: no array, no `{ scope: \'worker\' }`, and the second type slot gone. Run again.',
            te: 'Motham `base.extend` block ni idi tho replace chey. Fixture ade, malli plain function shape lo: array ledu, `{ scope: \'worker\' }` ledu, rendo type slot ledu. Malli run cheyyi.',
          },
          code: {
            lang: 'ts',
            code: `const test = base.extend<{ visits: { count: number } }>({
  visits: async ({}, use) => {
    await use({ count: 0 });
  },
});`,
          },
          command: 'npx playwright test scope.spec.ts --project=chromium --reporter=list --workers=1',
        },
      ],
      expect: {
        en: 'First run: `1 failed`, `2 passed`, with `Expected: 1` and `Received: 2` for `second visit`. After the replacement: `3 passed`, because each test gets its own `visits` that starts at 0.',
        te: 'First run: `1 failed`, `2 passed`, `second visit` ki `Expected: 1`, `Received: 2`. Replace chesaka: `3 passed`, endukante prathi test ki daani sontham `visits` 0 tho start avthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The first run shows `3 passed`',
            te: 'First run `3 passed` chupisthundi',
          },
          fix: {
            en: 'Check that the fixture still has `{ scope: \'worker\' }` and the square brackets around the function. Without them it is a test fixture, and each test gets its own counter.',
            te: 'Fixture lo inka `{ scope: \'worker\' }`, function chuttu square brackets unnayo chusuko. Avi lekapothe adi test fixture, prathi test ki daani counter vasthundi.',
          },
        },
      ],
    },
  ],
});
