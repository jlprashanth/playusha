import { defineModule } from '../../curriculum';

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
  lessons: [
    {
      id: 'm03-l01-recipe-not-result',
      title: {
        en: 'A locator is a recipe, not a result',
        te: 'Locator oka recipe, result kaadu',
      },
      minutes: 12,
      load: () => import('./l1-recipe-not-result'),
    },
    {
      id: 'm03-l02-role-and-name',
      title: {
        en: 'getByRole and the accessible name',
        te: 'getByRole mariyu accessible name',
      },
      minutes: 12,
      load: () => import('./l2-role-and-name'),
    },
    {
      id: 'm03-l03-label-text-testid',
      title: {
        en: 'getByLabel, getByPlaceholder, getByText, getByTestId',
        te: 'getByLabel, getByPlaceholder, getByText, getByTestId',
      },
      minutes: 12,
      load: () => import('./l3-label-text-testid'),
    },
    {
      id: 'm03-l04-strict-and-filter',
      title: {
        en: 'Strict mode, and narrowing with filter()',
        te: 'Strict mode, mariyu filter() tho narrow cheyyadam',
      },
      minutes: 12,
      load: () => import('./l4-strict-and-filter'),
    },
    {
      id: 'm03-l05-chaining-scoping',
      title: {
        en: 'Chaining and scoping: the container, then the thing inside it',
        te: 'Chaining, scoping: mundu container, tarvatha daani lopala unnadi',
      },
      minutes: 12,
      load: () => import('./l5-chaining-scoping'),
    },
    {
      id: 'm03-l06-css-xpath-last-resort',
      title: {
        en: 'Why CSS and XPath are the last resort',
        te: 'CSS, XPath enduku chivari ashrayam',
      },
      minutes: 12,
      load: () => import('./l6-css-xpath-last-resort'),
    },
  ],
});
