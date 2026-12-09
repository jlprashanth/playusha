import { defineModule } from '../../curriculum';

export default defineModule({
  id: 'm01-setup',
  number: 1,
  title: {
    en: 'Setup and your first green test',
    te: 'Setup, nee first green test',
  },
  summary: {
    en: 'From an empty folder to a passing test on your screen.',
    te: 'Empty folder nundi, nee screen meeda pass ayye test varaku.',
  },
  lessons: [
    {
      id: 'm01-l01-why-playwright',
      title: {
        en: 'Why Playwright feels different',
        te: 'Playwright enduku different ga anipisthundi',
      },
      minutes: 8,
      load: () => import('./l1-why-playwright'),
    },
    {
      id: 'm01-l02-create-project',
      title: {
        en: 'Create a Playwright project',
        te: 'Playwright project create cheyyadam',
      },
      minutes: 12,
      load: () => import('./l2-create-project'),
    },
    {
      id: 'm01-l03-anatomy',
      title: {
        en: 'The anatomy of a test',
        te: 'Oka test lo emi untundi',
      },
      minutes: 10,
      load: () => import('./l3-anatomy-of-a-test'),
    },
    {
      id: 'm01-l04-running-tests',
      title: {
        en: 'Running tests, and choosing how',
        te: 'Tests run cheyyadam — ela run cheyyalo choose cheyyadam',
      },
      minutes: 12,
      load: () => import('./l4-running-tests'),
    },
    {
      id: 'm01-l05-first-test',
      title: {
        en: 'Your first test, written by you',
        te: 'Nee first test — nuvve raasindi',
      },
      minutes: 15,
      load: () => import('./l5-your-first-test'),
    },
  ],
});
