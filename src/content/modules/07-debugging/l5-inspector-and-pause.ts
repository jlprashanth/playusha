import { defineLesson } from '../../curriculum';
import { pauseSpec } from './specs';
import { discountDisabled, pausePlain, pauseSlow } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'The Inspector is a window that pauses a test so you can step through it. `await page.pause()` stops the test at that line and opens it, but only in a headed run, because a headless run skips it. `npx playwright test --debug` opens the Inspector from the first line, runs headed, and removes the test timeout. In the window, Step over runs one line, Resume runs on, and Pick locator tries a locator on the live page. To keep the pause out of everyone\'s runs, guard it: `process.env.NAME` reads an environment variable, which is `undefined` until you set it, so an `if` on it stays false. Playwright Test has no `--slow-mo` flag, so `slowMo` goes in the config, where `?? 0` gives 0 when `SLOW_MO` is missing and `Number(…)` turns the text into a number.',
        te: 'Inspector test ni pause chesi step by step cheyyadaniki oka window. `await page.pause()` aa line daggara test ni aapi Inspector open chesthundi, kani headed run lo matrame, endukante headless run daanini skip chesthundi. `npx playwright test --debug` modati line nundi Inspector open chesthundi, headed ga run chesthundi, test timeout teesesthundi. Window lo Step over oka line run chesthundi, Resume mundu ki velthundi, Pick locator live page meeda locator try chesthundi. Pause andari runs lo raakunda guard cheyyi: `process.env.NAME` oka environment variable ni chaduvuthundi, nuvvu set cheyyadam varaku adi `undefined`, so daani meeda `if` false ga untundi. Playwright Test ki `--slow-mo` flag ledu, so `slowMo` config lo untundi, akkada `?? 0` `SLOW_MO` lekapothe 0 istundi, `Number(…)` text ni number ga marchuthundi.',
      },
      code: {
        lang: 'ts',
        code: `// in the test: stops only when you ask for it
// process.env.DEBUG_X is the variable DEBUG_X: text when you set it, undefined when you did not,
// and undefined counts as false, so without the variable the pause is skipped
if (process.env.DEBUG_X) await page.pause();

// in playwright.config.ts: slow motion stays off unless SLOW_MO is set
// ?? 0 means "or 0 if SLOW_MO is missing", and Number() turns the text "800" into the number 800
use: { launchOptions: { slowMo: Number(process.env.SLOW_MO ?? 0) } },`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A teammate leaves `await page.pause();` in a test and pushes it. CI runs `npx playwright test`, headless. You run the same file on your laptop with `--headed`. What happens in each?',
        te: 'Oka teammate test lo `await page.pause();` unchi push chesaru. CI `npx playwright test` headless ga run chesthundi. Nuvvu ade file ni laptop lo `--headed` tho run chesthav. Rendu chotla emi jarugutundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/pause.spec.ts',
        code: `test('apply a discount code', async ({ page }) => {
  await page.setContent(basketPage);
  await page.getByLabel('Code').fill('SAVE10');
  await page.pause();
  await page.getByRole('button', { name: 'Apply code' }).click();
  await expect(page.getByRole('status')).toHaveText('Total: 36');
});`,
      },
      nudge: {
        en: 'Think about who is there to press a button in each run.',
        te: 'Prathi run lo button nokke varu evaru unnaro alochinchu.',
      },
      reveal: {
        en: '**On CI, the test passes.** A headless run skips `page.pause()` and carries on, so the line does no harm there, and nobody notices it.\n\n**On your laptop with `--headed`, the run stops at that line** and opens the Inspector. It waits for someone to press Resume. When this was run, it was still waiting after almost a minute, well past the 30-second test timeout.\n\nSo the same line is invisible on CI and a stall for anyone who runs the file headed. That is the reason to guard it.',
        te: '**CI lo test pass avthundi.** Headless run `page.pause()` ni skip chesi mundu ki velthundi, so aa line akkada harm cheyyadu, evaru gamanincharu.\n\n**Nee laptop lo `--headed` tho, run aa line daggara aagipothundi** mariyu Inspector open avthundi. Evaraina Resume nokkevaraku wait chesthundi. Idi run chesinappudu, daadapu oka nimisham tarvatha kuda wait chesthune undi, 30-second test timeout daati.\n\nSo ade line CI lo kanipinchadu, headed ga run chese vaariki stall. Anduke daanini guard cheyyali.',
      },
    },

    /* 3. Do: guard a pause and put it where it helps */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'The output only says the button is disabled, so she needs to see the page at that moment: the pause belongs after the page is set up and right before the click that waits, not on the first line where the page is blank. It must also be guarded by the DEBUG_BASKET variable, because an unguarded pause stalls every headed run. Two decisions, placement and guard, and the buggy code gets both wrong.',
      prompt: {
        en: 'This click waits on a disabled button, and you want to look at the page just before it, in your own run only. **Change the lines** so the test pauses only when `DEBUG_BASKET` is set, and where you can see the page in the state the click is waiting on.',
        te: 'Ee click disabled button kosam wait chesthundi, daani mundu page ni chudali anukuntunnav, nee run lo matrame. `DEBUG_BASKET` set chesinappudu matrame test pause ayyela, mariyu click wait chese state lo page chudagalige chota **lines marchu**.',
      },
      context: { lang: 'text', filename: 'terminal: discount.spec.ts', code: discountDisabled },
      buggy: {
        lang: 'ts',
        filename: 'tests/discount.spec.ts',
        code: `await page.pause();
await page.setContent(basketPage);
await page.getByRole('button', { name: 'Apply code' }).click();
await expect(page.getByRole('status')).toHaveText('Total: 36');`,
      },
      check: {
        accept: [
          /^(?=[\s\S]*setContent\()(?=[\s\S]*if \(process\.env\.DEBUG_BASKET(?: === '1')?\) (?:await page\.pause\(\)|\{\s*await page\.pause\(\);?\s*\}))(?=[\s\S]*setContent\([\s\S]*DEBUG_BASKET[\s\S]*Apply code[^\n]*\.click\(\))(?![\s\S]*(?:^|\n)await page\.pause\(\)(?!\n\}))[\s\S]+$/,
        ],
        almost: [
          {
            when: /(?:^|\n)await page\.pause\(\)(?!\n\})/,
            say: {
              en: 'Almost — this pause runs every time, for everyone. Put it behind an `if` that reads `process.env.DEBUG_BASKET`, so only your run stops.',
              te: 'Daggaraki vachav — ee pause prathi sari, andariki run avthundi. Daanini `process.env.DEBUG_BASKET` chaduvuthe `if` venuka pettu, so nee run matrame aagutundi.',
            },
          },
          {
            when: /pause\(\)[^\n]*\n(?:\}\n)?await page\.setContent/,
            say: {
              en: 'Almost — the guard is right, but the pause comes before the page exists, so the Inspector would show a blank page. Put it where the page is set up and the click is next.',
              te: 'Daggaraki vachav — guard sarigga undi, kani pause page ready avvakamundu vasthundi, so Inspector blank page chupistundi. Page set up ayyi, next click unna chota pettu.',
            },
          },
          {
            when: /process\.env\.(?!DEBUG_BASKET)\w+/,
            say: {
              en: 'Almost — the variable for this one is called `DEBUG_BASKET`, and the guard has to read exactly that name.',
              te: 'Daggaraki vachav — idi kosam variable peru `DEBUG_BASKET`, guard ade peru chadavali.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: one `page.pause()`, inside an `if` on `process.env.DEBUG_BASKET`, after `setContent` and just before the click.',
          te: 'Daggaraki vachav — ee part inkosari chudu: okka `page.pause()`, `process.env.DEBUG_BASKET` meeda `if` lopala, `setContent` tarvatha, click ki mundu.',
        },
      },
      hints: [
        {
          en: 'The Inspector shows the page as it is at the line where it pauses. What does the page look like on the first line of the test?',
          te: 'Pause ayye line daggara page ela undo Inspector chupistundi. Test modati line daggara page ela untundi?',
        },
        {
          en: 'Two changes: move the pause to just before the click that waits, and wrap it in an `if` on `process.env.DEBUG_BASKET`. Without the `if`, it stops every headed run.',
          te: 'Rendu marpulu: pause ni wait chese click mundu ki jarupu, `process.env.DEBUG_BASKET` meeda `if` lo petti. `if` lekapothe prathi headed run aagipothundi.',
        },
        {
          code: `await page.setContent(basketPage);
if (process.env.DEBUG_BASKET) await page.pause();
await page.getByRole('button', { name: 'Apply code' }).click();
await expect(page.getByRole('status')).toHaveText('Total: 36');`,
          why: {
            en: 'The page is set up, so the Inspector shows **Apply code** greyed out, which is what the log said. The `if` keeps the pause out of every run except yours.',
            te: 'Page set up ayyindi, so Inspector **Apply code** grey ga chupistundi, log cheppindi ade. `if` nee run tappa migata anni runs nundi pause ni dooram unchutundi.',
          },
        },
      ],
      success: {
        en: 'A pause shows the page where it stops, so it goes right before the step you are unsure about, after the page is ready. The `if` on an environment variable keeps it out of every run except the one where you set the variable.',
        te: 'Pause aagina chota page ni chupistundi, so mee doubt unna step mundu, page ready ayyaka pettali. Environment variable meeda `if` nuvvu variable set chesina run tappa migata anni runs nundi daanini dooram unchutundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what do `page.pause()`, `--debug` and `slowMo` each do, and why guard a pause with an environment variable?',
        te: 'Nee maatallo cheppu: `page.pause()`, `--debug`, `slowMo` ivi okokkati emi chesthayi, pause ni environment variable tho enduku guard cheyyali?',
      },
      starter: {
        en: '`page.pause()` stops… `--debug`… `slowMo`…',
        te: '`page.pause()` aapesthundi… `--debug`… `slowMo`…',
      },
      modelAnswer: {
        en: '`page.pause()` stops the test at one line and opens the Inspector, so I can look at the live page, step over lines one at a time, and use Pick locator. It only works in a headed run, and a headless run skips it. `--debug` does it from the first line, headed, with the timeout removed, so I do not have to edit the test. `slowMo` makes every action wait a little, which helps when a test is too fast to follow. I guard a pause with `if (process.env.DEBUG_X)` because an unguarded one is skipped on CI, so nobody sees it, but it stalls anyone who runs the file headed. Playwright Test has no `--slow-mo` flag, so `slowMo` goes in the config.',
        te: '`page.pause()` oka line daggara test ni aapi Inspector open chesthundi, so live page chudochu, lines ni okokkati step over cheyyochu, Pick locator vaadochu. Adi headed run lo matrame pani chesthundi, headless daanini skip chesthundi. `--debug` adi modati line nundi, headed ga, timeout teesi chesthundi, so test ni edit cheyyakkarledu. `slowMo` prathi action ki konchem wait pedutundi, test follow cheyyalenanta fast ga unnappudu help chesthundi. Pause ni `if (process.env.DEBUG_X)` tho guard chesthanu, endukante guard lekunda unnadi CI lo skip avthundi, evaru gamanincharu, kani file ni headed ga run chese vaariki stall chesthundi. Playwright Test ki `--slow-mo` flag ledu, so `slowMo` config lo pettali.',
      },
      keyIdeas: [
        {
          en: '`page.pause()` stops one test at one line and works only in a headed run',
          te: '`page.pause()` oka test ni oka line daggara aapesthundi, headed run lo matrame pani chesthundi',
        },
        {
          en: '`--debug` pauses from the first line, headed, with no test timeout; `slowMo` slows every action',
          te: '`--debug` modati line nundi, headed ga, test timeout lekunda pause chesthundi; `slowMo` prathi action ni nemmadi chesthundi',
        },
        {
          en: 'Guard a pause with an environment variable so it never stalls anyone else',
          te: 'Pause ni environment variable tho guard chey, so inkevarini aapadu',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Run the same test three ways: normally, paused in the Inspector, and in slow motion. The Inspector is a window, so the steps say what to look for in it.',
        te: 'Ade test ni moodu daarulalo run cheyyi: normal ga, Inspector lo pause chesi, slow motion lo. Inspector oka window, so steps daanilo emi chudalo chepthayi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `pause.spec.ts` and paste this in. The pause line is there, behind the guard.',
            te: '`tests` folder lo `pause.spec.ts` create chesi idi paste chey. Pause line guard venuka undi.',
          },
          code: { lang: 'ts', filename: 'tests/pause.spec.ts', code: pauseSpec },
        },
        {
          text: {
            en: 'Run it as it is. The variable is not set, so the pause is skipped and the test passes. Your times will differ.',
            te: 'Alaage run cheyyi. Variable set cheyyaledu, so pause skip avthundi, test pass avthundi. Nee times vere untayi.',
          },
          command: 'npx playwright test pause.spec.ts --project=chromium --reporter=list',
          code: { lang: 'text', code: pausePlain },
        },
        {
          text: {
            en: 'Now set the variable and run headed. This is PowerShell; on macOS or Linux, put `DEBUG_BASKET=1` in front of the command. The browser and the Inspector open, and the test stops at the pause.',
            te: 'Ippudu variable set chesi headed ga run cheyyi. Idi PowerShell; macOS leka Linux lo command mundu `DEBUG_BASKET=1` pettu. Browser, Inspector open avthayi, test pause daggara aagipothundi.',
          },
          command: '$env:DEBUG_BASKET = "1"; npx playwright test pause.spec.ts --project=chromium --headed',
        },
        {
          text: {
            en: 'In the Inspector, look for the highlighted line, which is the pause. Press **Step over (F10)** to run one line. Use **Pick locator** and click the **Apply code** button on the page to see its locator. Then press **Resume (F8)** to finish the test.',
            te: 'Inspector lo highlight ayina line chudu, adi pause. **Step over (F10)** nokki oka line run chey. **Pick locator** vaadi page lo **Apply code** button meeda click chesi daani locator chudu. Tarvatha **Resume (F8)** nokki test mugimpu.',
          },
        },
        {
          text: {
            en: 'Clear the variable. Then run with `--debug`, which opens the Inspector at the first line with no variable and no edit.',
            te: 'Variable clear chey. Tarvatha `--debug` tho run cheyyi, adi variable lekunda, edit cheyyakunda modati line daggara Inspector open chesthundi.',
          },
          command: 'Remove-Item Env:DEBUG_BASKET; npx playwright test pause.spec.ts --project=chromium --debug',
        },
        {
          text: {
            en: 'Last, slow motion. In `playwright.config.ts`, add this line inside `use`. It stays off unless `SLOW_MO` is set.',
            te: 'Chivara slow motion. `playwright.config.ts` lo `use` lopala ee line add chey. `SLOW_MO` set cheyyakapothe off ga untundi.',
          },
          code: { lang: 'ts', code: `launchOptions: { slowMo: Number(process.env.SLOW_MO ?? 0) },` },
        },
        {
          text: {
            en: 'Run it with `SLOW_MO` set to 800 milliseconds. The same test now takes noticeably longer, because every action waits.',
            te: '`SLOW_MO` ni 800 milliseconds ki set chesi run cheyyi. Ade test ippudu gamaninchedanta ekkuva time teesukuntundi, endukante prathi action wait chesthundi.',
          },
          command: '$env:SLOW_MO = "800"; npx playwright test pause.spec.ts --project=chromium --reporter=list',
          code: { lang: 'text', code: pauseSlow },
        },
        {
          text: {
            en: 'Clear it, so the next run is at normal speed.',
            te: 'Daanini clear chey, so next run normal speed lo untundi.',
          },
          command: 'Remove-Item Env:SLOW_MO',
        },
      ],
      expect: {
        en: 'First run: `1 passed` in well under a second. Headed with the variable: an Inspector window with a highlighted pause line, and the test finishes only after Resume. With `SLOW_MO=800`: the same test takes a second or more, where it took a fraction of a second before.',
        te: 'First run: `1 passed`, oka second kante chaala takkuva lo. Variable tho headed: highlight ayina pause line unna Inspector window, Resume tarvatha matrame test mugusthundi. `SLOW_MO=800` tho: ade test oka second leka ekkuva teesukuntundi, mundu second lo konchem matrame.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'PowerShell says `$env:` is not recognised, or you are on macOS, Linux or cmd',
            te: 'PowerShell `$env:` recognise cheyyadam ledu antundi, leka nuvvu macOS, Linux, cmd lo unnav',
          },
          fix: {
            en: 'On macOS or Linux, put the variable in front: `DEBUG_BASKET=1 npx playwright test pause.spec.ts --project=chromium --headed`. In cmd, use `set DEBUG_BASKET=1 && npx playwright test …`.',
            te: 'macOS, Linux lo variable ni mundu pettu: `DEBUG_BASKET=1 npx playwright test pause.spec.ts --project=chromium --headed`. cmd lo `set DEBUG_BASKET=1 && npx playwright test …` vaadu.',
          },
        },
        {
          symptom: {
            en: 'The variable is set but no Inspector opens, and the test passes',
            te: 'Variable set undi kani Inspector open avvadam ledu, test pass avthundi',
          },
          fix: {
            en: 'The run was headless, and a headless run skips `page.pause()`. Add `--headed` to the command.',
            te: 'Run headless ga jarigindi, headless `page.pause()` ni skip chesthundi. Command ki `--headed` add chey.',
          },
        },
      ],
    },
  ],
});
