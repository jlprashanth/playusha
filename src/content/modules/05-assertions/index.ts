import { defineModule } from '../../curriculum';

export default defineModule({
  id: 'm05-assertions',
  number: 5,
  title: {
    en: 'Assertions',
    te: 'Assertions',
  },
  summary: {
    en: 'Picking the right assertion, and writing ones that fail with a message you can use.',
    te: 'Sarainadi assertion ni enchukodam, upayogapade message tho fail ayyelaa raayadam.',
  },
  lessons: [
    {
      id: 'm05-l01-a-test-can-fail',
      title: {
        en: 'What makes it a test: an assertion that can fail',
        te: 'Test ante emi: fail ayye avakasam unna assertion',
      },
      minutes: 14,
      load: () => import('./l1-a-test-can-fail'),
    },
    {
      id: 'm05-l02-choosing-the-right-one',
      title: {
        en: 'Choosing the right assertion',
        te: 'Sarainadi assertion ni enchukodam',
      },
      minutes: 16,
      load: () => import('./l2-choosing-the-right-one'),
    },
    {
      id: 'm05-l03-assertions-on-lists',
      title: {
        en: 'Asserting on lists',
        te: 'Lists meeda assertions',
      },
      minutes: 15,
      load: () => import('./l3-assertions-on-lists'),
    },
    {
      id: 'm05-l04-negation',
      title: {
        en: 'Negation: absent, or never there?',
        te: 'Negation: poyindaa, asalu lekapoyindaa?',
      },
      minutes: 20,
      load: () => import('./l4-negation'),
    },
    {
      id: 'm05-l05-soft-assertions',
      title: {
        en: 'Soft assertions: when to keep going',
        te: 'Soft assertions: eppudu munduku vellali',
      },
      minutes: 14,
      load: () => import('./l5-soft-assertions'),
    },
    {
      id: 'm05-l06-beyond-the-dom',
      title: {
        en: 'Beyond the DOM: poll, toPass and timeouts',
        te: 'DOM daatani: poll, toPass, timeouts',
      },
      minutes: 18,
      load: () => import('./l6-beyond-the-dom'),
    },
  ],
});
