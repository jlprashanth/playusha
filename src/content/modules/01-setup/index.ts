import { defineModule } from '../../curriculum';
import whyPlaywright from './l1-why-playwright';
import createProject from './l2-create-project';
import anatomy from './l3-anatomy-of-a-test';
import runningTests from './l4-running-tests';
import firstTest from './l5-your-first-test';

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
  lessons: [whyPlaywright, createProject, anatomy, runningTests, firstTest],
});
