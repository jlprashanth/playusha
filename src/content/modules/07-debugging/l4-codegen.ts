import { defineLesson } from '../../curriculum';
import { todoSpec } from './specs';
import { codegenJoin, codegenTodo } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'Codegen opens a browser and a recorder window, and writes code as you click and type. It prefers role and label locators, such as `getByRole(\'button\', { name: \'Join now\' })`. When an element has no role or text, it falls back to something weaker, so read what it chose. It writes the steps you did and nothing else: no checks unless you add them. Use it to find a locator you cannot work out. It is a discovery tool, not a test generator. Shipping its output as it is gives a weak test, and in an interview it is a weak answer.',
        te: 'Codegen browser, recorder window open chesi, nuvvu click chesi type chesthunte code rasthundi. Idi role, label locators ni ishtapaduthundi, `getByRole(\'button\', { name: \'Join now\' })` laaga. Element ki role leka text lekapothe, daani kante balahinamaina daaniki velthundi, so adi emi ennukundo chadavandi. Nuvvu chesina steps ni matrame rasthundi, checks emi undavu nuvvu add cheyyakapothe. Nuvvu pattukoleka potunna locator ni kanukkovadaniki vaadandi. Idi discovery tool, test generator kaadu. Daani output ni alaage ship cheyyadam balahinamaina test, interview lo kuda balahinamaina answer.',
      },
      code: {
        lang: 'bash',
        code: `npx playwright codegen https://demo.playwright.dev/todomvc`,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'You record yourself on this page: type a song title, press **+**, click **Favourite**, and click the small grey share icon. Which locator does Codegen write for each of the four? Where do you expect it to struggle?',
        te: 'Ee page meeda nuvvu record chesthav: song title type chey, **+** nokku, **Favourite** click chey, chinna grey share icon click chey. Aa nalugintiki Codegen ye locator rasthundi? Ekkada ibbandi padutundi ani anukuntunnav?',
      },
      code: {
        lang: 'text',
        filename: 'the playlist page (HTML)',
        code: `<h1>Playlist</h1>
<label>Song title <input></label>
<button aria-label="Add song">+</button>
<div class="fav">Favourite</div>
<span class="share-icon"></span>
<a href="#help">Help</a>`,
      },
      nudge: {
        en: 'Which of the four has a role and a name that a screen reader would say? Which has neither?',
        te: 'Aa nalugu lo screen reader cheppe role, name ye daaniki undi? Rendu ye daaniki levu?',
      },
      reveal: {
        en: '**Codegen wrote this:**\n\n`getByRole(\'textbox\', { name: \'Song title\' })` for the input, `getByRole(\'button\', { name: \'Add song\' })` for the **+** button, `getByText(\'Favourite\')` for the div, and `page.locator(\'span\')` for the icon.\n\nThe first two are good: role and name, from the label and the `aria-label`. The div has text but no role, so it fell back to the text.\n\nThe icon has neither, so Codegen wrote `locator(\'span\')`. It matches today only because this is the one `<span>` on the page. Add another and it stops working. That line is the one to fix by hand.\n\nNotice also that the title took two lines, a click and then a fill.',
        te: '**Codegen ila rasindi:**\n\nInput ki `getByRole(\'textbox\', { name: \'Song title\' })`, **+** button ki `getByRole(\'button\', { name: \'Add song\' })`, div ki `getByText(\'Favourite\')`, icon ki `page.locator(\'span\')`.\n\nModati rendu baagunnayi: role, name, label nundi, `aria-label` nundi. Div ki text undi kani role ledu, so text ki velindi.\n\nIcon ki rendu levu, so Codegen `locator(\'span\')` rasindi. Idi ippudu match avthundi, endukante page lo ide okka `<span>`. Inkokati add chesthe pani cheyyadu. Aa line ne mana chethitho marchali.\n\nTitle ki rendu lines vachayi, oka click, tarvatha oka fill, adi kuda gamaninchu.',
      },
    },

    /* 3. Do: rewrite a recording as a test worth keeping */
    {
      kind: 'do',
      task: 'write',
      decision:
        'The recording runs, so nothing forces a change. She has to read it the way a reviewer would and find three things Codegen does not do for her: it records a click and a fill for one field, it names the test "test", and it checks nothing. The check cannot be copied from anywhere, because it depends on what the page shows after the last step, which the prompt gives in words.',
      prompt: {
        en: 'Codegen recorded this on a join form. After **Join now**, the page shows `Welcome, Priya Rao` in its status line. **Write the test you would keep:** one that a teammate can read in the report, and that checks something.',
        te: 'Join form meeda Codegen ide record chesindi. **Join now** tarvatha page status line lo `Welcome, Priya Rao` chupistundi. **Nuvvu unchukune test rayi:** report lo teammate chadivi artham chesukunela, mariyu edaina check chese test.',
      },
      context: { lang: 'ts', filename: 'what Codegen wrote', code: codegenJoin },
      answerLang: 'ts',
      placeholder: "test('…', async ({ page }) => {\n  …\n});",
      check: {
        accept: [
          /^(?=[\s\S]*test\('(?!test')[^'\n]{4,}',)(?=[\s\S]*\.fill\('Priya Rao'\))(?=[\s\S]*priya@example\.com)(?=[\s\S]*\.(?:check|setChecked)\()(?=[\s\S]*Join now)(?=[\s\S]*(?:expect\([^\n]*\)\.(?:toHaveText|toContainText)\([^\n]*Welcome|expect\([^\n]*Welcome[^\n]*\)\.toBeVisible\(\)))(?![\s\S]*(?:Full name|Email)[^\n]*\.click\(\))[\s\S]+$/,
        ],
        almost: [
          {
            when: /(?:Full name|Email)[^\n]*\.click\(\)/,
            say: {
              en: 'Almost — look at the two lines for each text field. `fill` focuses the field by itself, so the `.click()` just before it adds nothing. Codegen wrote both because you did both.',
              te: 'Daggaraki vachav — prathi text field ki unna rendu lines chudu. `fill` field ni thane focus chesthundi, so daani mundu `.click()` emi add cheyyadu. Nuvvu rendu chesav kabatti Codegen rendu rasindi.',
            },
          },
          {
            when: /test\('test'/,
            say: {
              en: 'Almost — the test is still called `test`. When it stops, that name is what the report shows, so say what it proves.',
              te: 'Daggaraki vachav — test peru ippatiki `test` ne. Aagipoyinappudu report lo kanipinche peru adi, so adi emi nirupisthundo cheppu.',
            },
          },
          {
            when: /^(?![\s\S]*expect\()/,
            say: {
              en: 'Almost — the steps are there, but nothing checks the result, so this test cannot stop for a real problem. The page says something after **Join now**.',
              te: 'Daggaraki vachav — steps unnayi, kani result ni evaru check cheyyadam ledu, so ee test nijamaina problem ki aagadu. **Join now** tarvatha page edo chepthundi.',
            },
          },
          {
            when: /^(?![\s\S]*Welcome)[\s\S]*expect\(/,
            say: {
              en: 'Almost — there is a check, but it does not look at the welcome message. After **Join now** the status line holds `Welcome, Priya Rao`.',
              te: 'Daggaraki vachav — check undi, kani welcome message ni chudadam ledu. **Join now** tarvatha status line lo `Welcome, Priya Rao` untundi.',
            },
          },
        ],
        otherwise: {
          en: 'Almost — look at this part again: keep the fields, the checkbox and the **Join now** click, give the test a real name, and end with an `expect` on the welcome text.',
          te: 'Daggaraki vachav — ee part inkosari chudu: fields, checkbox, **Join now** click unchuko, test ki nijamaina peru ivvu, welcome text meeda `expect` tho mugimpu.',
        },
      },
      hints: [
        {
          en: 'Read the recording as a reviewer would. Which lines does `fill` make unnecessary? What is the test called? What does it check at the end?',
          te: 'Recording ni reviewer laaga chadivi. `fill` ye lines ni anavasaram chesthundi? Test peru enti? Chivarna edi check chesthundi?',
        },
        {
          en: 'Three changes. Delete each `.click()` that comes right before a `.fill()`, name the test after what it proves, and finish with an `expect` on the status line.',
          te: 'Moodu marpulu. `.fill()` mundu vachhe prathi `.click()` ni teesey, test ki adi nirupinche peru pettu, status line meeda `expect` tho mugimpu.',
        },
        {
          code: `test('a visitor can join the club', async ({ page }) => {
  await page.goto('http://localhost:4320/');
  await page.getByLabel('Full name').fill('Priya Rao');
  await page.getByLabel('Email').fill('priya@example.com');
  await page.getByLabel('I agree to the terms').check();
  await page.getByRole('button', { name: 'Join now' }).click();
  await expect(page.getByRole('status')).toHaveText('Welcome, Priya Rao');
});`,
          why: {
            en: 'The clicks before each fill are gone, the name says what the test proves, and the last line checks what the visitor sees. `getByLabel` and `getByRole(\'textbox\', …)` find the same field, so either form is fine.',
            te: 'Prathi fill mundu clicks poyayi, peru test emi nirupisthundo cheputhundi, chivari line visitor emi chustado check chesthundi. `getByLabel`, `getByRole(\'textbox\', …)` ade field ni kanukkuntayi, so edi ayina saripothundi.',
          },
        },
      ],
      success: {
        en: 'The recording ran, and it checked nothing. The kept version drops the clicks that `fill` makes unnecessary, says what it proves in its name, and ends on the one thing the visitor sees. That final line is yours: Codegen could not know it.',
        te: 'Recording run ayyindi, kani emi check cheyyaledu. Unchukune version `fill` anavasaram chesina clicks ni teesesthundi, peru lo emi nirupisthundo cheputhundi, visitor chuse okka vishayam tho mugusthundi. Aa chivari line neede: Codegen ki adi telidu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: what is Codegen good for, and why is its output not a finished test? What would you say if an interviewer asked whether you use it?',
        te: 'Nee maatallo cheppu: Codegen ethiki manchidi, daani output enduku finished test kaadu? Interviewer "meeru adi vaadataara?" ante emi chepthav?',
      },
      starter: {
        en: 'Codegen is good for… Its output is not a test because…',
        te: 'Codegen … ki manchidi. Daani output test kaadu endukante…',
      },
      modelAnswer: {
        en: 'Codegen is good for discovery. When I cannot work out a locator for a stubborn element, I record a click on it and see what Playwright would choose, and I use pick locator to try others. It is also a fast way to see the shape of a page. Its output is not a finished test: it records every click and every fill, so there are lines that do nothing, it names the test `test`, and it checks nothing, since a recording has no idea what the page should say. Sometimes it falls back to something weak, like `locator(\'span\')`. In an interview I would say I use it to find a locator, and then write the test myself, with a real name and assertions.',
        te: 'Codegen discovery ki manchidi. Oka stubborn element ki locator pattukoleka pothe, daanimeeda click record chesi Playwright edi ennukuntundo chusthanu, inkokkavi try cheyyadaniki pick locator vaadathanu. Page shape telusukodaniki kuda fast way. Daani output finished test kaadu: prathi click, prathi fill record chesthundi, so emi cheyyani lines untayi, test ki `test` ani peru pedutundi, emi check cheyyadu, endukante page emi cheppali ani recording ki teliyadu. Konni sarlu `locator(\'span\')` laanti balahinamaina daaniki velthundi. Interview lo nenu locator kanukkodaniki vaadathanu, tarvatha test ni nene rasthanu, nijamaina peru, assertions tho ani chepthanu.',
      },
      keyIdeas: [
        {
          en: 'Codegen is for finding a locator and seeing a page\'s shape, not for producing the test',
          te: 'Codegen locator kanukkodaniki, page shape chudadaniki, test produce cheyyadaniki kaadu',
        },
        {
          en: 'Its output has no checks, a name like `test`, and steps that do nothing, such as a click before a fill',
          te: 'Daani output lo checks undavu, `test` laanti peru, fill mundu click laanti emi cheyyani steps untayi',
        },
        {
          en: 'When an element has no role or text it falls back to weak locators, so read each one',
          te: 'Element ki role, text lekapothe balahinamaina locators ki velthundi, so prathidi chadavali',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Record a few actions on a real site, read what Codegen chose, then turn the recording into a test you would keep.',
        te: 'Nijamaina site meeda konni actions record chesi, Codegen edi ennukundo chadivi, tarvatha recording ni nuvvu unchukune test ga marchu.',
      },
      steps: [
        {
          text: {
            en: 'Start Codegen on the todo site Playwright uses in its own docs. Two windows open: a browser, and a recorder with the code.',
            te: 'Playwright tana docs lo vaade todo site meeda Codegen start cheyyi. Rendu windows open avthayi: browser, mariyu code unna recorder.',
          },
          command: 'npx playwright codegen https://demo.playwright.dev/todomvc',
        },
        {
          text: {
            en: 'In the browser, do these in order: type `buy milk` and press Enter. Type `book tickets` and press Enter. Tick the box beside `buy milk`. Click **Active** in the footer. Watch each line appear in the recorder.',
            te: 'Browser lo ivi order lo chey: `buy milk` type chesi Enter nokku. `book tickets` type chesi Enter nokku. `buy milk` pakkana box tick chey. Footer lo **Active** click chey. Prathi line recorder lo ela vasthundo chudu.',
          },
        },
        {
          text: {
            en: 'The recorder shows something like this. Yours may differ in small ways. Look at the second line of the todo: it has no click before the fill, because the field was already focused.',
            te: 'Recorder idi laage chupistundi. Nee daanilo chinna tedalu undochu. Todo rendo line chudu: fill mundu click ledu, endukante field already focus lo undi.',
          },
          code: { lang: 'ts', code: codegenTodo },
        },
        {
          text: {
            en: 'Now try the other tools. In the recorder toolbar, press **Pick locator** and hover over the **Active** link: it shows the locator for it. Then press one of the assertion buttons and click `book tickets` in the list. An `expect` line appears in the code.',
            te: 'Ippudu migata tools try chey. Recorder toolbar lo **Pick locator** nokki **Active** link meeda hover chey: daani locator chupistundi. Tarvatha assertion buttons lo okati nokki list lo `book tickets` meeda click chey. Code lo `expect` line vasthundi.',
          },
        },
        {
          text: {
            en: 'Stop recording. In the `tests` folder, make `todo.spec.ts` and paste your recording in. Then make three changes: give the test a real name, delete the `.click()` line before the first `.fill()`, and end with a check that only `book tickets` is left. When you are done, it should look like this.',
            te: 'Recording aapu. `tests` folder lo `todo.spec.ts` create chesi nee recording paste chey. Tarvatha moodu marpulu chey: test ki nijamaina peru ivvu, modati `.fill()` mundu `.click()` line teesey, `book tickets` okkate migilindani check tho mugimpu. Aipoyaka idi laage undali.',
          },
          code: { lang: 'ts', filename: 'tests/todo.spec.ts', code: todoSpec },
        },
        {
          text: {
            en: 'Run it.',
            te: 'Run cheyyi.',
          },
          command: 'npx playwright test todo.spec.ts --project=chromium --reporter=list',
        },
      ],
      expect: {
        en: 'Codegen shows a `getByRole(\'textbox\', { name: \'What needs to be done?\' })` locator for the input, and a `listitem` filtered by text for the checkbox. The finished test ends with `1 passed`.',
        te: 'Codegen input ki `getByRole(\'textbox\', { name: \'What needs to be done?\' })` locator, checkbox ki text tho filter chesina `listitem` chupistundi. Finished test `1 passed` tho mugusthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'The recorder opens but the browser window does not, or it says a browser is missing',
            te: 'Recorder open avthundi kani browser window avvadam ledu, leka browser missing antundi',
          },
          fix: {
            en: 'Run `npx playwright install chromium`, then start Codegen again.',
            te: '`npx playwright install chromium` run chesi, malli Codegen start cheyyi.',
          },
        },
        {
          symptom: {
            en: 'The site does not load, or the page looks different from the description',
            te: 'Site load avvadam ledu, leka page description laaga ledu',
          },
          fix: {
            en: 'Sites change, and Codegen only records what it sees. Record on any page you like, and make the same three changes to what it wrote.',
            te: 'Sites maaruthayi, Codegen thanaku kanipinchinade record chesthundi. Nee ishtam vachina page meeda record chesi, adi rasina daaniki ade moodu marpulu chey.',
          },
        },
      ],
    },
  ],
});
