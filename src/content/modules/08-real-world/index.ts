import { defineModule } from '../../curriculum';

export default defineModule({
  id: 'm08-real-world',
  number: 8,
  title: {
    en: 'Real-world situations',
    te: 'Real-world situations',
  },
  summary: {
    en: 'Iframes, new tabs, native dialogs, downloads and cookie banners: the things that stand between a test and the page.',
    te: 'Iframes, kotha tabs, native dialogs, downloads, cookie banners: test ki, page ki madhya nilichee vishayalu.',
  },
  lessons: [
    {
      id: 'm08-l01-iframes-frame-locator',
      title: {
        en: 'Iframes: frameLocator, with no switching',
        te: 'Iframes: frameLocator, switching lekunda',
      },
      minutes: 16,
      load: () => import('./l1-iframes-frame-locator'),
    },
    {
      id: 'm08-l02-new-tabs-listen-act-await',
      title: {
        en: 'New tabs, and the order: listen, act, await',
        te: 'Kotha tabs, mariyu order: listen, act, await',
      },
      minutes: 18,
      load: () => import('./l2-new-tabs-listen-act-await'),
    },
    {
      id: 'm08-l03-native-dialogs',
      title: {
        en: 'Native dialogs, and the automatic dismiss',
        te: 'Native dialogs, mariyu automatic dismiss',
      },
      minutes: 16,
      load: () => import('./l3-native-dialogs'),
    },
    {
      id: 'm08-l04-downloads',
      title: {
        en: 'Downloads: check the contents, not just the name',
        te: 'Downloads: peru kaadu, contents check cheyyi',
      },
      minutes: 16,
      load: () => import('./l4-downloads'),
    },
    {
      id: 'm08-l05-locator-handlers',
      title: {
        en: 'Cookie banners: addLocatorHandler',
        te: 'Cookie banners: addLocatorHandler',
      },
      minutes: 16,
      load: () => import('./l5-locator-handlers'),
    },
  ],
});
