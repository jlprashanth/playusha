import { defineLesson } from '../../curriculum';
import { beyondTaskSpec } from './specs';
import { refreshPending, savedPollTimeout } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Not everything worth asserting is on the page: a job status from an API, a value in storage, a file on disk. `expect.poll(() => value)` calls your function again and again until an ordinary matcher like `.toBe(0)` passes. `expect(async () => { ... }).toPass()` retries a whole block, actions included, until nothing in it throws. Both give up when their timeout runs out. `expect.poll` uses the 5 seconds every `expect` has. `toPass` has no limit of its own and runs until the test itself times out at 30 seconds, so give it one. Any assertion also takes its own `{ timeout }`, which is better than raising the limit for the whole project because of one slow check.',
        te: 'Assert cheyyalsina prathidi page lo undadu: API nundi job status, storage lo value, disk lo file. `expect.poll(() => value)` nee function ni `.toBe(0)` laanti saadharana matcher pass ayye varaku malli malli pilusthundi. `expect(async () => { ... }).toPass()` motham block ni, actions tho paatu, andulo emi throw cheyyaka povadam varaku malli try chesthundi. Rendu timeout aipoyaka aagipothayi. `expect.poll` prathi `expect` ki unde 5 seconds vaadutundi, `toPass` ki tana limit ledu, test timeout 30 seconds ki time out ayye varaku run avthundi, so daaniki oka limit ivvu. Edaina assertion tana `{ timeout }` kuda teesukuntundi, oka slow check kosam motham project limit penchadam kante adi manchidi.',
      },
      code: {
        lang: 'ts',
        code: `// state that is not in the DOM: ask again until it is what you expect
await expect.poll(() => orderStatus(request, 1042), { timeout: 15_000 }).toBe('shipped');

// a block that has to be retried as a whole
await expect(async () => {
  const response = await request.get('/api/orders/1042');
  expect(response.status()).toBe(200);
}).toPass({ timeout: 10_000 });`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `new WebDriverWait(driver, Duration.ofSeconds(15))
    .until(d -> orderStatus(1042).equals("shipped"));`,
        },
        playwright: {
          lang: 'ts',
          code: `await expect.poll(() => orderStatus(request, 1042), { timeout: 15_000 }).toBe('shipped');`,
        },
        note: {
          en: '`WebDriverWait.until` with a lambda is the Selenium way to wait on a condition that is not an element. `expect.poll` is the same idea, and the matcher shows the last value it saw when it gives up.',
          te: 'Element kaani condition kosam wait cheyyadaniki Selenium lo lambda tho `WebDriverWait.until`. `expect.poll` same idea, aagipoyinappudu matcher chivari chusina value ni chupisthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A fake backend has three jobs, and one finishes every few hundred milliseconds. `pending(page)` asks it how many are left. Four tests. Which **pass** and which **stop**? For the ones that stop, does the message have an `N × locator resolved` line, and how does it show that anything was retried?',
        te: 'Oka fake backend ki moodu jobs unnayi, prathi konni vandala milliseconds ki okati poorthi avthundi. `pending(page)` entha migilayo adugutundi. Nalugu tests. Edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaatilo `N × locator resolved` line untunda, emaina retry ayyindani ela chupisthundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/jobs.spec.ts',
        code: `// startJobs(page, ms): three jobs, one finishes every \`ms\` milliseconds
// pending(page): asks the backend how many jobs are left

test('A: read once', async ({ page }) => {
  await startJobs(page, 300);              // all three done after about 1 second
  expect(await pending(page)).toBe(0);
});

test('B: poll, jobs take 1 second', async ({ page }) => {
  await startJobs(page, 300);
  await expect.poll(() => pending(page)).toBe(0);
});

test('C: poll, jobs take 7.5 seconds', async ({ page }) => {
  await startJobs(page, 2500);
  await expect.poll(() => pending(page)).toBe(0);
});

test('D: poll with its own timeout', async ({ page }) => {
  await startJobs(page, 2500);
  await expect.poll(() => pending(page), { timeout: 10_000 }).toBe(0);
});`,
      },
      nudge: {
        en: 'A reads at the first instant. For C and D, compare the time the jobs take with the time `expect.poll` allows.',
        te: 'A modati instant lo chaduvuthundi. C, D ki, jobs teesukune time ni `expect.poll` ichche time tho compare chey.',
      },
      reveal: {
        en: '**A and C stop; B and D pass.**\n\n**A** stops at once: `Expected: 0`, `Received: 3`. It is a plain `expect` on a value that was read once, so there is no retry and no `Timeout:` line. **B** passes after about a second, because `expect.poll` keeps calling the function.\n\n**C** stops after 5 seconds: `Expected: 0`, `Received: 2`, and then `Call Log: - Timeout 5000ms exceeded while waiting on the predicate`. There is no `N × locator resolved` line, because no locator is involved. That `exceeded while waiting on the predicate` line is how a poll says it kept trying, and `Received:` is the last value it saw. The jobs needed about 7.5 seconds and `expect.poll` allows 5.\n\n**D** gives that one check 10 seconds and passes after about 8, without touching the limit of any other assertion.',
        te: '**A, C aagipothayi; B, D pass avthayi.**\n\n**A** ventane aagipothundi: `Expected: 0`, `Received: 3`. Okasari chaduvina value meeda plain `expect`, so retry ledu, `Timeout:` line ledu. **B** daadaapu oka second tarvatha pass avthundi, endukante `expect.poll` function ni pilustune untundi.\n\n**C** 5 seconds tarvatha aagipothundi: `Expected: 0`, `Received: 2`, tarvatha `Call Log: - Timeout 5000ms exceeded while waiting on the predicate`. `N × locator resolved` line ledu, endukante locator emi ledu. Aa `exceeded while waiting on the predicate` line poll try chesthune undani cheppe vidhanam, `Received:` adi chusina chivari value. Jobs ki daadaapu 7.5 seconds kavali, `expect.poll` 5 istundi.\n\n**D** aa oka check ki 10 seconds ichi daadaapu 8 lo pass avthundi, inka e assertion limit ni touch cheyyakunda.',
      },
    },

    /* 3. Do: retry the click as well */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'Diagnose from the log that the assertion did retry (many `locator resolved` lines) but the page can never change, because the status only updates when Refresh is clicked again. The fix is to put the click inside what is retried, and she has to place two different timeouts: half a second on each look, ten seconds on the whole block. Show only demonstrated `toPass` around an API request.',
      prompt: {
        en: 'The report is ready about 2 seconds after the page opens, but the page only checks when someone clicks **Refresh**. Read the log: the assertion kept looking for the whole 5 seconds. **Rewrite the test** so the click is retried together with the check. Each look at the status should be short, about **500 ms** and no more than a second, and the whole thing should give up after **10 seconds**.',
        te: 'Report page open ayyaka daadaapu 2 seconds ki ready avthundi, kaani evaranna **Refresh** click chesinappude page check chesthundi. Log chadhuvu: assertion motham 5 seconds choosthune undi. Click ni check tho kalipi retry ayyela **test ni malli raayi**. Status ni prathi sari chuse sepu takkuva ga undali, daadaapu **500 ms**, oka second kante ekkuva kaadu, motham pani **10 seconds** tarvatha aagipovali.',
      },
      context: { lang: 'text', filename: 'terminal: refresh.spec.ts', code: refreshPending },
      buggy: {
        lang: 'ts',
        filename: 'tests/refresh.spec.ts',
        code: `await page.getByRole('button', { name: 'Refresh' }).click();
await expect(page.getByTestId('status')).toHaveText('Done');`,
      },
      check: {
        accept: [
          /^await expect\(async \(\) => \{\nawait page\.getByRole\('button', \{ name: 'Refresh' \}\)\.click\(\)\nawait expect\(page\.getByTestId\('status'\)\)\.toHaveText\('Done', \{ timeout: (?:[1-9]\d{0,2}|1000|1_000) \}\)\n\}\)\.toPass\(\{ timeout: 10_?000 \}\)$/,
        ],
        almost: [
          {
            when: /^(?![\s\S]*toPass)/,
            say: {
              en: 'Almost — the assertion already retried for the whole 5 seconds, and the page never changed, because nothing clicked again. Which wrapper retries a whole block, click included?',
              te: 'Daggaraki vachav — assertion already motham 5 seconds retry chesindi, kaani page maaraledu, endukante malli evvaru click cheyyaledu. Click tho paatu motham block ni retry chese wrapper edi?',
            },
          },
          {
            when: /\}\)\.toPass\(\)/,
            say: {
              en: 'Almost — without a limit, `toPass` keeps trying until the test\'s own 30 seconds run out. Which timeout says the whole block gives up after 10 seconds?',
              te: 'Daggaraki vachav — limit lekapote `toPass` test tana 30 seconds aipoye varaku try chesthune untundi. Motham block 10 seconds tarvatha aagipovali ani cheppe timeout edi?',
            },
          },
          {
            when: /toHaveText\('Done'\)/,
            say: {
              en: 'Almost — look at how long this takes. An assertion inside `toPass` still waits its own 5 seconds on every try, so the click only repeats after each 5 seconds. Which timeout belongs on the look itself?',
              te: 'Daggaraki vachav — idi entha sepu paduthundo chudu. `toPass` lopala assertion prathi try lo tana 5 seconds wait chesthundi, so click prathi 5 seconds tarvatha matrame repeat avthundi. Choose daaniki ye timeout undali?',
            },
          },
          {
            when: /waitForTimeout/,
            say: {
              en: 'Almost — a pause waits for a time, not for the report, and the page still only updates on a click. What needs repeating is the click and the check together.',
              te: 'Daggaraki vachav — pause oka time kosam wait chesthundi, report kosam kaadu, page inkaa click chesinappude update avthundi. Repeat avvalsindi click, check kalisi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: wrap the click and the assertion in `expect(async () => { ... }).toPass(...)`, with a short `timeout` on the assertion and the 10 seconds on `toPass`.',
          te: 'Daggaraki vachav — ee part inkosari chudu: click, assertion ni `expect(async () => { ... }).toPass(...)` lo wrap chey, assertion ki chinna `timeout`, `toPass` ki 10 seconds.',
        },
      },
      hints: [
        {
          en: 'The log shows many `locator resolved` lines, so the assertion did retry. Why did retrying never help?',
          te: 'Log lo chaala `locator resolved` lines unnayi, so assertion retry chesindi. Retry enduku eppudu help cheyyaledu?',
        },
        {
          en: 'The status changes only when Refresh is clicked, and the click ran once. Put the click inside the thing that retries. An assertion inside it keeps its own 5-second timeout, so give that one a short timeout, and give the whole block its 10 seconds.',
          te: 'Refresh click chesinappude status maruthundi, click okasari run ayyindi. Click ni retry ayye daani lopala pettu. Daani lopala assertion tana 5-second timeout ni kalagi untundi, so daaniki chinna timeout ivvu, motham block ki 10 seconds ivvu.',
        },
        {
          code: `await expect(async () => {
  await page.getByRole('button', { name: 'Refresh' }).click();
  await expect(page.getByTestId('status')).toHaveText('Done', { timeout: 500 });
}).toPass({ timeout: 10_000 });`,
          why: {
            en: 'Each try clicks Refresh and looks for half a second. The first tries say `Pending`, and the first try after the 2 seconds says `Done`, so the test passes after about 2.5 seconds. Without the `500`, each try would wait its own 5 seconds, and the same test takes about 5.3.',
            te: 'Prathi try Refresh click chesi, ardha second chusthundi. Modati tries `Pending` antayi, 2 seconds tarvatha modati try `Done` antundi, so test daadaapu 2.5 seconds ki pass avthundi. `500` lekapote prathi try tana 5 seconds wait chesthundi, same test daadaapu 5.3 paduthundi.',
          },
        },
      ],
      success: {
        en: 'Now the click is part of what repeats, so the test follows the page: it asks again until the report says `Done`, and it gives up on its own after 10 seconds instead of at the 30-second test limit.',
        te: 'Ippudu click repeat ayye daanilo bhaagam, so test page ni anusaristundi: report `Done` antundi varaku adugutune untundi, 30-second test limit daggara kaakunda tanantaata 10 seconds tarvatha aagipothundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: when do you use `expect.poll` and when `toPass`, and why would you give them, or any single assertion, its own timeout?',
        te: 'Nee maatallo cheppu: `expect.poll` eppudu, `toPass` eppudu vaadatav, mariyu vaatiki, leka e okka assertion ki ayina, tana timeout enduku istav?',
      },
      starter: {
        en: 'expect.poll is for a value that… toPass is for a block that… a timeout per assertion because…',
        te: 'expect.poll … value ki… toPass … block ki… prathi assertion ki timeout endukante…',
      },
      modelAnswer: {
        en: '`expect.poll` takes a function that returns a value, for state that is not the DOM, such as an API status or a value in storage, and calls it again and again until an ordinary matcher passes. `toPass` takes a block and retries all of it until nothing throws, so it fits conditions that need an action each time, like clicking Refresh and then checking. Neither has a locator, so their messages have no `N × locator resolved` line; they end with `Timeout … exceeded while waiting on the predicate`. `toPass` has no limit of its own, so I give it one, or it runs until the 30-second test timeout. Giving one slow check its own `{ timeout }` keeps every other assertion strict and quick, where raising the project limit would slow all of them.',
        te: '`expect.poll` value return chese function teesukuntundi, DOM kaani state ki, API status leka storage lo value laaga, saadharana matcher pass ayye varaku daanini malli malli pilusthundi. `toPass` oka block teesukuni, andulo emi throw cheyyani varaku antha retry chesthundi, so prathi saari action kavalsina conditions ki saripothundi, Refresh click chesi check cheyyadam laaga. Rendu daaniki locator ledu, so messages lo `N × locator resolved` line undadu; `Timeout … exceeded while waiting on the predicate` tho mugusthayi. `toPass` ki tana limit ledu, so nenu ichchedaanni, lekapote 30-second test timeout varaku run avthundi. Oka slow check ki tana `{ timeout }` ivvadam migata anni assertions ni strict ga, vegam ga unchutundi, project limit penchithe anni slow avthayi.',
      },
      keyIdeas: [
        {
          en: '`expect.poll` re-calls a function until a plain matcher passes; `toPass` retries a whole block',
          te: '`expect.poll` plain matcher pass ayye varaku function ni malli pilusthundi; `toPass` motham block ni retry chesthundi',
        },
        {
          en: 'Their messages have no `locator resolved` line; they end with `exceeded while waiting on the predicate`',
          te: 'Vaati messages lo `locator resolved` line undadu; `exceeded while waiting on the predicate` tho mugusthayi',
        },
        {
          en: 'Give a slow check its own `{ timeout }`, and give `toPass` one, instead of raising the limit for everything',
          te: 'Slow check ki tana `{ timeout }` ivvu, `toPass` ki kuda, anni ki limit penchakunda',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'On TodoMVC, poll what the app saves to storage. First ask for a number that does not match on purpose, to read the three timeouts, then correct it.',
        te: 'TodoMVC lo, app storage lo save chesedi poll chey. Modata kavaalane match avvani number adigi, moodu timeouts chadhuvu, tarvatha sari chey.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `beyond-dom.spec.ts`, paste this in and save. TodoMVC saves its list in the browser\'s `localStorage`, and the three tests ask for 4 todos when only 3 were added. Run it.',
            te: '`tests` folder lo `beyond-dom.spec.ts` create chesi, idi paste chesi save chey. TodoMVC tana list ni browser `localStorage` lo save chesthundi, moodu tests 3 todos matrame add chesina 4 adugutunnayi. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/beyond-dom.spec.ts', code: beyondTaskSpec },
          command: 'npx playwright test beyond-dom.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Compare the three messages. Look at the number inside each `Timeout … exceeded while waiting on the predicate` line, and at how long each test took. One of them looks like this.',
            te: 'Moodu messages compare chey. Prathi `Timeout … exceeded while waiting on the predicate` line lo number, prathi test ki entha sepu pattindo chudu. Okati idi laage untundi.',
          },
          code: { lang: 'text', code: savedPollTimeout },
        },
        {
          text: {
            en: 'Change the `4` to `3` in all three tests and run again.',
            te: 'Moodu tests lo `4` ni `3` chesi malli run cheyyi.',
          },
          command: 'npx playwright test beyond-dom.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `3 failed`. Each says `Expected: 4` and `Received: 3`, and ends with `Timeout 5000ms exceeded while waiting on the predicate`, `Timeout 1000ms …` and `Timeout 2000ms …`, matching the timeout each one was given. None of them has an `N × locator resolved` line. After the change: `3 passed`.',
        te: 'First run: `3 failed`. Prathi okkati `Expected: 4`, `Received: 3` antundi, `Timeout 5000ms exceeded while waiting on the predicate`, `Timeout 1000ms …`, `Timeout 2000ms …` tho mugusthundi, prathi daaniki ichina timeout ki saripoyela. Vaatilo e okkatiki `N × locator resolved` line ledu. Marpu tarvatha: `3 passed`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The first test takes 5 seconds and I expected it to be quicker',
            te: 'Modati test 5 seconds teesukundi, nenu inka vegam anukunna',
          },
          fix: {
            en: 'That is the default for `expect.poll`. The second test shows how to shorten it for one assertion: `{ timeout: 1000 }` as the second argument of `expect.poll`.',
            te: 'Adi `expect.poll` default. Rendo test oka assertion ki daanini ela taggincho chupisthundi: `expect.poll` rendo argument ga `{ timeout: 1000 }`.',
          },
        },
      ],
    },
  ],
});
