import { defineModule } from '../../curriculum';

export default defineModule({
  id: 'm07-debugging',
  number: 7,
  title: {
    en: 'Debugging and the tools',
    te: 'Debugging mariyu tools',
  },
  summary: {
    en: 'Traces, UI Mode, Codegen and the Inspector: which tool for which problem, and what to look for when a test stops.',
    te: 'Traces, UI Mode, Codegen, Inspector: ye problem ki ye tool, test aagipoyinappudu emi chudali.',
  },
  lessons: [
    {
      id: 'm07-l01-which-tool',
      title: {
        en: 'Which tool for which problem',
        te: 'Ye problem ki ye tool',
      },
      minutes: 14,
      load: () => import('./l1-which-tool'),
    },
    {
      id: 'm07-l02-reading-a-trace',
      title: {
        en: 'Reading a trace',
        te: 'Trace ni chadavadam',
      },
      minutes: 18,
      load: () => import('./l2-reading-a-trace'),
    },
    {
      id: 'm07-l03-ui-mode',
      title: {
        en: 'UI Mode: watch, and pick a locator',
        te: 'UI Mode: watch, locator pick cheyyadam',
      },
      minutes: 14,
      load: () => import('./l3-ui-mode'),
    },
    {
      id: 'm07-l04-codegen',
      title: {
        en: 'Codegen: a way to find locators, not a test writer',
        te: 'Codegen: locators kanukkodaniki, test rayadaniki kaadu',
      },
      minutes: 18,
      load: () => import('./l4-codegen'),
    },
    {
      id: 'm07-l05-inspector-and-pause',
      title: {
        en: 'The Inspector, page.pause() and slow motion',
        te: 'Inspector, page.pause(), slow motion',
      },
      minutes: 18,
      load: () => import('./l5-inspector-and-pause'),
    },
    {
      id: 'm07-l06-debugging-order',
      title: {
        en: 'A debugging order for a test that hangs',
        te: 'Test hang ayinappudu debugging order',
      },
      minutes: 18,
      load: () => import('./l6-debugging-order'),
    },
  ],
});
