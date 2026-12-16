import { defineLesson } from '../../curriculum';
import { uploadTaskSpec } from './specs';
import { listenedTooLate, neverClicked, noInputYet } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: '`setInputFiles()` attaches files straight to an `<input type="file">`, with no dialog, even when the input is hidden. Some pages create the input only when you click the button, so there is nothing for it to find. Then catch the dialog instead: start `page.waitForEvent(\'filechooser\')`, click, `await` the promise, then call `setFiles()`. Start the listener before the click, as with popups in Module 4, because the event is gone once it has fired.',
        te: '`setInputFiles()` files ni `<input type="file">` ki nerugaa attach chesthundi, dialog lekunda, input daagi unna kuda. Konni pages button click chesinappudu maatrame input create chesthayi, so daaniki dorike daani ledu. Appudu dialog ni pattuko: `page.waitForEvent(\'filechooser\')` start chey, click chey, promise ni `await` chey, tarvatha `setFiles()` call chey. Click mundu listener start chey, Module 4 lo popups laage, endukante event fire ayyaka poyindi.',
      },
      code: {
        lang: 'ts',
        code: `// the input is in the page
await page.getByLabel('Resume').setInputFiles('tests/files/cv.pdf');

// the click creates the input: listen, act, await
const chooserPromise = page.waitForEvent('filechooser');
await page.getByRole('button', { name: 'Upload' }).click();
const chooser = await chooserPromise;
await chooser.setFiles('tests/files/cv.pdf');`,
      },
      selenium: {
        java: {
          lang: 'java',
          code: `driver.findElement(By.cssSelector("input[type=file]")).sendKeys("C:\\\\files\\\\cv.pdf");`,
        },
        playwright: {
          lang: 'ts',
          code: `await page.locator('input[type=file]').setInputFiles('tests/files/cv.pdf');`,
        },
        note: {
          en: 'Selenium uploads by sending the file path as keys to the input, so it also needs the input to exist. Playwright adds the chooser event for pages that create it on click.',
          te: 'Selenium file path ni input ki keys laaga pampi upload chesthundi, so daaniki kuda input undali. Click meeda create chese pages kosam Playwright chooser event ni add chesthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'A page has a visible **Resume** file input, and an **Upload photo** button whose click creates a file input and opens its dialog. Four tests upload a file in different ways. Which **pass** and which **stop**? For the ones that stop, how long do they wait, and what does the message say?',
        te: 'Page lo kanipinche **Resume** file input undi, mariyu click chesthe file input create chesi daani dialog teruchu **Upload photo** button undi. Nalugu tests veru daarulalo file upload chesthayi. Edi **pass** avthundi, edi **aagipothundi**? Aagipoyevaatiki entha sepu wait chesthayi, message emi antundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/upload.spec.ts',
        code: `// uploadPage: <label>Resume <input type="file">, and <button>Upload photo</button>
// whose click creates an <input type="file"> and calls input.click().
// file = { name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a real picture') }

test('A: setInputFiles on the input', async ({ page }) => {
  await page.setContent(uploadPage);
  await page.getByLabel('Resume').setInputFiles(file);
  await expect(page.getByRole('status')).toHaveText('Resume: me.png');
});

test('B: setInputFiles on the button', async ({ page }) => {
  await page.setContent(uploadPage);
  await page.getByRole('button', { name: 'Upload photo' }).setInputFiles(file);
  await expect(page.getByRole('status')).toHaveText('Photo: me.png');
});

test('C: listen, click, then await', async ({ page }) => {
  await page.setContent(uploadPage);
  const chooserPromise = page.waitForEvent('filechooser');
  await page.getByRole('button', { name: 'Upload photo' }).click();
  const chooser = await chooserPromise;
  await chooser.setFiles(file);
  await expect(page.getByRole('status')).toHaveText('Photo: me.png');
});

test('D: click, then listen', async ({ page }) => {
  await page.setContent(uploadPage);
  await page.getByRole('button', { name: 'Upload photo' }).click();
  const chooser = await page.waitForEvent('filechooser');
  await chooser.setFiles(file);
  await expect(page.getByRole('status')).toHaveText('Photo: me.png');
});`,
      },
      nudge: {
        en: 'For B, what is the element `setInputFiles()` was given? For D, when does the chooser event fire, and when does the listener start?',
        te: 'B ki, `setInputFiles()` ki ichina element emi? D ki, chooser event eppudu fire avthundi, listener eppudu start avthundi?',
      },
      reveal: {
        en: '**A and C pass. B and D stop.**\n\n**B** stops at once with `Error: locator.setInputFiles: Error: Node is not an HTMLInputElement`, and the log shows it resolved to `<button>Upload photo</button>`. A button is not a file input, and the real input does not exist yet.\n\n**D** waits the full 30 seconds and stops with `Error: page.waitForEvent: Test timeout of 30000ms exceeded.` and `waiting for event "filechooser"`. The click had already opened the chooser, and the event had fired before the listener started. It is the same mistake as the popup in Module 4, and it shows no sign that the event came and went.',
        te: '**A, C pass avthayi. B, D aagipothayi.**\n\n**B** ventane `Error: locator.setInputFiles: Error: Node is not an HTMLInputElement` tho aagipothundi, log adi `<button>Upload photo</button>` ki resolve ayyindani chupistundi. Button file input kaadu, nijamaina input inkaa ledu.\n\n**D** motham 30 seconds wait chesi `Error: page.waitForEvent: Test timeout of 30000ms exceeded.`, `waiting for event "filechooser"` tho aagipothundi. Click appatike chooser ni teruchindi, listener start kakamunde event fire ayyindi. Module 4 lo popup tho chesina mistake eh idi, event vachi poyindani e sanketam kanipinchadu.',
      },
    },

    /* 3. Do: the promise is awaited too early */
    {
      kind: 'do',
      task: 'fix',
      decision:
        'The output is the same 30-second timeout as a late listener, but the listener here is started first, so she cannot fix it by moving the listener up. She has to see that `await chooserPromise` stops the test before the click that would settle it, and move the click between the promise and its await. Show mentioned the order but not this variant, and the output marks the line that creates the promise, not the line that waits.',
      prompt: {
        en: 'The **Change photo** button creates a file input when it is clicked. This test starts listening first, which is right, and it still stops after 30 seconds. **Change the lines** so the photo is uploaded.',
        te: '**Change photo** button click chesinappudu file input create chesthundi. Ee test mundu vinadam start chesthundi, adi sari, kani inkaa 30 seconds tarvatha aagipothundi. Photo upload ayyela **lines marchu**.',
      },
      context: { lang: 'text', filename: 'terminal: avatar.spec.ts', code: neverClicked },
      buggy: {
        lang: 'ts',
        filename: 'tests/avatar.spec.ts',
        code: `const chooserPromise = page.waitForEvent('filechooser');
const chooser = await chooserPromise;
await page.getByRole('button', { name: 'Change photo' }).click();
await chooser.setFiles({ name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a real picture') });`,
      },
      check: {
        accept: [
          /^const (\w+) = page\.waitForEvent\('filechooser'\)\nawait page\.getByRole\('button', \{ name: 'Change photo' \}\)\.click\(\)\nconst (\w+) = await \1\nawait \2\.setFiles\([^\n]+\)$/,
          /^const \[(\w+)\] = await Promise\.all\(\[\s*page\.waitForEvent\('filechooser'\),\s*page\.getByRole\('button', \{ name: 'Change photo' \}\)\.click\(\),?\s*\]\)\nawait \1\.setFiles\([^\n]+\)$/,
        ],
        almost: [
          {
            when: /click\(\)\n(?:const \w+ = (?:await )?)?page\.waitForEvent/,
            say: {
              en: 'Almost — look at the order. The click opens the chooser, and a listener started after it comes too late to hear the event.',
              te: 'Daggaraki vachav — order chudu. Click chooser ni teruchuthundi, daani tarvatha start chesina listener event vinadaniki aalasyam.',
            },
          },
          {
            when: /= await (\w+)\nawait page\.getByRole\('button'/,
            say: {
              en: 'Almost — look at the line with `await` on the promise. It pauses the test until the dialog opens, and the click that opens it is the next line.',
              te: 'Daggaraki vachav — promise meeda `await` unna line chudu. Dialog teruchukune varaku test aagipothundi, daanini teruchu click taruvaati line.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: start listening, then click, then `await` the promise to get the chooser, and only then call `setFiles()` on it.',
          te: 'Daggaraki vachav — ee part inkosari chudu: vinadam start chey, tarvatha click chey, tarvatha chooser kosam promise ni `await` chey, appudu maatrame daani meeda `setFiles()` call chey.',
        },
      },
      hints: [
        {
          en: 'Read the lines in the order they run. Which line makes the dialog open, and where is the test waiting when that line is reached?',
          te: 'Lines ni run ayye order lo chaduvu. Ye line dialog ni teruchuthundi, aa line vachhe sariki test ekkada wait chesthundi?',
        },
        {
          en: '`await chooserPromise` does not return until the dialog has opened. The click that opens it sits below it, so the test waits for something it has not caused yet. Put the click between the promise and its `await`.',
          te: 'Dialog teruchukune varaku `await chooserPromise` return avvadu. Daanini teruchu click daani kinda undi, so test inkaa jarigincha ledi daani kosam wait chesthundi. Click ni promise ki, daani `await` ki madhya pettu.',
        },
        {
          code: `const chooserPromise = page.waitForEvent('filechooser');
await page.getByRole('button', { name: 'Change photo' }).click();
const chooser = await chooserPromise;
await chooser.setFiles({ name: 'me.png', mimeType: 'image/png', buffer: Buffer.from('not a real picture') });`,
          why: {
            en: 'Creating the promise starts the listener without pausing the test, the click then opens the chooser and the event is caught, and `await chooserPromise` finds it already there. The lines are listen, act, await.',
            te: 'Promise create chesthe test aapakunda listener start avthundi, click chooser ni teruchi event pattukuntundi, `await chooserPromise` adi appatike undadam chusthundi. Lines: listen, act, await.',
          },
        },
      ],
      success: {
        en: 'Creating the promise starts the listening, and the `await` is where the test waits for it. Between them goes the one action that makes the event happen. The same shape works for popups, downloads and responses.',
        te: 'Promise create chesthe vinadam start avthundi, `await` daggara test daani kosam wait chesthundi. Rendinti madhya event jarigeela chese oka action pedathav. Ade shape popups, downloads, responses ki kuda pani chesthundi.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: how do you upload a file when the input is in the page, and when it is not? And why does the order of listen, click and await matter?',
        te: 'Nee maatallo cheppu: input page lo unnappudu, lenappudu file ela upload chestav? Listen, click, await order enduku important?',
      },
      starter: {
        en: 'If the input is there, setInputFiles… if the click creates it…',
        te: 'Input unte, setInputFiles… click daanini create chesthe…',
      },
      modelAnswer: {
        en: 'If there is an `<input type="file">` in the page, even a hidden one, I call `setInputFiles()` on it and no dialog is involved. If the page creates the input when a button is clicked, there is nothing to point at, so I catch the chooser instead: start `page.waitForEvent(\'filechooser\')` and keep the promise, click the button, then `await` the promise and call `setFiles()` on the chooser. The order matters because the event fires at the click and is not kept. A listener started after the click never hears it, and a promise awaited before the click waits for something that the next line would cause. Both ends as `waiting for event "filechooser"` and the 30-second timeout.',
        te: 'Page lo `<input type="file">` unte, daagi unna kuda, daani meeda `setInputFiles()` call chesthanu, dialog avasaram ledu. Button click chesinappudu page input create chesthe, point cheyyadaniki emi undadu, so chooser ni pattukuntanu: `page.waitForEvent(\'filechooser\')` start chesi promise ni pattukuntanu, button click chesi, tarvatha promise ni `await` chesi chooser meeda `setFiles()` call chesthanu. Order important endukante event click daggare fire avthundi, daachukodu. Click tarvatha start chesina listener daanini vinadu, click mundu await chesina promise next line jarigincheyyedi kosam wait chesthundi. Rendu `waiting for event "filechooser"`, 30-second timeout tho mugustayi.',
      },
      keyIdeas: [
        {
          en: '`setInputFiles()` works on any `<input type="file">`, even a hidden one, with no dialog',
          te: '`setInputFiles()` ye `<input type="file">` meeda ayina, daagi unna daani meeda kuda, dialog lekunda pani chesthundi',
        },
        {
          en: 'When the click creates the input, use the `filechooser` event: listen, click, await',
          te: 'Click input ni create chesthe, `filechooser` event vaadu: listen, click, await',
        },
        {
          en: 'The event is not kept, so a late listener and an early `await` both end in a timeout',
          te: 'Event daachukodu, so aalasyam ga start chesina listener, mundu chesina `await` rendu timeout tho mugustayi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Upload to a hidden input directly, then to a button that has no input yet. The second one stops, and you fix it with the chooser, and then break it again on purpose.',
        te: 'Daagi unna input ki nerugaa upload chey, tarvatha inkaa input leni button ki. Rendodi aagipothundi, chooser tho fix chesi, tarvatha kavalane malli break cheyyi.',
      },
      steps: [
        {
          text: {
            en: 'In the `tests` folder, make `upload-task.spec.ts`, paste this in and save. Run it.',
            te: '`tests` folder lo `upload-task.spec.ts` create chesi, idi paste chesi save chey. Run cheyyi.',
          },
          code: { lang: 'ts', filename: 'tests/upload-task.spec.ts', code: uploadTaskSpec },
          command: 'npx playwright test upload-task.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'The first test passes, even though its input is hidden. The second stops after 5 seconds, because the input does not exist until the click. It looks like this.',
            te: 'Modati test pass avthundi, daani input daagi unna kuda. Rendodi 5 seconds tarvatha aagipothundi, endukante click varaku input undadu. Idi laage untundi.',
          },
          code: { lang: 'text', code: noInputYet },
        },
        {
          text: {
            en: 'In the second test, replace the last line with these five lines, which use the button\'s name, `Attach`, and then run it again.',
            te: 'Rendo test lo chivari line ni ee aidu lines tho replace chey, avi button peru `Attach` vaadathayi, tarvatha malli run cheyyi.',
          },
          code: {
            lang: 'ts',
            code: `const chooserPromise = page.waitForEvent('filechooser');
await page.getByRole('button', { name: 'Attach' }).click();
const chooser = await chooserPromise;
await chooser.setFiles(file);
await expect(page.getByRole('status')).toHaveText('Got cv.txt');`,
          },
          command: 'npx playwright test upload-task.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'Now move the `const chooserPromise = …` line to just below the click, and change the next line to `const chooser = await page.waitForEvent(\'filechooser\');`. Run it and wait 30 seconds. The test stops with `waiting for event "filechooser"`. It looks like this.',
            te: 'Ippudu `const chooserPromise = …` line ni click kinda ki teesuko, taruvaati line ni `const chooser = await page.waitForEvent(\'filechooser\');` ga marchu. Run chesi 30 seconds wait chey. Test `waiting for event "filechooser"` tho aagipothundi. Idi laage untundi.',
          },
          code: { lang: 'text', code: listenedTooLate },
        },
      ],
      expect: {
        en: 'First run: `1 failed`, `1 passed`. The second test says `TimeoutError: locator.setInputFiles: Timeout 5000ms exceeded` and `waiting for locator(\'input[type=file]\')`. After the chooser version: `2 passed`. With the late listener: the test runs 30 seconds and stops with `Test timeout of 30000ms exceeded.`',
        te: 'First run: `1 failed`, `1 passed`. Rendo test `TimeoutError: locator.setInputFiles: Timeout 5000ms exceeded`, `waiting for locator(\'input[type=file]\')` antundi. Chooser version tarvatha: `2 passed`. Aalasyam ga listener tho: test 30 seconds run ayyi `Test timeout of 30000ms exceeded.` tho aagipothundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The second test still stops at `waiting for locator(\'input[type=file]\')`',
            te: 'Rendo test inkaa `waiting for locator(\'input[type=file]\')` daggara aagipothundi',
          },
          fix: {
            en: 'The `setInputFiles` line has to be gone: the five lines replace it. The page has no file input until the click, so the listener, the click and the `await` are what reach the file.',
            te: '`setInputFiles` line undakudadu: aa aidu lines daanini replace chesthayi. Click varaku page lo file input undadu, so listener, click, `await` file ki cherchedi.',
          },
        },
      ],
    },
  ],
});
