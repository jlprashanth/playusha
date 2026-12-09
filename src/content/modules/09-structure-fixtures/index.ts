import { defineModule } from '../../curriculum';

export default defineModule({
  id: "m09-structure-fixtures",
  number: 9,
  title: {
    en: "Test structure and fixtures",
    te: "Test structure and fixtures",
  },
  summary: {
    en: "`describe`, hooks and fixtures: Playwright's way of sharing setup.",
    te: "`describe`, hooks, fixtures — setup ni share cheyyadaniki Playwright style.",
  },
  lessons: [
    {
      id: 'm09-l01-describe-and-hooks',
      title: {
        en: 'describe blocks and hooks: beforeAll runs per worker',
        te: 'describe blocks, hooks: beforeAll prathi worker ki run avthundi',
      },
      minutes: 16,
      load: () => import('./l1-describe-and-hooks'),
    },
    {
      id: 'm09-l02-built-in-fixtures',
      title: {
        en: 'The built-in fixtures: you only pay for what you ask for',
        te: 'Built-in fixtures: adigina daaniki matrame kharchu',
      },
      minutes: 16,
      load: () => import('./l2-built-in-fixtures'),
    },
    {
      id: 'm09-l07-first-fixture',
      title: {
        en: 'Your first fixture: the test runs inside it',
        te: 'Nee modati fixture: test daani lopale run avthundi',
      },
      minutes: 14,
      load: () => import('./l3-first-fixture'),
    },
    {
      id: 'm09-l03-test-extend',
      title: {
        en: 'Cleaning up after use(): a fixture that makes and deletes an account',
        te: 'use() tarvatha cleanup: account create chesi delete chese fixture',
      },
      minutes: 16,
      load: () => import('./l4-teardown-and-account'),
    },
    {
      id: 'm09-l04-fixture-scope',
      title: {
        en: 'Fixture scope: test or worker',
        te: 'Fixture scope: test leka worker',
      },
      minutes: 16,
      load: () => import('./l5-fixture-scope'),
    },
    {
      id: 'm09-l05-parallel-projects-retries',
      title: {
        en: 'Parallelism, projects and retries',
        te: 'Parallelism, projects, retries',
      },
      minutes: 18,
      load: () => import('./l6-parallel-projects-retries'),
    },
    {
      id: 'm09-l06-storage-state',
      title: {
        en: 'storageState: sign in once, start every test signed in',
        te: 'storageState: okkasari sign in, prathi test sign in tho start',
      },
      minutes: 20,
      load: () => import('./l7-storage-state'),
    },
  ],
});
