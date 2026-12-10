import { defineLesson } from '../../curriculum';
import { installationHeading, titleSelenium } from './real-output';

export default defineLesson({
  loop: [
    /* 1. Show */
    {
      kind: 'show',
      body: {
        en: 'A Playwright error has three parts, from top to bottom. The **error line** says what failed, then what was expected and what was actually received. The **call log** lists what Playwright really did, step by step: it is the part most people skip, and it usually holds the answer. The **code frame** shows your file, with `>` on the line that stopped and a caret `^` under the exact call.',
        te: 'Playwright error lo moodu parts untayi, paina nundi kindaki. **Error line** emi fail ayyindo cheptundi, tarvatha emi expect chesindo, asalu emi vachindo cheptundi. **Call log** Playwright nijamga emi chesindo step by step chupisthundi — chaala mandi skip chese part ide, kaani answer ekkuva sarlu ikkade untundi. **Code frame** nee file ni chupisthundi: aagipoyina line daggara `>`, exact call kinda caret `^`.',
      },
      code: {
        lang: 'text',
        filename: 'terminal: the /Selenium/ break from Module 1',
        code: titleSelenium,
      },
    },

    /* 2. Predict */
    {
      kind: 'predict',
      question: {
        en: 'This time a teammate wrote the title in quotes, `\'TodoMVC\'`, and the test goes red. The real title is `React • TodoMVC`. Before you see the error, predict its three parts: what will it say was expected and received, which line gets the `>`, and what will the call log show?',
        te: 'Ee sari mana teammate title ni quotes lo raasaru, `\'TodoMVC\'`, test red ayyindi. Asalu title `React • TodoMVC`. Error chudakamundhe daani moodu parts predict cheyyi: emi expect chesindi, emi vachindi ani cheptundi, `>` e line daggara untundi, call log emi chupisthundi?',
      },
      code: {
        lang: 'ts',
        filename: 'tests/first.spec.ts',
        code: `import { test, expect } from '@playwright/test';

test('todo app has the right title', async ({ page }) => {
  await page.goto('https://demo.playwright.dev/todomvc');
  await expect(page).toHaveTitle('TodoMVC');
});`,
      },
      nudge: {
        en: 'Remember from Module 1: text in quotes has to match the **whole** title.',
        te: 'Module 1 gurthu chesuko: quotes lo text **motham** title tho match avvali.',
      },
      reveal: {
        en: 'Expected `"TodoMVC"`, received `"React • TodoMVC"`: text in quotes must match the whole title, and the whole title is longer. The `>` sits on line 5, with the caret under `toHaveTitle`. The call log says `14 × locator resolved to <html …>`, then `- unexpected value "React • TodoMVC"`: Playwright read the title 14 times in 5 seconds and got the same answer every time.\n\nSo the error line told you what did not match, and the call log told you something more: the title was steady, never about to change. Lesson 4 comes back to that `14 ×`.',
        te: 'Expected `"TodoMVC"`, received `"React • TodoMVC"` — quotes lo text motham title tho match avvali, kaani motham title inka pedhadi. `>` line 5 daggara untundi, caret `toHaveTitle` kinda. Call log lo `14 × locator resolved to <html …>`, tarvatha `- unexpected value "React • TodoMVC"` vasthundi — ante Playwright 5 seconds lo title ni 14 sarlu chadivindi, prathi sari same answer vachindi.\n\nSo error line emi match avvaledo cheppindi, call log inkoti cheppindi: title steady ga undi, maaradaniki ready ga ledu. Aa `14 ×` gurinchi Lesson 4 lo malli matladukundam.',
      },
    },

    /* 3. Do: diagnose from the call log, not from the teammate's claim */
    {
      kind: 'do',
      task: 'choose',
      decision:
        'Read Received and the call log to work out WHICH element on WHICH page Playwright actually checked (the home page hero heading, 14 times), and conclude that the test never navigated, instead of accepting the teammate\'s claim. Show only named the three parts on a different error.',
      prompt: {
        en: 'A teammate\'s test is red, and they say: "The Installation heading is broken on the site." Read the **whole** error below. What actually happened?',
        te: 'Mana teammate test red ayyindi, vaallu antunnaru: "Site lo Installation heading break ayyindi." Kinda unna error ni **motham** chadhuvu. Asalu emi jarigindi?',
      },
      context: {
        lang: 'text',
        filename: 'terminal: installation.spec.ts',
        code: installationHeading,
      },
      options: [
        {
          label: {
            en: 'The Installation page has a typo in its heading, so the text is close but misspelled',
            te: 'Installation page heading lo typo undi, so text daggaraga undi kaani spelling teda',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at `Received` again. It is not any spelling of "Installation". It is a whole sentence about web automation. Which page has a heading like that?',
            te: 'Daggaraki vachav — `Received` inkosari chudu. Adi "Installation" ki e spelling kaadu. Web automation gurinchi oka motham sentence. Alanti heading e page lo untundi?',
          },
        },
        {
          label: {
            en: 'The page loaded too slowly, so Playwright gave up',
            te: 'Page chaala slow ga load ayyindi, so Playwright vadilesindi',
          },
          correct: false,
          feedback: {
            en: 'Almost — look at the call log. Playwright found a heading 14 times and read the same text every time. A slow page would show the value changing, or a `waiting for` line with nothing found.',
            te: 'Daggaraki vachav — call log chudu. Playwright 14 sarlu heading ni kanipettindi, prathi sari same text chadivindi. Page slow aithe value maaruthu kanipisthundi, leka emi dorakani `waiting for` line untundi.',
          },
        },
        {
          label: {
            en: 'The locator matched more than one heading, so Playwright could not tell which one to read',
            te: 'Locator okati kanna ekkuva headings ni match chesindi, so edi chadavalo Playwright ki teliyaledu',
          },
          correct: false,
          feedback: {
            en: 'Almost — the call log shows one element: `locator resolved to <h1 …>`. It found exactly one heading. The question is which one.',
            te: 'Daggaraki vachav — call log lo okate element undi: `locator resolved to <h1 …>`. Adi exactly okka heading ni kanipettindi. Question enti ante — adi e heading?',
          },
        },
        {
          label: {
            en: 'The test never left the home page, so it read the home page\'s big heading',
            te: 'Test home page nundi bayataki vellaledu, so home page lo pedda heading ni chadivindi',
          },
          correct: true,
          feedback: {
            en: 'Yes. The code frame shows `goto`, then straight to the check, with no click on Get started. The call log confirms it: the locator resolved to `<h1 class="hero__title …">`, the big heading on the home page, all 14 times. The site is fine; the test is missing a step.',
            te: 'Avunu. Code frame lo `goto`, tarvatha straight ga check — Get started click ledu. Call log kuda ade cheptundi: locator 14 sarlu `<h1 class="hero__title …">` ki resolve ayyindi, adi home page lo pedda heading. Site baagane undi; test lo oka step miss ayyindi.',
          },
        },
      ],
      hints: [
        {
          en: 'Do not start from what the teammate said. Start from `Received`: what text did Playwright actually find?',
          te: 'Teammate cheppina daani nundi start cheyyaku. `Received` nundi start cheyyi: Playwright asalu e text ni kanipettindi?',
        },
        {
          en: 'The call log says which element it read: `<h1 class="hero__title …">`. Now look at the code frame. Between `goto` and the check, is there any line that moves to another page?',
          te: 'Call log e element ni chadivindo cheptundi: `<h1 class="hero__title …">`. Ippudu code frame chudu. `goto` ki check ki madhya, vere page ki teeskelle line edaina undha?',
        },
        {
          text: {
            en: 'The test never left the home page, so it read the home page\'s big heading.',
            te: 'Test home page nundi bayataki vellaledu, so home page lo pedda heading ni chadivindi.',
          },
          why: {
            en: 'The received text is the home page\'s tagline, and the call log shows the hero heading 14 times. The test goes to the home page and checks right away, without clicking Get started. Nothing is broken on the site.',
            te: 'Vachina text home page tagline, call log 14 sarlu hero heading ne chupisthundi. Test home page ki velli, Get started click cheyyakunda ventane check chesthundi. Site lo emi break avvaledu.',
          },
        },
      ],
      success: {
        en: 'That is the habit this module is about: read what Playwright actually saw before deciding what is broken.',
        te: 'Ee module mottham ee habit gurinche: emi break ayyindo decide cheyyakamundhe, Playwright asalu emi chusindo chadhuvu.',
      },
    },

    /* 4. Say it back */
    {
      kind: 'sayItBack',
      prompt: {
        en: 'In your own words: the error line already says what failed. What does the call log add?',
        te: 'Nee maatallo cheppu: emi fail ayyindo error line already cheptundi. Call log extra ga emi isthundi?',
      },
      starter: {
        en: 'The error line tells me… but the call log…',
        te: 'Error line cheptundi… kaani call log…',
      },
      modelAnswer: {
        en: 'The error line gives the result: what was expected and what came back. The call log shows how Playwright got there: which element the locator really found, how many times it checked, and what it saw each time. That is often where the real cause is, for example that it was reading a heading on a different page, or that the value never changed while it retried.',
        te: 'Error line result isthundi: emi expect chesindi, emi vachindi. Call log Playwright akkadiki ela vachindo chupisthundi: locator nijamga e element ni kanipettindi, enni sarlu check chesindi, prathi sari emi chusindi. Asalu kaaranam ekkuva sarlu akkade untundi — udaharanaki adi vere page lo heading ni chaduvuthondi ani, leka retry chesinantha sepu value maaraledu ani.',
      },
      keyIdeas: [
        { en: 'The error line is the result; the call log is the story', te: 'Error line result; call log story' },
        { en: 'It shows which element the locator really found', te: 'Locator nijamga e element ni kanipettindo chupisthundi' },
        {
          en: 'It shows how many times Playwright checked, and what it saw',
          te: 'Playwright enni sarlu check chesindo, emi chusindo chupisthundi',
        },
      ],
    },

    /* 5. Real task */
    {
      kind: 'realTask',
      intro: {
        en: 'Your first deliberate break of this module. Make the error you just predicted, in your own project, and find its three parts yourself.',
        te: 'Ee module lo nee first kaavalani break. Ippude predict chesina error ni nee sontha project lo create chesi, daani moodu parts nuvve kanipettu.',
      },
      steps: [
        {
          text: {
            en: 'In VS Code, open `tests/first.spec.ts`. On the `toHaveTitle` line, change `/TodoMVC/` to `\'TodoMVC\'` (quotes instead of slashes) and save.',
            te: 'VS Code lo `tests/first.spec.ts` open cheyyi. `toHaveTitle` line lo `/TodoMVC/` ni `\'TodoMVC\'` ga maarchu (slashes badulu quotes), save cheyyi.',
          },
        },
        {
          text: {
            en: 'Run only this file, only in Chromium, so you get one error instead of three:',
            te: 'Ee file ni matrame, Chromium lo matrame run cheyyi — moodu errors badulu okkate vasthundi:',
          },
          command: 'npx playwright test first.spec.ts --project=chromium',
        },
        {
          text: {
            en: 'In the terminal, find the three parts: the error line with `Expected` and `Received`, the `Call log:`, and the code frame with `>` and `^`. Compare them with your prediction.',
            te: 'Terminal lo moodu parts kanipettu: `Expected`, `Received` unna error line, `Call log:`, `>` and `^` unna code frame. Nee prediction tho compare cheyyi.',
          },
        },
        {
          text: {
            en: 'Put the slashes back (`/TodoMVC/`), save, and run the same command again:',
            te: 'Slashes malli pettu (`/TodoMVC/`), save chesi, same command malli run cheyyi:',
          },
          command: 'npx playwright test first.spec.ts --project=chromium',
        },
      ],
      expect: {
        en: 'The first run ends with `1 failed`, and the error shows `Expected: "TodoMVC"`, `Received: "React • TodoMVC"` and `>` on line 5. Your `14 ×` may be 12 or 15; it depends on how fast your laptop is. There is also an `Error Context:` line pointing at a file, which you can ignore for now. The second run ends with `1 passed`.',
        te: 'First run `1 failed` tho end avthundi, error lo `Expected: "TodoMVC"`, `Received: "React • TodoMVC"`, line 5 daggara `>` kanipisthayi. Nee `14 ×` 12 avvochu, 15 avvochu — nee laptop speed meeda depend avthundi. Oka file ni chupinche `Error Context:` line kuda untundi, ippatiki daanni ignore cheyyi. Second run `1 passed` tho end avthundi.',
      },
      ifStuck: [
        {
          symptom: {
            en: 'A report opens in the browser and the terminal seems stuck',
            te: 'Browser lo report open ayyindi, terminal aagipoyinattu undi',
          },
          fix: {
            en: 'That is the HTML report, which opens by itself when a test goes red. Everything you need is already in the terminal above it. Press **Ctrl + C** in the terminal to get your prompt back.',
            te: 'Adi HTML report — test red aithe adi tane open avthundi. Neeku kaavalsindi anta already terminal lo paina undi. Prompt malli raavadaniki terminal lo **Ctrl + C** nokku.',
          },
        },
        {
          symptom: {
            en: 'The error starts with `page.goto:` and mentions `net::ERR_`',
            te: 'Error `page.goto:` tho start ayyi `net::ERR_` ani untundi',
          },
          fix: {
            en: 'The test could not reach the website. Check your internet connection and run it again.',
            te: 'Test website ni reach avvaledu. Internet connection check chesi malli run cheyyi.',
          },
        },
        {
          symptom: { en: '"No tests found"', te: '"No tests found" ani vasthe' },
          fix: {
            en: 'The terminal is in a different folder. Run `cd playwright-practice`, then try again.',
            te: 'Terminal vere folder lo undi. `cd playwright-practice` run chesi, malli try cheyyi.',
          },
        },
      ],
    },
  ],
});
