import type { Bi } from '../content/types';

/**
 * App-chrome text (buttons, labels, headings). Lesson content lives in
 * src/content. Same rules: technical terms stay English in both modes, never
 * say "wrong", no scores, no exclamation-mark cheerleading.
 *
 * `{n}` placeholders are filled in by `fmt`.
 */
export const strings = {
  appName: { en: 'Playusha', te: 'Playusha' },
  tagline: { en: 'Playwright, one small step at a time.', te: 'Playwright, okko chinna step tho.' },
  hello: { en: 'Hi {n}', te: 'Hi {n}' },
  homeIntro: {
    en: 'Every lesson asks you to guess, try, and explain in your own words. Take it slowly. Coming back to a lesson is part of the plan.',
    te: 'Prathi lesson lo nuvvu guess chesthav, try chesthav, nee maatallo explain chesthav. Nidhanamga chey. Oka lesson ki malli raavadam kuda plan lo bhaagame.',
  },
  language: { en: 'Language', te: 'Language' },
  english: { en: 'English', te: 'English' },
  tenglish: { en: 'Tenglish', te: 'Tenglish' },

  /* Home + module screens */
  moduleN: { en: 'Module {n}', te: 'Module {n}' },
  lessonN: { en: 'Lesson {n}', te: 'Lesson {n}' },
  lessonsInModule: { en: '{n} lessons', te: '{n} lessons' },
  comingSoon: { en: 'Coming soon', te: 'Tvaralo vasthundi' },
  opensAfter: { en: 'Opens after Module {n}', te: 'Module {n} ayyaka open avthundi' },
  continueWhere: { en: 'Pick up where you left off', te: 'Ekkada aapavo akkada nundi continue cheyyi' },
  start: { en: 'Start', te: 'Start cheyyi' },
  continue: { en: 'Continue', te: 'Continue cheyyi' },
  aboutMinutes: { en: 'about {n} min', te: 'dhaadhapu {n} min' },
  backToModules: { en: 'All modules', te: 'Anni modules' },
  loading: { en: 'Loading…', te: 'Load avthundi…' },
  lessonLoadFailed: {
    en: 'This lesson could not load. Check your connection and try again.',
    te: 'Ee lesson load avvaledu. Connection chusi malli try cheyyi.',
  },
  tryAgain: { en: 'Try again', te: 'Malli try cheyyi' },
  backToLessons: { en: 'Lessons', te: 'Lessons' },

  /* Status */
  gotIt: { en: 'Got it', te: 'Ardham ayyindi' },
  comingBack: { en: 'Coming back to this', te: 'Malli chuddam' },
  notStarted: { en: 'Not started yet', te: 'Inka start cheyyaledu' },

  /* Steps */
  stepShow: { en: 'Show', te: 'Chudu' },
  stepPredict: { en: 'Predict', te: 'Guess cheyyi' },
  stepDo: { en: 'Do', te: 'Cheyyi' },
  stepSayItBack: { en: 'Say it back', te: 'Nee maatallo' },
  stepRealTask: { en: 'Real task', te: 'Real task' },
  stepOf: { en: 'Step {n} of 5', te: 'Step {n} / 5' },

  next: { en: 'Next', te: 'Next' },
  back: { en: 'Back', te: 'Venakki' },
  check: { en: 'Check', te: 'Check cheyyi' },
  submit: { en: 'Submit', te: 'Submit' },
  secondPass: {
    en: 'Back for another pass. Good — the second time is when things start to stick.',
    te: 'Malli vachava? Manchidi. Rendo sari chesinappude asalu gurthundipothundi.',
  },
  lastTimeYouWrote: { en: 'Last time you wrote', te: 'Last time nuvvu raasindi' },
  writeSomethingFirst: {
    en: 'Write something first. Any guess counts, even "I\'m not sure, maybe…".',
    te: 'Mundu edaina raayi. Ye guess aina parledhu — "teliyadu, kaani maybe…" ani raasina sare.',
  },

  /* Show */
  seleniumWay: { en: 'Selenium (Java)', te: 'Selenium (Java)' },
  playwrightWay: { en: 'Playwright', te: 'Playwright' },

  /* Predict */
  predictIntro: {
    en: 'Before anything is explained: commit to a guess.',
    te: 'Edi explain cheyyakamundhe: nee guess fix chey.',
  },
  yourPrediction: { en: 'Your prediction', te: 'Nee prediction' },
  lockInGuess: { en: 'Lock in my guess', te: 'Naa guess fix' },
  stuckGuessing: { en: 'Not sure where to start?', te: 'Ekkada start cheyyalo teliyatleda?' },
  whatActuallyHappens: { en: 'What actually happens', te: 'Asalu emi jaruguthundi' },
  youWrote: { en: 'You wrote', te: 'Nuvvu raasindi' },
  compareNote: {
    en: 'Put the two side by side. Whatever you guessed, you now have something real to compare against. That comparison is where the learning happens.',
    te: 'Rendu pakka pakkana pettu chudu. Nee guess emaina sare, ippudu compare cheyyadaniki okati undi. Aa compare cheyyadam lone asalu nerchukovadam jaruguthundi.',
  },

  /* Do */
  yourAnswer: { en: 'Your answer', te: 'Nee answer' },
  editTheCode: { en: 'Edit the code', te: 'Code ni edit cheyyi' },
  resetCode: { en: 'Start this code over', te: 'Code ni modhati nundi' },
  editTheAnswer: { en: 'Edit the answer', te: 'Answer ni edit cheyyi' },
  resetAnswer: { en: 'Start this answer over', te: 'Answer ni modhati nundi' },
  pickOne: { en: 'Pick one', te: 'Okati select cheyyi' },
  needHint: { en: 'Need a hint?', te: 'Hint kaavala?' },
  biggerHint: { en: 'A bigger hint', te: 'Inka konchem pedda hint' },
  showAnswer: { en: 'Show me the answer', te: 'Answer chupinchu' },
  hint: { en: 'Hint', te: 'Hint' },
  biggerHintTitle: { en: 'Bigger hint', te: 'Pedda hint' },
  theAnswer: { en: 'The answer', te: 'Answer' },
  typeItYourself: {
    en: 'Now type it into the box yourself. Writing it with your own hands is part of how it sticks.',
    te: 'Ippudu box lo nuvve type cheyyi. Nee chethitho raayadam valle gurthuntundi.',
  },
  fixUnchanged: {
    en: "Nothing has changed yet. Read the code line by line and find the one that looks different from the others.",
    te: "Inka emi maarchaledu. Code ni line by line chadivi, migatha vaatiki different ga unna line ni kanipettu.",
  },
  fixUnchangedProse: {
    en: 'Nothing has changed yet. Read the answer once, as the interviewer would hear it, and change what stands out.',
    te: 'Inka emi maarchaledu. Answer ni okasari, interviewer vinnatlu chadivi, kanipinche daanini maarchu.',
  },
  almostGeneric: { en: 'Almost — look at this part again.', te: 'Daggaraki vachav — ee part inkosari chudu.' },

  /* Say it back */
  sayItBackIntro: {
    en: 'No textbook answer needed. Explain it like you would to a teammate.',
    te: 'Textbook answer avasaram ledu. Team lo friend ki explain chesthunnattu cheppu.',
  },
  yourWords: { en: 'Your words', te: 'Nee maatalu' },
  oneWayToSayIt: { en: 'One way to say it', te: 'Ila kuda cheppochu' },
  keyIdeasIntro: {
    en: 'Did yours touch on these? Tick the ones it did. This is just for you; nothing is recorded.',
    te: 'Nee answer lo ivi unnaya? Unnavi tick cheyyi. Idi nee kosame, ekkada record avvadu.',
  },
  keyIdeasNote: {
    en: 'Missed one? Add it to your answer above in your own words. That edit is the real practice.',
    te: 'Okati miss ayyindha? Paina nee answer lo nee maatallo add cheyyi. Aa edit eh asalu practice.',
  },
  saveMyWords: { en: 'Save my words', te: 'Naa maatalu save cheyyi' },

  /* Real task */
  inVsCode: { en: 'In VS Code', te: 'VS Code lo' },
  youShouldSee: { en: 'You should see', te: 'Neeku kanipinchaalsindi' },
  ifStuck: { en: 'If something looks different', te: 'Edaina vere laaga unte' },
  onPhone: {
    en: "This one is for your laptop. If you're on your phone, save it and come back later.",
    te: 'Idi laptop meeda cheyyali. Phone lo unte, save chesi tarvatha raa.',
  },
  saveForLaptop: { en: 'Save for laptop', te: 'Laptop kosam save cheyyi' },
  howDoesItFeel: { en: 'How does this lesson feel?', te: 'Ee lesson ela anipinchindi?' },
  finishedGotIt: {
    en: 'Saved as "got it". You can come back to it any time.',
    te: '"Ardham ayyindi" ani save ayyindi. Eppudaina malli raavochu.',
  },
  finishedComingBack: {
    en: 'Saved as "coming back to this". Coming back is normal. It will be right here.',
    te: '"Malli chuddam" ani save ayyindi. Malli raavadam normal. Idi ikkade untundi.',
  },
  nextLesson: { en: 'Next lesson', te: 'Next lesson' },

  /* Code block */
  copy: { en: 'Copy', te: 'Copy' },
  copied: { en: 'Copied', te: 'Copy ayyindi' },
  terminal: { en: 'Terminal', te: 'Terminal' },

  /* Locator gym */
  gymHonesty: {
    en: 'Practice approximation: this mimics how Playwright resolves locators, on a mock page in your browser. The real thing runs against a real browser and can differ at the edges.',
    te: 'Idi practice approximation: Playwright locators ni ela resolve chesthundo, nee browser lo oka mock page meeda imitate chesthundi. Asalu Playwright real browser meeda run avuthundi, edges lo konchem vere ga undochu.',
  },
  gymUsedAs: { en: 'How the test uses your locator', te: 'Test nee locator ni ela vaaduthundi' },
  gymYourLocator: { en: 'Your locator', te: 'Nee locator' },
  gymPage: { en: 'Practice page', te: 'Practice page' },
  gymAkaNote: {
    en: 'Real Playwright also adds an "aka …" suggestion to each line. The gym leaves those out rather than guess them.',
    te: 'Real Playwright prathi line ki "aka …" ane suggestion kuda add chesthundi. Gym vaatini guess cheyyakunda vadilesthundi.',
  },
  gymTapLine: { en: 'Tap a line to find that element on the page.', te: 'Oka line tap cheyyi, aa element page lo kanipisthundi.' },
  gymMatchedN: { en: 'Matched {n}', te: '{n} match ayyayi' },
  gymKeepExploring: {
    en: 'Keep typing if you want to explore. The page highlights whatever your locator matches.',
    te: 'Inka explore cheyyali ante type chesthu undu. Nee locator match chesina prathi danini page highlight chesthundi.',
  },
  practiceTitle: { en: 'Locator gym', te: 'Locator gym' },
  practiceHomeTitle: { en: 'Practice', te: 'Practice' },
  practiceHomeBody: { en: 'Try locators live', te: 'Locators ni live try cheyyi' },
  practiceIntro: {
    en: 'Each challenge shows a page and asks for one thing on it. Any locator that matches the right element counts, however you write it.',
    te: 'Prathi challenge lo oka page untundi, andulo okati adugutundi. Correct element ni match chesina ye locator aina saripothundi, nuvvu ela raasina sare.',
  },
  practiceChallengeN: { en: 'Challenge {n}', te: 'Challenge {n}' },
  practiceAll: { en: 'All challenges', te: 'Anni challenges' },
  practiceNext: { en: 'Next challenge', te: 'Next challenge' },
  practiceDoneAll: {
    en: 'That was the last one. Any of them is worth another go with a different locator.',
    te: 'Idi last di. Ye challenge aina vere locator tho malli try cheyyadam viluvaine.',
  },

  /* Welcome screen */
  welcomeScroll: { en: 'Scroll down', te: 'Kindaki scroll cheyyi' },
  howTitle: { en: 'How the app works', te: 'App ela work avthundi' },
  howIntro: {
    en: 'Every lesson is the same five steps, in the same order.',
    te: 'Prathi lesson lo ide five steps, ide order lo.',
  },
  howShow: { en: 'A small idea, a few sentences.', te: 'Oka chinna idea, konni sentences.' },
  howPredict: {
    en: 'Guess what the code does before you are told. A guess that misses is useful, **not a mistake**. That is the whole point of this step.',
    te: 'Answer cheppakamundhe, code emi chesthundo guess cheyyi. Guess match avvakapoyina parledhu, adi upayogame, **mistake kaadu**. Ee step asalu point ade.',
  },
  howDo: {
    en: 'Write or fix something small. Hints are there if you get stuck, and using them is normal.',
    te: 'Chinna danni raayi leda fix cheyyi. Stuck ayithe hints unnayi, vaadadam normale.',
  },
  howSayItBack: { en: 'Explain it in your own words. Nothing is graded.', te: 'Nee maatallo explain cheyyi. Edi grade avvadu.' },
  howRealTask: { en: 'Run something in VS Code, on your own machine.', te: 'VS Code lo, nee machine meeda edaina run cheyyi.' },
  howNotScored: {
    en: 'Nothing is marked or counted. Coming back to a lesson is expected.',
    te: 'Edi mark avvadu, count avvadu. Oka lesson ki malli raavadam anukunnade.',
  },
  welcomeLangTitle: { en: 'Language', te: 'Language' },
  welcomeLangIntro: {
    en: 'Pick how the lessons read. You can switch any time from the top bar.',
    te: 'Lessons ela undalo select cheyyi. Eppudaina paina top bar nundi marchochu.',
  },
  needTitle: { en: "What you'll need", te: 'Neeku emi kavali' },
  needBody: {
    en: 'Real tasks run on your laptop and need VS Code and Node. You can start without them and set them up when a Real task asks.',
    te: 'Real tasks laptop meeda run avthayi, VS Code, Node kavali. Ivi lekapoyina start cheyyochu, Real task adiginappudu set up chesko.',
  },
  needCheck: {
    en: 'To check Node is installed, run this in a terminal:',
    te: 'Node undo ledo chudaniki, terminal lo ide run cheyyi:',
  },
  howHomeTitle: { en: 'How the app works', te: 'App ela work avthundi' },
  howHomeBody: {
    en: 'The five steps, the language switch and what you need. Open any time.',
    te: 'Aa five steps, language switch, neeku kavalsinavi. Eppudaina open cheyyochu.',
  },
  /** The same card when Tenglish is not available, so there is no switch to mention. */
  howHomeBodyNoSwitch: {
    en: 'The five steps and what you need. Open any time.',
    te: 'Aa five steps, neeku kavalsinavi. Eppudaina open cheyyochu.',
  },

  notFound: { en: "That page doesn't exist. Let's go home.", te: 'Aa page ledu. Home ki veldham.' },
} satisfies Record<string, Bi>;

export type StringKey = keyof typeof strings;
