import { defineModule } from '../../curriculum';

export default defineModule({
  id: "m11-ci-basics",
  number: 11,
  title: {
    en: "Running tests in CI",
    te: "CI lo tests run cheyyadam",
  },
  summary: {
    en: "Run your suite on every push, and keep the evidence when it goes red.",
    te: "Prathi push ki suite run chey, red ayinappudu evidence ni unchuko.",
  },
  lessons: [
    {
      id: 'm11-l01-what-ci-is',
      title: {
        en: 'What CI is, and why a suite on one laptop rots',
        te: 'CI ante enti, oka laptop lo suite enduku rot avthundi',
      },
      minutes: 18,
      load: () => import('./l1-what-ci-is'),
    },
    {
      id: 'm11-l02-first-workflow',
      title: {
        en: 'A GitHub Actions workflow, line by line',
        te: 'GitHub Actions workflow, line by line',
      },
      minutes: 20,
      load: () => import('./l2-first-workflow'),
    },
    {
      id: 'm11-l03-npm-ci',
      title: {
        en: 'npm ci, not npm install',
        te: 'npm ci, npm install kaadu',
      },
      minutes: 16,
      load: () => import('./l3-npm-ci'),
    },
    {
      id: 'm11-l04-artifacts',
      title: {
        en: 'Getting evidence out: reports and traces as artifacts',
        te: 'Evidence bayataku: reports, traces artifacts laaga',
      },
      minutes: 22,
      load: () => import('./l4-artifacts'),
    },
    {
      id: 'm11-l05-ci-only-settings',
      title: {
        en: 'Settings that only apply in CI',
        te: 'CI lo matrame apply ayye settings',
      },
      minutes: 22,
      load: () => import('./l5-ci-only-settings'),
    },
    {
      id: 'm11-l06-docker',
      title: {
        en: 'Docker, --ipc=host and a pinned image',
        te: 'Docker, --ipc=host, pin chesina image',
      },
      minutes: 18,
      load: () => import('./l6-docker'),
    },
    {
      id: 'm11-l07-tiers-and-sharding',
      title: {
        en: 'Tiers and sharding: smoke on every push, the full suite at night',
        te: 'Tiers, sharding: prathi push ki smoke, raatri motham suite',
      },
      minutes: 22,
      load: () => import('./l7-tiers-and-sharding'),
    },
  ],
});
