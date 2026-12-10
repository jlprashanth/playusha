/**
 * The texts used in Module 12: the notes and the weak answers she works on
 * in the Do steps, and the notes file she builds in the real tasks. They live
 * here as plain strings so the lessons and the tests read the same text.
 *
 * Module 12 teaches no new Playwright. Everything here is practice at saying
 * what Modules 1 to 11 already taught. The people, the shop and the numbers
 * in these examples are made up, and each lesson says so.
 */

/* ---------- Lesson 1: telling the story of a project ---------- */

/** The facts she picks from. Some tell a story, and some are only true. */
export const projectNotes = `Notes about a suite I worked on (an example, not yours)
- An online shop: checkout and account pages
- 140 tests in 31 spec files
- Full run, before: 38 minutes. After: 11 minutes
- Flaky tests, before: 9. After: 1
- I made each test reuse one stored login, instead of logging in 140 times
- I replaced fixed sleeps with web-first assertions, because all 9 flaky tests used a sleep
- A team of 6, with 212 tickets on the board
- I work on a Dell laptop with 16 GB`;

/** The vague answer she rewrites. No number, no "I", no decision. */
export const weakProject = `I work on test automation for a shop website. We have a lot of tests, and they used to be slow and flaky. I did a lot of work on it with the team, and it got much better.`;

/* ---------- Lesson 2: why Playwright over Selenium ---------- */

/** All slogan, no mechanism, no cost. */
export const weakWhy = `Playwright is modern and faster than Selenium. Selenium is old and flaky. Everyone is moving to Playwright now, so it is the better choice.`;

/* ---------- Lesson 4: being honest about limits ---------- */

/** The team she is asked about. Two of Playwright's limits matter to it, and one does not. */
export const bankTeam = `The team: 40 testers at a bank.
- 900 Selenium tests in Java, and they run on a Selenium Grid
- 12 old admin pages that only open in Edge's IE mode
- 1 iOS app and 1 Android app, tested with Appium
- Everything else is a normal web app, in current Chrome and Edge

Interviewer: "Would you move this team to Playwright?"`;

/** An answer with no limits and no judgement. */
export const weakLimits = `Yes, I would move the whole team to Playwright. It is the best tool, it supports everything, and Selenium is outdated.`;

/* ---------- Lesson 5: six phrases that make an interviewer's pen move ---------- */

/** One answer with all six habits in it. */
export const weakFramework = `Our framework: I recorded all the tests with Codegen, and I use XPath for the locators, like //div[3]/button. When a test is flaky I add await page.waitForTimeout(5000) and set retries to 5. We have 92 percent coverage, so quality is high. Honestly, the tests only break because the developers keep changing the UI without telling us.`;

/* ---------- The notes file she builds ---------- */

export const notesLesson1 = `# My project, in four lines
Context:
My part:
A decision, and why:
Before and after (numbers):`;

export const notesLesson2 = `## Why Playwright over Selenium?

## What is a flaky test?

## What is a stale element, and why does Playwright not have the problem?

## What is strict mode?

## What is auto-waiting, and what does not auto-wait?

## How do you choose a locator?`;

export const notesLesson3 = `## Evidence I would show a developer who says my test is flaky
Ran it ___ times here, and ___ were red.
In CI, the same test ___.
What the trace showed:`;

export const notesLesson4 = `## My honest limits of Playwright
1.
2.
3.
## When I would pick Selenium (or Appium)`;

export const notesLesson6 = `## Questions I would ask them
1.
2.
3.`;
