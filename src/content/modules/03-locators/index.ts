import { defineModule } from '../../curriculum';
import recipe from './l1-recipe-not-result';
import roleAndName from './l2-role-and-name';
import labelTextTestid from './l3-label-text-testid';
import strictAndFilter from './l4-strict-and-filter';
import chainingScoping from './l5-chaining-scoping';
import cssXpath from './l6-css-xpath-last-resort';

export default defineModule({
  id: 'm03-locators',
  number: 3,
  title: {
    en: 'Locators: the big habit change from Selenium',
    te: 'Locators: Selenium nundi pedda habit change',
  },
  summary: {
    en: 'Find elements the way a user perceives them, not the way the markup is built.',
    te: 'Markup ela build ayyindo kaadu, user elements ni ela perceive chesthado ala find cheyyi.',
  },
  lessons: [recipe, roleAndName, labelTextTestid, strictAndFilter, chainingScoping, cssXpath],
});
