import { defineModule } from '../../curriculum';

export default defineModule({
  id: "m12-interview-prep",
  number: 12,
  title: {
    en: "Interview preparation",
    te: "Interview preparation",
  },
  summary: {
    en: "Explain what you know, clearly and calmly.",
    te: "Neeku telisindi clear ga, calm ga explain cheyyadam.",
  },
  lessons: [
    {
      id: 'm12-l01-your-project',
      title: {
        en: 'How to talk about your project',
        te: 'Nee project gurinchi ela cheppali',
      },
      minutes: 20,
      load: () => import('./l1-your-project'),
    },
    {
      id: 'm12-l02-questions-everyone-gets',
      title: {
        en: 'The questions everyone gets',
        te: 'Andariki vache questions',
      },
      minutes: 22,
      load: () => import('./l2-questions-everyone-gets'),
    },
    {
      id: 'm12-l03-scenario-questions',
      title: {
        en: 'Scenario questions: evidence, cause, fix',
        te: 'Scenario questions: evidence, cause, fix',
      },
      minutes: 22,
      load: () => import('./l3-scenario-questions'),
    },
    {
      id: 'm12-l04-honest-about-limits',
      title: {
        en: 'Being honest about limits',
        te: 'Limits gurinchi nijayithi ga undadam',
      },
      minutes: 20,
      load: () => import('./l4-honest-about-limits'),
    },
    {
      id: 'm12-l05-red-flags',
      title: {
        en: 'Six phrases to leave out of your answers',
        te: 'Nee answers lo undakoodani aaru maatalu',
      },
      minutes: 18,
      load: () => import('./l5-red-flags'),
    },
    {
      id: 'm12-l06-questions-to-ask',
      title: {
        en: 'Questions worth asking them',
        te: 'Vallanu adigite baaguntaye questions',
      },
      minutes: 16,
      load: () => import('./l6-questions-to-ask'),
    },
  ],
});
