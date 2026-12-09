import { defineLesson } from '../../curriculum';
import { softTaskSpec } from './specs';
import { loginSoft } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`expect.soft()` records a failed assertion and lets the test carry on, then the test is marked as failed at the end, with every message listed. That suits a page full of independent facts, like a profile with a name, a plan and a city, where you want every mismatch in one run instead of fixing them one by one. It does not suit a precondition such as being signed in: if the sign-in did not work, every later check says `element(s) not found`, each after seconds of waiting, and the one message that explains it is buried among them. Use a plain `expect` for the gate and `expect.soft` for the facts behind it.',
        te: '`expect.soft()` fail ayina assertion ni record chesi test ni munduku vellanisthundi, tarvatha test chivarlo fail ani mark avthundi, anni messages list tho. Idi independent facts tho nindina page ki saripothundi, name, plan, city unna profile laaga, okkokkati fix cheyyakunda anni mismatches oke run lo kavali anukunnappudu. Sign-in laanti precondition ki saripodu: sign-in work avvakapote, tarvatha prathi check `element(s) not found` antundi, prathi daani mundu konni seconds wait chesi, daanni vivarinche okka message andaritho kalisi daagipothundi. Gate ki plain `expect`, daani venaka unna facts ki `expect.soft` vaadu.',
      },
      code: {
        lang: 'ts',
        code: `// a gate: nothing after it makes sense if this does not hold
await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

// facts on the page: see every mismatch in one run
await expect.soft(page.getByTestId('region')).toHaveText('South');
await expect.soft(page.getByTestId('owner')).toHaveText('Meena');`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `SoftAssert softly = new SoftAssert();
softly.assertEquals(region.getText(), "South");
softly.assertAll();`,
        },
        playwright: {
          lang: 'ts',
          code: `await expect.soft(page.getByTestId('region')).toHaveText('South');`,
        },
        note: {
          en: 'TestNG\'s `SoftAssert` reports nothing until you call `assertAll()`. In Playwright there is no such call: the soft failures are reported when the test ends.',
          te: 'TestNG `SoftAssert` nuvvu `assertAll()` pilichedaaka emi report cheyyadu. Playwright lo aa call ledu: soft failures test ayipoyinappudu report avthayi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A profile page shows Name: Anu Rao, Email: anu@example.com, Plan: Free, City: Hyderabad. Both tests expect the plan to be `Pro` and the city to be `Pune`, so two of the four checks do not match. The first test uses plain `expect`, the second `expect.soft`. How many messages does each print, and which takes longer?',
        te: 'Oka profile page Name: Anu Rao, Email: anu@example.com, Plan: Free, City: Hyderabad chupistundi. Rendu tests plan `Pro`, city `Pune` undali ani expect chesthayi, so naalugu checks lo rendu match avvavu. Modati test plain `expect`, rendo `expect.soft` vaadindi. Prathi daani eni messages print chesthundi, edi ekkuva sepu teesukuntundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/profile.spec.ts',
        code: `// profilePage: Name "Anu Rao", Email "anu@example.com", Plan "Free", City "Hyderabad"

test('hard: stops at the first mismatch', async ({ page }) => {
  await page.setContent(profilePage);
  await expect(page.getByTestId('name')).toHaveText('Anu Rao');
  await expect(page.getByTestId('plan')).toHaveText('Pro');
  await expect(page.getByTestId('city')).toHaveText('Pune');
  await expect(page.getByTestId('email')).toHaveText('anu@example.com');
});

test('soft: reports every mismatch', async ({ page }) => {
  await page.setContent(profilePage);
  await expect.soft(page.getByTestId('name')).toHaveText('Anu Rao');
  await expect.soft(page.getByTestId('plan')).toHaveText('Pro');
  await expect.soft(page.getByTestId('city')).toHaveText('Pune');
  await expect.soft(page.getByTestId('email')).toHaveText('anu@example.com');
});`,
      },
      nudge: {
        en: 'In the first test, what happens to the lines after the first mismatch? In the second, does a mismatch change what the next line does?',
        te: 'Modati test lo, modati mismatch tarvatha unna lines ki emi avthundi? Rendo daanilo, mismatch tarvati line chese pani ni marchutunda?',
      },
      reveal: {
        en: '**The hard test prints one message and the soft test prints two.** The hard test stops at the plan, so the city and the email lines never run, and it takes about 5 seconds. The soft test records the plan mismatch, carries on, records the city mismatch too, and checks the email, which matches. It prints both messages, one after the other, and the call log of each says `Expect "soft toHaveText"` instead of `Expect "toHaveText"`.\n\nThe soft test takes about **10 seconds**. Each mismatch still waits out its own 5 seconds of retrying, so soft assertions do not make a run faster, only more informative. The test is marked failed at the end, even though it ran to the last line.',
        te: '**Hard test oka message print chesthundi, soft test rendu.** Hard test plan daggare aagipothundi, so city, email lines eppudu run avvavu, daadaapu 5 seconds paduthundi. Soft test plan mismatch ni record chesi, munduku vellipoyi, city mismatch ni kuda record chesi, match ayye email ni check chesthundi. Rendu messages okadaani tarvata okati print chesthundi, prathi daani call log lo `Expect "toHaveText"` badulu `Expect "soft toHaveText"` untundi.\n\nSoft test daadaapu **10 seconds** teesukuntundi. Prathi mismatch tana 5 seconds retry ni poorthi chesthundi, so soft assertions run ni vegavantham cheyyavu, ekkuva samacharam istayi anthe. Test chivari line varaku run ayina, chivarlo fail ani mark avthundi.',
      },
    },

    /* 3. Do: harden the gate */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Read the first of three messages and see that it names the real cause (the sign-in) while the other two are its consequences, then pick which line is the gate and which are facts. Show used a dashboard heading and two region and owner facts, so there is no line to copy, and she has to leave the balance and plan checks soft.',
      prompt: {
        en: 'This test signs in with a password the app does not accept, and the output below took **15 seconds**. Three messages, but only the first one explains anything. **Change the code** so the sign-in check is the one that stops the test, and the balance and plan checks stay soft.',
        te: 'Ee test app accept cheyyani password tho sign in chesthundi, kinda output ki **15 seconds** pattindi. Moodu messages, kaani modatidi matrame emi vivaristhundi. Sign-in check test ni aapela, balance, plan checks soft ga unde laa **code ni marchu**.',
      },
      context: { lang: 'text', filename: 'terminal: login.spec.ts', code: loginSoft },
      buggy: {
        lang: 'ts',
        filename: 'tests/login.spec.ts',
        code: `await page.getByLabel('Password').fill('guess');
await page.getByRole('button', { name: 'Sign in' }).click();
await expect.soft(page.getByRole('heading', { name: 'Welcome, Anu' })).toBeVisible();
await expect.soft(page.getByTestId('balance')).toHaveText('$120.00');
await expect.soft(page.getByTestId('plan')).toHaveText('Pro');`,
      },
      check: {
        accept: [
          /^await page\.getByLabel\('Password'\)\.fill\('guess'\)\nawait page\.getByRole\('button', \{ name: 'Sign in' \}\)\.click\(\)\nawait expect\(page\.getByRole\('heading', \{ name: 'Welcome, Anu' \}\)\)\.toBeVisible\(\)\nawait expect\.soft\(page\.getByTestId\('balance'\)\)\.toHaveText\('\$120\.00'\)\nawait expect\.soft\(page\.getByTestId\('plan'\)\)\.toHaveText\('Pro'\)$/,
        ],
        almost: [
          {
            when: /^(?![\s\S]*expect\.soft)/,
            say: {
              en: 'Almost — the sign-in check is the gate, but the balance and the plan are facts about the account page. Once someone is signed in, you want both mismatches in one run, so those two stay soft.',
              te: 'Daggaraki vachav — sign-in check gate, kaani balance, plan account page gurinchi facts. Evaranna sign in ayyaka, rendu mismatches oke run lo kavali, so aa rendu soft ga undali.',
            },
          },
          {
            when: /expect\.soft\(page\.getByRole\('heading'/,
            say: {
              en: 'Almost — look at the heading line. If it does not hold, nothing after it can be true, and the test should stop there. Which form of `expect` stops the test?',
              te: 'Daggaraki vachav — heading line chudu. Adi hold avvakapote daani tarvata emi true kaadu, test akkade aagipovali. Test ni aapedi `expect` lo ye roopam?',
            },
          },
          {
            when: /fill\('secret'\)/,
            say: {
              en: 'Almost — in this scenario the app does not accept the password the test types, and the test is not meant to know a good one. The change is in how the checks behave when sign-in does not work.',
              te: 'Daggaraki vachav — ee scenario lo test type chese password ni app accept cheyyadu, manchi password test ki telvadu. Marpu sign-in work avvakapoyinappudu checks ela behave chesthayo daanilo.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: the heading line should be a plain `expect`, because everything after it depends on it, and the two data lines should stay `expect.soft`.',
          te: 'Daggaraki vachav — ee part inkosari chudu: heading line plain `expect` undali, daani tarvata anni daanipai aadharapadi untayi, rendu data lines `expect.soft` ga undali.',
        },
      },
      hints: [
        {
          en: 'Read the first message. Does it explain the other two?',
          te: 'Modati message chadhuvu. Adi migata rendu vivaristunda?',
        },
        {
          en: 'If the heading is not there, nothing after it can be true, so that check is a gate and should stop the test. The balance and the plan are separate facts. Which form of `expect` stops, and which keeps going?',
          te: 'Heading lekapote daani tarvata emi true kaadu, so aa check gate, test ni aapali. Balance, plan veru veru facts. `expect` lo ye roopam aaputhundi, edi munduku veltundi?',
        },
        {
          code: `await page.getByLabel('Password').fill('guess');
await page.getByRole('button', { name: 'Sign in' }).click();
await expect(page.getByRole('heading', { name: 'Welcome, Anu' })).toBeVisible();
await expect.soft(page.getByTestId('balance')).toHaveText('$120.00');
await expect.soft(page.getByTestId('plan')).toHaveText('Pro');`,
          why: {
            en: 'With the sign-in as a plain `expect`, the test stops after one 5-second wait and one message, the heading one, which names the problem. On a page where sign-in worked, the balance and the plan are still checked softly, so both mismatches show in one run.',
            te: 'Sign-in plain `expect` ayithe, test oka 5-second wait, oka message tho aagipothundi, adi heading di, samasya peru cheptundi. Sign-in work ayina page lo, balance, plan soft ga check avthayi, so rendu mismatches oke run lo kanipistayi.',
          },
        },
      ],
      success: {
        en: 'One wait, one message, and it names the cause. The two data lines are still soft, so on a page where sign-in worked, a balance and a plan that did not match would both be reported together.',
        te: 'Oka wait, oka message, adi karanam peru cheptundi. Rendu data lines inkaa soft, so sign-in work ayina page lo, balance, plan match avvakapote rendu kalisi report avthayi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: when would you use `expect.soft`, when a plain `expect`, and what happens if you make a precondition soft?',
        te: 'Nee maatallo cheppu: `expect.soft` eppudu vaadatav, plain `expect` eppudu, precondition ni soft chesthe emi avthundi?',
      },
      starter: {
        en: 'Soft is good when… a plain expect for… if sign-in is soft then…',
        te: 'Soft manchidi… plain expect… sign-in soft ayithe…',
      },
      modelAnswer: {
        en: '`expect.soft` is for a page full of independent facts, like the fields of a profile. A mismatch is recorded, the test carries on, and at the end I get every mismatch in one run. A plain `expect` is for a gate, a check that everything after it depends on, like being signed in or being on the right page. If I make a gate soft and it does not hold, the test keeps going, and each later check waits its full 5 seconds and reports `element(s) not found`. I get a long run and a pile of messages, and the one that explains it is the first, buried among its own consequences. Soft assertions do not save time, since each mismatch still waits out its timeout. They save round trips.',
        te: '`expect.soft` independent facts tho nindina page ki, profile fields laaga. Mismatch record avthundi, test munduku veltundi, chivarlo anni mismatches oke run lo vasthayi. Plain `expect` gate ki, daani tarvata anni aadharapadina check ki, sign in avvadam leka sariyaina page lo undadam laaga. Gate ni soft chesthe adi hold avvakapote test munduku veltundi, tarvati prathi check poorthi 5 seconds wait chesi `element(s) not found` report chesthundi. Peddha run, messages gutta vasthayi, daanni vivarinchedi modatidi, tana consequences madhya daagipothundi. Soft assertions time bachayinchavu, endukante prathi mismatch tana timeout wait chesthundi. Avi round trips bachayisthayi.',
      },
      keyIdeas: [
        {
          en: '`expect.soft` for independent facts: every mismatch in one run',
          te: 'Independent facts ki `expect.soft`: anni mismatches oke run lo',
        },
        {
          en: 'A plain `expect` for a gate that later checks depend on',
          te: 'Tarvati checks daanipai aadharapade gate ki plain `expect`',
        },
        {
          en: 'A soft gate means a long run and messages that bury the cause; each mismatch still waits out its timeout',
          te: 'Soft gate ante peddha run, karanam ni daachey messages; prathi mismatch inkaa tana timeout wait chesthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'On TodoMVC, run the same mismatches with `expect.soft` and with `expect`, count the messages, then add a gate and watch the soft checks stop running.',
        te: 'TodoMVC lo, same mismatches ni `expect.soft` tho, `expect` tho run chesi, messages lekka pettu, tarvatha gate add chesi soft checks run avvadam aagipovadam chudu.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `soft.spec.ts`, paste this in and save. In each test, the first two checks do not match the page on purpose. Run it.',
            te: '`tests` folder lo `soft.spec.ts` create chesi, idi paste chesi save chey. Prathi test lo modati rendu checks page tho kavaalane match avvavu. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/soft.spec.ts', code: softTaskSpec },
          command: 'npx playwright test soft.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Count the messages under each test, and compare how long each test took. The soft one reports the footer and the count; the hard one stops at the footer.',
            te: 'Prathi test kinda messages lekka pettu, prathi test ki entha sepu pattindo compare chey. Soft okati footer, count report chesthundi; hard okati footer daggare aagipothundi.',
          },
        },
        {
          text: {
            en: 'Now add a gate as the first line of the soft test, with a number that does not match on purpose, so you can see what a stopped gate does. Run again.',
            te: 'Ippudu soft test modati line ga oka gate add chey, kavaalane match avvani number tho, aagipoyina gate emi chesthundo chudadaniki. Malli run cheyyi.',
          },
          code: {
            lang: 'ts',
            code: `  await expect(page.getByTestId('todo-item')).toHaveCount(5);`,
          },
          command: 'npx playwright test soft.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Change the `5` to `3` so the gate holds, and run once more. The two soft messages come back.',
            te: '`5` ni `3` chesi gate hold ayyela chesi, malli oka sari run cheyyi. Rendu soft messages malli vasthayi.',
          },
          command: 'npx playwright test soft.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `2 failed`. The soft test prints two messages (`Expected: "3 items left"` and `Expected: 4`) and takes about 10 seconds; the hard test prints one and takes about 5. With the gate at `5`, the soft test prints a single message, `Expected: 5` and `Received: 3`, and the soft lines never run. With the gate at `3`, you get the two soft messages again.',
        te: 'First run: `2 failed`. Soft test rendu messages print chesthundi (`Expected: "3 items left"`, `Expected: 4`), daadaapu 10 seconds paduthundi; hard test okati print chesi daadaapu 5 teesukuntundi. Gate `5` unnappudu, soft test okka message print chesthundi, `Expected: 5`, `Received: 3`, soft lines eppudu run avvavu. Gate `3` ayithe, rendu soft messages malli vasthayi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The soft test only prints one message even without the gate',
            te: 'Gate lekunda kuda soft test okka message matrame print chesthundi',
          },
          fix: {
            en: 'Check that both of the first two lines in that test start with `await expect.soft(`. One plain `expect` among them stops the test at that line.',
            te: 'Aa test lo modati rendu lines `await expect.soft(` tho start avthunnayo check chey. Vaatilo oka plain `expect` unte test aa line daggare aagipothundi.',
          },
        },
      ],
    },
  ],
});
