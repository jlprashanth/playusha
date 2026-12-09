import { defineModule } from '../../curriculum';
import anatomy from './l1-anatomy-of-an-error';
import notFound from './l2-element-not-found';
import strictMode from './l3-strict-mode';
import timeouts from './l4-timeouts';
import covered from './l5-covered';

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
  lessons: [anatomy, notFound, strictMode, timeouts, covered],
});
