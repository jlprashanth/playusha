import { defineModule } from '../../curriculum';

export default defineModule({
  id: 'm02-reading-errors',
  number: 2,
  title: {
    en: 'Reading errors: break things on purpose',
    te: 'Errors chadavadam: kaavalane break cheyyi',
  },
  summary: {
    en: 'Break things on purpose and learn what the messages are telling you.',
    te: 'Kaavalane break chesi, error messages emi cheptunnayo ardham chesukundam.',
  },
  lessons: [
    {
      id: 'm02-l01-anatomy',
      title: {
        en: 'The anatomy of an error',
        te: 'Oka error lo emi untundi',
      },
      minutes: 12,
      load: () => import('./l1-anatomy-of-an-error'),
    },
    {
      id: 'm02-l02-not-found',
      title: {
        en: 'Element not found',
        te: 'Element dorakaledu',
      },
      minutes: 12,
      load: () => import('./l2-element-not-found'),
    },
    {
      id: 'm02-l03-strict-mode',
      title: {
        en: 'Strict mode violation',
        te: 'Strict mode violation',
      },
      minutes: 12,
      load: () => import('./l3-strict-mode'),
    },
    {
      id: 'm02-l04-timeouts',
      title: {
        en: 'Timeouts: two different clocks',
        te: 'Timeouts: rendu different clocks',
      },
      minutes: 12,
      load: () => import('./l4-timeouts'),
    },
    {
      id: 'm02-l05-covered',
      title: {
        en: 'Not visible, or covered by something',
        te: 'Kanipinchatledu, leka edo addham undi',
      },
      minutes: 15,
      load: () => import('./l5-covered'),
    },
  ],
});
