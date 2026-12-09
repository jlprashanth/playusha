import { defineModule } from '../../curriculum';

export default defineModule({
  id: "m10-page-object-model",
  number: 10,
  title: {
    en: "Page Object Model",
    te: "Page Object Model",
  },
  summary: {
    en: "The pattern you know from Selenium: what changes, and where it breaks down.",
    te: "Selenium lo telisina pattern: emi maaruthundi, ekkada ibbandi avthundi.",
  },
  lessons: [
    {
      id: 'm10-l01-why-page-objects',
      title: {
        en: 'Why page objects, and why they are easier here',
        te: 'Page objects enduku, ikkada enduku easy',
      },
      minutes: 14,
      load: () => import('./l1-why-page-objects'),
    },
    {
      id: 'm10-l02-writing-a-page-object',
      title: {
        en: 'Writing one: locators, actions, and the next page',
        te: 'Okati raayadam: locators, actions, next page',
      },
      minutes: 18,
      load: () => import('./l2-writing-a-page-object'),
    },
    {
      id: 'm10-l03-component-objects',
      title: {
        en: 'Component objects: NavBar, DataGrid, Modal',
        te: 'Component objects: NavBar, DataGrid, Modal',
      },
      minutes: 20,
      load: () => import('./l3-component-objects'),
    },
    {
      id: 'm10-l04-pom-done-badly',
      title: {
        en: 'Page objects done badly: four anti-patterns',
        te: 'Page objects bad ga: nalugu anti-patterns',
      },
      minutes: 18,
      load: () => import('./l4-pom-done-badly'),
    },
    {
      id: 'm10-l05-fixtures-and-page-objects',
      title: {
        en: 'Fixtures and page objects: composition, not a BaseTest',
        te: 'Fixtures, page objects: composition, BaseTest kaadu',
      },
      minutes: 20,
      load: () => import('./l5-fixtures-and-page-objects'),
    },
  ],
});
