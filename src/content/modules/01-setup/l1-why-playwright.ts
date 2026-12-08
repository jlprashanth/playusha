import { defineLesson } from '../../curriculum';

export default defineLesson({
  id: 'm01-l01-why-playwright',
  title: {
    en: 'Why Playwright feels different',
    te: 'Playwright enduku different ga anipisthundi',
  },
  minutes: 8,
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'In Selenium you download a browser driver, match it to your browser version, and set up TestNG — all before writing a single test. Playwright does all of that with one command. Your tests will be in TypeScript, which looks a lot like Java, so you will recognise more than you expect.',
        te: 'Selenium lo first browser driver download cheyyali, browser version ki match cheyyali, TestNG setup cheyyali — test raayakamundhe inni panulu. Playwright lo ivanni okka command tho aipotayi. Tests TypeScript lo rastham — kaani tension padaku, Java ki chaala daggaraga untundi, chaala vishayalu neeku already telisinatte anipisthayi.',
      },
      selenium: {
        java: {
          lang: 'java',
          code: `WebDriverManager.chromedriver().setup();
WebDriver driver = new ChromeDriver();
driver.get("https://playwright.dev");
Assert.assertTrue(driver.getTitle().contains("Playwright"));
driver.quit();`,
        },
        playwright: {
          lang: 'ts',
          code: `test('has title', async ({ page }) => {
  await page.goto('https://playwright.dev');
  await expect(page).toHaveTitle(/Playwright/);
});`,
        },
        note: {
          en: 'Notice what is missing in the Playwright version: no driver setup and no `quit()`. Playwright opens a fresh browser for each test and closes it afterwards.',
          te: 'Playwright version lo emi ledo chudu: driver setup ledu, `quit()` ledu. Prathi test ki Playwright fresh browser open chesi, ayyaka close chesesthundi.',
        },
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'You have never run Playwright. Read this test anyway: what do you think it does, step by step?',
        te: 'Nuvvu inka Playwright run cheyyaledu. Ayina ee test chadhuvu: idi step by step emi chesthundi anukuntunnav?',
      },
      code: {
        lang: 'ts',
        code: `test('docs link works', async ({ page }) => {
  await page.goto('https://playwright.dev');
  await page.getByRole('link', { name: 'Docs' }).click();
  await expect(page).toHaveURL(/intro/);
});`,
      },
      nudge: {
        en: 'Read each line out loud as if it were English. "go to…", "get by role link named Docs… click", "expect page to have URL…".',
        te: 'Prathi line ni English sentence laaga gattiga chadhuvu. "go to…", "get by role link named Docs… click", "expect page to have URL…".',
      },
      reveal: {
        en: 'It opens playwright.dev, clicks the link whose visible text is **Docs**, then checks that the URL now contains `intro`. It reads almost like English: go to, click the Docs link, expect the URL.\n\nAlso notice what you did not have to write: no driver, no wait, no quit. Playwright waits for the link to be ready before clicking it, and closes the browser when the test ends.',
        te: 'Idi playwright.dev open chesi, **Docs** ane text unna link ni click chesi, URL lo `intro` undo ledo check chesthundi. Daadhapu English laage chadavochu: go to, Docs link click, URL expect.\n\nInkoti gamaninchu — nuvvu raayanavasaram lenivi: driver ledu, wait ledu, quit ledu. Link ready ayye varaku Playwright eh wait chesi click chesthundi, test ayyaka browser close chesthundi.',
      },
    },

    /* 3. Do: a decision, not recall: sort her own Selenium lines */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Sort familiar Selenium lines into "Playwright does this for me" versus "I still write this". Requires applying the idea to her own Java code.',
      prompt: {
        en: 'You are moving this Selenium test to Playwright. Which line is something you will **still have to write yourself**?',
        te: 'Ee Selenium test ni Playwright ki maarusthunnav. Indulo e line ni **nuvve inka raayali**?',
      },
      context: {
        lang: 'java',
        filename: 'DocsTest.java',
        code: `WebDriverManager.chromedriver().setup();          // A
Thread.sleep(3000);                                // B
driver.findElement(By.linkText("Docs")).click();   // C
driver.quit();                                     // D`,
      },
      options: [
        {
          label: { en: 'A: setting up the driver', te: 'A: driver setup' },
          correct: false,
          feedback: {
            en: 'Almost — look at this part again: Playwright brings its own browsers, so there is no driver to download or match.',
            te: 'Daggaraki vachav — ee part inkosari chudu: Playwright tana browsers tane techukuntundi, so download cheyyadaniki, match cheyyadaniki driver eh undadu.',
          },
        },
        {
          label: { en: 'B: the sleep', te: 'B: sleep' },
          correct: false,
          feedback: {
            en: 'Almost — look at this part again: Playwright waits for an element to be ready before it clicks or types, so a fixed sleep is not needed. Module 4 shows exactly how.',
            te: 'Daggaraki vachav — ee part inkosari chudu: element ready ayye varaku Playwright eh wait chesi appudu click chesthundi, so fixed sleep avasaram ledu. Module 4 lo idi clear ga chuddam.',
          },
        },
        {
          label: { en: 'C: clicking the Docs link', te: 'C: Docs link click cheyyadam' },
          correct: true,
          feedback: {
            en: 'Yes. Clicking Docs is an actual test step, and deciding the steps is your job. In Playwright it becomes `await page.getByRole(\'link\', { name: \'Docs\' }).click();`.',
            te: 'Avunu. Docs click cheyyadam asalu test step — steps decide cheyyadam nee pani. Playwright lo adi `await page.getByRole(\'link\', { name: \'Docs\' }).click();` avthundi.',
          },
        },
        {
          label: { en: 'D: quitting the browser', te: 'D: browser quit cheyyadam' },
          correct: false,
          feedback: {
            en: 'Almost — look at this part again: Playwright closes the browser after every test for you, even if the test stops halfway.',
            te: 'Daggaraki vachav — ee part inkosari chudu: prathi test ayyaka Playwright eh browser close chesthundi, test madhyalo aagipoyina sare.',
          },
        },
      ],
      hints: [
        {
          en: 'Split the lines into two groups: lines about **the test** (what a user does) and lines about **managing the browser**.',
          te: 'Lines ni rendu groups ga vidadheeyi: **test** gurinchi unnavi (user emi chesthado), **browser manage** cheyyadam gurinchi unnavi.',
        },
        {
          en: 'Playwright handles setting up, waiting for, and closing the browser. Three of these lines are that kind of plumbing. Which one is left?',
          te: 'Browser setup, wait, close — ivanni Playwright chusukuntundi. Ee lines lo moodu aa type plumbing eh. Migilindi edi?',
        },
        {
          text: { en: 'C: clicking the Docs link.', te: 'C: Docs link click cheyyadam.' },
          why: {
            en: 'It is the only line that describes what the user does. A, B and D are browser management, which Playwright does for you.',
            te: 'User emi chesthado cheppe line adi okkate. A, B, D anni browser management — avi Playwright chusukuntundi.',
          },
        },
      ],
      success: {
        en: 'That split, between your steps and Playwright\'s plumbing, is the main mindset change from Selenium.',
        te: 'Nee steps vs Playwright plumbing — ee split eh Selenium nundi vachina vallaki asalu mindset change.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: why does Playwright not need a driver download the way Selenium does?',
        te: 'Nee maatallo cheppu: Selenium laaga Playwright ki driver download enduku avasaram ledu?',
      },
      starter: {
        en: 'In Selenium, the driver is… but Playwright…',
        te: 'Selenium lo driver ante… kaani Playwright lo…',
      },
      modelAnswer: {
        en: 'Selenium talks to the browser through a separate driver program, and that driver has to match your browser version. Playwright downloads its own builds of Chromium, Firefox and WebKit that belong to the Playwright version, and talks to them directly. So there is nothing extra to download or match: installing Playwright gives you browsers that already fit.',
        te: 'Selenium browser tho separate driver program dwara maatladuthundi, aa driver version browser version ki match avvali. Playwright mathram tana version ki saripoye Chromium, Firefox, WebKit builds ni tane download chesi, vaatitho direct ga maatladuthundi. So extra ga download cheyyadaniki, match cheyyadaniki emi ledu — Playwright install chesthe saripoye browsers already vachesthayi.',
      },
      keyIdeas: [
        {
          en: 'Selenium needs a separate driver that must match the browser',
          te: 'Selenium ki browser ki match ayye separate driver kaavali',
        },
        { en: 'Playwright brings its own browsers', te: 'Playwright tana browsers tane techukuntundi' },
        {
          en: 'They always match because they come together',
          te: 'Rendu kalisi vasthayi kabatti eppudu match avthayi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Before installing anything, check that your laptop is ready. This takes two minutes.',
        te: 'Edaina install cheyyakamundhe, nee laptop ready ga undo ledo check cheddam. Rendu nimishaalu chaalu.',
      },
      steps: [
        {
          text: {
            en: 'Open VS Code. Open a terminal from the menu: **Terminal → New Terminal**.',
            te: 'VS Code open cheyyi. Menu lo **Terminal → New Terminal** tho terminal open cheyyi.',
          },
        },
        {
          text: { en: 'Check that Node is installed:', te: 'Node install ayyindo ledo check cheyyi:' },
          command: 'node -v',
        },
        {
          text: { en: 'Check that npm is installed (it comes with Node):', te: 'npm undo ledo check cheyyi (adi Node tho paate vasthundi):' },
          command: 'npm -v',
        },
      ],
      expect: {
        en: 'Two version numbers, for example `v22.11.0` and `10.9.0`. Any Node version from 20 upwards is fine.',
        te: 'Rendu version numbers, udaharanaki `v22.11.0`, `10.9.0`. Node version 20 or paina unte chaalu.',
      },
      ifStuck: [
        {
          symptom: {
            en: '"node is not recognized as a command"',
            te: '"node is not recognized as a command" ani vasthe',
          },
          fix: {
            en: 'VS Code may have been open before Node was installed. Close VS Code completely, open it again and retry. If it still appears, install the LTS version from nodejs.org.',
            te: 'Node install cheyyakamundhe VS Code open ayyi undochu. VS Code ni poorthiga close chesi, malli open chesi try cheyyi. Inka vasthe, nodejs.org nundi LTS version install cheyyi.',
          },
        },
        {
          symptom: { en: 'The Node version starts with v16 or v18', te: 'Node version v16 or v18 tho start avthe' },
          fix: {
            en: 'Install the current LTS version from nodejs.org, then open a new terminal and check again.',
            te: 'nodejs.org nundi current LTS version install chesi, kotha terminal open chesi malli check cheyyi.',
          },
        },
      ],
    },
  ],
});
