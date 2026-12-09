import { defineModule } from '../../curriculum';
import whyAsync from './l1-why-async-exists';
import whatAwaitDoes from './l2-what-await-does';
import missingAwaits from './l3-missing-awaits';
import autoWaiting from './l4-auto-waiting';
import snapshotReads from './l5-snapshot-reads';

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
  lessons: [whyAsync, whatAwaitDoes, missingAwaits, autoWaiting, snapshotReads],
});
