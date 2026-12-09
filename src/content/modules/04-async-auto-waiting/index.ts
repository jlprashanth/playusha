import { defineModule } from '../../curriculum';

export default defineModule({
  id: 'm04-async-auto-waiting',
  number: 4,
  title: {
    en: 'Async and auto-waiting',
    te: 'Async and auto-waiting',
  },
  summary: {
    en: 'Why `await` is everywhere, and why you never write sleeps again.',
    te: '`await` enduku prathi chota untundi, inka sleeps enduku raayakkarledu.',
  },
  lessons: [
    {
      id: 'm04-l01-why-async-exists',
      title: {
        en: 'Why async exists: a Promise is a placeholder',
        te: 'Async enduku undi: Promise oka placeholder',
      },
      minutes: 12,
      load: () => import('./l1-why-async-exists'),
    },
    {
      id: 'm04-l02-what-await-does',
      title: {
        en: 'What `await` actually does',
        te: '`await` asalu emi chesthundi',
      },
      minutes: 14,
      load: () => import('./l2-what-await-does'),
    },
    {
      id: 'm04-l03-missing-awaits',
      title: {
        en: 'The missing-await bugs: teardown and racing',
        te: 'Missing await bugs: teardown mariyu racing',
      },
      minutes: 22,
      load: () => import('./l3-missing-awaits'),
    },
    {
      id: 'm04-l04-auto-waiting',
      title: {
        en: 'Auto-waiting and actionability',
        te: 'Auto-waiting mariyu actionability',
      },
      minutes: 15,
      load: () => import('./l4-auto-waiting'),
    },
    {
      id: 'm04-l05-snapshot-reads',
      title: {
        en: 'What does not auto-wait: snapshot reads',
        te: 'Auto-wait cheyyanivi: snapshot reads',
      },
      minutes: 15,
      load: () => import('./l5-snapshot-reads'),
    },
  ],
});
