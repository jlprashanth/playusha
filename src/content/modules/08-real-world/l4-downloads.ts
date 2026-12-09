import { defineLesson } from '../../curriculum';
import { downloadsSpec } from './specs';
import { rowsMissing } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A download is caught the same way as a popup: listen with `waitForEvent(\'download\')`, click, then `await`. What you get is a `Download`, which is a file and not a page. `suggestedFilename()` is only the name the site proposed, and `path()` is where Playwright saved the file. A name says nothing about what is inside, so a test that checks only the name passes for an empty file.',
        te: 'Download ni popup laage pattukuntav: `waitForEvent(\'download\')` tho vinu, click chey, tarvatha `await` chey. Ninnu vachedi `Download`, adi file, page kaadu. `suggestedFilename()` site sujestion ichina peru matrame, `path()` Playwright file ni save chesina chota. Peru lopala emundo cheppadu, so peru matrame check chese test khali file ki kuda pass avthundi.',
      },
      code: {
        lang: 'ts',
        code: `const downloadPromise = page.waitForEvent('download');
await page.getByRole('button', { name: 'Export CSV' }).click();
const download = await downloadPromise;

expect(download.suggestedFilename()).toBe('orders.csv');
await download.saveAs('downloads/orders.csv');   // keep a copy you can open`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `ChromeOptions options = new ChromeOptions();
options.setExperimentalOption("prefs", Map.of("download.default_directory", "C:\\\\downloads"));
// ... after the click, poll the folder until orders.csv appears, then read it`,
        },
        playwright: {
          lang: 'ts',
          code: `const downloadPromise = page.waitForEvent('download');
await page.getByRole('button', { name: 'Export CSV' }).click();
const download = await downloadPromise;`,
        },
        note: {
          en: 'WebDriver has no download event, so Selenium sets a download folder in the browser profile and polls that folder for the file. Playwright reports the download as an event and hands you the file.',
          te: 'WebDriver ki download event ledu, so Selenium browser profile lo download folder pettukuni, aa folder lo file kosam poll chesthundi. Playwright download ni event ga report chesi file ni meeku istundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'The **Export CSV** button downloads `orders.csv`. The export has a bug today: the file holds the header line and no orders at all. This test checks the name of the download. Does it pass? What does that tell you about the export?',
        te: '**Export CSV** button `orders.csv` ni download chesthundi. Export lo ippudu bug undi: file lo header line matrame undi, orders asalu levu. Ee test download peru ni check chesthundi. Pass avthunda? Idi export gurinchi emi cheptundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/report.spec.ts',
        code: `// exportPage: the file this button makes holds only the line "name,total".

test('the export downloads orders.csv', async ({ page }) => {
  await page.setContent(exportPage);
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('orders.csv');
});`,
      },
      nudge: {
        en: 'What does the test look at, and what does it never open?',
        te: 'Test emi chusthundi, emi asalu open cheyyadu?',
      },
      reveal: {
        en: '**It passes.** The name was `orders.csv`, and the name is the only thing the test looked at. The file has no orders in it, and the test does not know.\n\nA name check passes for a full file, an empty file and a file with different data. The bug is in the contents, so to catch it the test has to open the file.',
        te: '**Pass avthundi.** Peru `orders.csv`, mariyu test chuse okka vishayam peru. File lo orders levu, test ki teliyadu.\n\nPeru check cheste full file ki, khali file ki, veru data unna file ki anni pass avthayi. Bug contents lo undi, so daanini pattukovalante test file ni open cheyyali.',
      },
    },

    /* 3. Do: read the file, and ask for the row the bug drops */
    {
      kind: 'do',
      task: 'write',
      decision:
        'Show gives her the name and says `path()` is where the file is saved, but not how to turn a path into text or what to assert. She has to notice that `path()` returns a promise, so it needs an `await` before a file can be read, then read it, and choose something to check that the broken file actually lacks. A check on the header or on Priya\'s row would pass today.',
      prompt: {
        en: 'This test passes today, and the export it tests is broken: the table lists **Priya,4200** and **Ravi,3100**, but the file is missing Ravi. **Write the lines** that go after the name check, so that the test stops until the export is fixed.',
        te: 'Ee test ippudu pass avthundi, kani daani export virigi undi: table lo **Priya,4200**, **Ravi,3100** unnayi, kani file lo Ravi ledu. Export fix ayye varaku test aagipoyela, peru check tarvatha vachhe **lines raayi**.',
      },
      context: {
        lang: 'ts',
        filename: 'tests/export.spec.ts',
        code: `import { readFileSync } from 'node:fs';
import { test, expect } from '@playwright/test';

test('the export has every order', async ({ page }) => {
  await page.setContent(ordersPage);   // a table with Priya,4200 and Ravi,3100, and the Export CSV button
  const downloadPromise = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Export CSV' }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toBe('orders.csv');
  // your lines go here
});`,
      },
      answerLang: 'ts',
      placeholder: 'const text = …',
      check: {
        accept: [
          /^(?=[\s\S]*(?:readFileSync|readFile)\()(?=[\s\S]*(?:await download\.path\(\)|\.saveAs\())(?=[\s\S]*expect\([\s\S]*\)\.(?:toContain|toBe|toEqual|toMatch|toStrictEqual)\([^\n]*Ravi)[\s\S]+$/,
        ],
        almost: [
          {
            when: /(?:readFileSync|readFile)\(download\.path\(\)/,
            say: {
              en: 'Almost — look at what `download.path()` returns. It is asynchronous, so on its own it is a promise, and `readFileSync` needs the actual path.',
              te: 'Daggaraki vachav — `download.path()` emi return chesthundo chudu. Adi asynchronous, so daani ontariga adi promise, `readFileSync` ki nijamaina path kavali.',
            },
          },
          {
            when: /(?:readFileSync|readFile)\(download\.suggestedFilename\(\)/,
            say: {
              en: 'Almost — look at what `suggestedFilename()` is. It is the name the site proposed, and it says nothing about where Playwright saved the file. `path()` does.',
              te: 'Daggaraki vachav — `suggestedFilename()` ante emito chudu. Adi site sujestion ichina peru, Playwright file ni ekkada save chesindo cheppadu. `path()` cheptundi.',
            },
          },
          {
            when: /createReadStream/,
            say: {
              en: 'Almost — `createReadStream()` hands you a stream, which has to be gathered into text before it can be checked. `path()` gives you the saved file to read in one go.',
              te: 'Daggaraki vachav — `createReadStream()` stream istundi, check cheyyadaniki mundu daanini text ga cherchali. `path()` save chesina file ni okesari chadavadaniki istundi.',
            },
          },
          {
            when: /^(?![\s\S]*Ravi)(?=[\s\S]*(?:readFileSync|readFile)\()/,
            say: {
              en: 'Almost — look at what the check asks for. This file has the header and Priya\'s row, so that check passes today. Ask for something the broken file does not have.',
              te: 'Daggaraki vachav — check emi adugutundo chudu. Ee file lo header, Priya row unnayi, so aa check ippude pass avthundi. Virigina file lo lenidi adugu.',
            },
          },
          {
            when: /^(?![\s\S]*(?:readFileSync|readFile)\()/,
            say: {
              en: 'Almost — that still looks at the download\'s name or status, and the bug is in the file. The test has to read the file into text first.',
              te: 'Daggaraki vachav — adi inkaa download peru leka status chusthundi, bug file lo undi. Test mundu file ni text ga chadavali.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: get the saved file with `await download.path()`, read it as text, and check that it contains the row `Ravi,3100`.',
          te: 'Daggaraki vachav — ee part inkosari chudu: `await download.path()` tho save ayina file techuko, daanini text ga chadivi, `Ravi,3100` row undo ledo check chey.',
        },
      },
      hints: [
        {
          en: 'The name check passes, so the name is not what the bug changes. What is the only place where Ravi\'s row would be, or would be missing?',
          te: 'Peru check pass avthundi, so bug marchedi peru kaadu. Ravi row undadaniki leka lekapovadaniki ekkada okka chota matrame undi?',
        },
        {
          en: '`path()` gives where the file was saved, and it is asynchronous. Read the file at that path as text, then ask for a row that the broken file does not have.',
          te: '`path()` file save ayina chota istundi, adi asynchronous. Aa path lo file ni text ga chadivi, virigina file lo lenidi adugu.',
        },
        {
          code: `const text = readFileSync(await download.path(), 'utf8');
expect(text).toContain('Ravi,3100');`,
          why: {
            en: '`await download.path()` waits for the download to finish and gives the saved file\'s path, `readFileSync` turns it into text, and `toContain` asks for the row the broken export drops. When the export is fixed, the same lines pass.',
            te: '`await download.path()` download finish ayye varaku wait chesi save ayina file path istundi, `readFileSync` daanini text ga marchuthundi, `toContain` virigina export vadilesina row ni adugutundi. Export fix ayyaka, ade lines pass avthayi.',
          },
        },
      ],
      success: {
        en: '`path()` returns a promise, so it takes `await` before a file can be read, and the check names a row that only a full export has. A check on the header or on Priya\'s row would have stayed green with the bug in place.',
        te: '`path()` promise return chesthundi, so file chadavadaniki mundu `await` kavali, check full export lo matrame unna row peru petti adugutundi. Header meeda leka Priya row meeda check bug unnappudu kuda green ga undedi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: how do you catch a download, and why is checking `suggestedFilename()` not enough? What do you check instead, and where does the file come from?',
        te: 'Nee maatallo cheppu: download ni ela pattukuntav, `suggestedFilename()` check cheyyadam enduku saripodu? Daaniki bhadulu emi check chestav, file ekkadi nunchi vasthundi?',
      },
      starter: {
        en: 'A download is caught like a popup… the name only tells me… instead I…',
        te: 'Download ni popup laage pattukuntanu… peru naaku… daaniki bhadulu nenu…',
      },
      modelAnswer: {
        en: 'It is the same order as a popup: I start `page.waitForEvent(\'download\')` and keep the promise, click, then `await` it to get a `Download`. `suggestedFilename()` is the name the site proposed, and it passes for a full file, an empty file or a file with different data, so on its own it proves almost nothing. The file itself is where the bug would be. `await download.path()` gives where Playwright saved it, and `saveAs()` copies it somewhere I choose. I read that file as text and check for something a broken export would lack, such as a row, or compare all the lines. `path()` is asynchronous, so it needs `await` before the file can be read.',
        te: 'Idi popup laage ade order: `page.waitForEvent(\'download\')` start chesi promise ni pattukuntanu, click chesi, tarvatha `await` chesi `Download` teesukuntanu. `suggestedFilename()` site sujestion ichina peru, adi full file ki, khali file ki, veru data unna file ki kuda pass avthundi, so daani ontariga adi daadapu emi nirupinchadu. Bug unde chota file lone. `await download.path()` Playwright save chesina chota istundi, `saveAs()` nenu enchukunna chota copy chesthundi. Aa file ni text ga chadivi, virigina export lo lenidi, oka row laanti daanini check chesthanu, leka anni lines compare chesthanu. `path()` asynchronous, so file chadavadaniki mundu `await` kavali.',
      },
      keyIdeas: [
        {
          en: 'A download is caught with listen, act, await, and what comes back is a `Download`, not a page',
          te: 'Download ni listen, act, await tho pattukuntav, vachedi `Download`, page kaadu',
        },
        {
          en: '`suggestedFilename()` is only a name: the contents are what the test has to open and check',
          te: '`suggestedFilename()` peru matrame: test open chesi check cheyyalsindi contents',
        },
        {
          en: '`path()` is asynchronous and gives the saved file, and `saveAs()` copies it somewhere you can open',
          te: '`path()` asynchronous, save ayina file istundi, `saveAs()` nuvvu open chese chotaki copy chesthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'An export with one order missing. A name check passes, a check on the rows stops, and then you fix the page and keep a copy of the file to open.',
        te: 'Oka order lekunda vachhe export. Peru check pass avthundi, rows check aagipothundi, tarvatha page fix chesi file copy ni open cheyyadaniki pettukuntav.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `downloads.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `downloads.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/downloads.spec.ts', code: downloadsSpec },
          command: 'npx playwright test downloads.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The first test passes: the name is `orders.csv`. The second reads the file and compares its lines, and the export has Priya and no Ravi. It looks like this.',
            te: 'Modati test pass avthundi: peru `orders.csv`. Rendodi file chadivi daani lines compare chesthundi, export lo Priya undi, Ravi ledu. Idi laage untundi.',
          },
          code: { lang: 'text', code: rowsMissing },
        },
        {
          text: {
            en: 'The test found it. In the second test, change `exportPage([\'Priya,4200\'])` to `exportPage([\'Priya,4200\', \'Ravi,3100\'])`, which is the export with the row put back, and run again.',
            te: 'Test daanini kanukkundi. Rendo test lo `exportPage([\'Priya,4200\'])` ni `exportPage([\'Priya,4200\', \'Ravi,3100\'])` ga marchu, adi row malli pettina export, malli run cheyyi.',
          },
          command: 'npx playwright test downloads.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Keep a copy. In the second test, add this line straight after `const download = await downloadPromise;`, and run it. A `downloads` folder appears in your project, with `orders.csv` inside. Open it in the file list.',
            te: 'Oka copy pettuko. Rendo test lo `const download = await downloadPromise;` taruvaati line ga ee line add chesi, run cheyyi. Nee project lo `downloads` folder vasthundi, daanilo `orders.csv` untundi. File list lo daanini open cheyyi.',
          },
          code: { lang: 'ts', code: `await download.saveAs('downloads/orders.csv');` },
          command: 'npx playwright test downloads.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'First run: `1 failed`, `1 passed`. The failure shows `- Expected  - 1` and `+ Received  + 0`, with `"Ravi,3100"` marked as the missing line. After the row is put back: `2 passed`. The copy in `downloads/orders.csv` has three lines: `name,total`, `Priya,4200` and `Ravi,3100`.',
        te: 'First run: `1 failed`, `1 passed`. Aagipoyindi `- Expected  - 1`, `+ Received  + 0` chupisthundi, `"Ravi,3100"` lekapoyina line ga mark avthundi. Row malli pettaka: `2 passed`. `downloads/orders.csv` lo copy ki moodu lines untayi: `name,total`, `Priya,4200`, `Ravi,3100`.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The test says `readFileSync is not defined`',
            te: 'Test `readFileSync is not defined` antundi',
          },
          fix: {
            en: 'The first line of the file, `import { readFileSync } from \'node:fs\';`, was lost when you pasted. Put it back at the very top.',
            te: 'File first line `import { readFileSync } from \'node:fs\';` paste chesinappudu poyindi. Daanini malli sari paina pettu.',
          },
        },
      ],
    },
  ],
});
