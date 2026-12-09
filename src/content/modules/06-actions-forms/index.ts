import { defineModule } from '../../curriculum';

export default defineModule({
  id: 'm06-actions-forms',
  number: 6,
  title: {
    en: 'Actions and forms',
    te: 'Actions and forms',
  },
  summary: {
    en: 'Click, fill, check, select, type, drag and upload: working with real forms, including the custom dropdowns.',
    te: 'Click, fill, check, select, type, drag, upload: real forms tho pani, custom dropdowns tho saha.',
  },
  lessons: [
    {
      id: 'm06-l01-click-and-variants',
      title: {
        en: 'Click, and the other ways to click',
        te: 'Click, mariyu click chese inka daarulu',
      },
      minutes: 14,
      load: () => import('./l1-click-and-variants'),
    },
    {
      id: 'm06-l02-fill-and-press-sequentially',
      title: {
        en: 'Typing: fill, pressSequentially and the deprecated type',
        te: 'Typing: fill, pressSequentially, deprecated ayina type',
      },
      minutes: 15,
      load: () => import('./l2-fill-and-press-sequentially'),
    },
    {
      id: 'm06-l03-check-and-uncheck',
      title: {
        en: 'Checkboxes: check, not click',
        te: 'Checkboxes: click kaadu, check',
      },
      minutes: 14,
      load: () => import('./l3-check-and-uncheck'),
    },
    {
      id: 'm06-l04-native-select',
      title: {
        en: 'A real select: selectOption',
        te: 'Nijamaina select: selectOption',
      },
      minutes: 14,
      load: () => import('./l4-native-select'),
    },
    {
      id: 'm06-l05-custom-dropdowns',
      title: {
        en: 'Custom dropdowns: the two-click pattern',
        te: 'Custom dropdowns: two-click pattern',
      },
      minutes: 20,
      load: () => import('./l5-custom-dropdowns'),
    },
    {
      id: 'm06-l06-keyboard',
      title: {
        en: 'The keyboard: press, and what has focus',
        te: 'Keyboard: press, mariyu focus ekkada undi',
      },
      minutes: 15,
      load: () => import('./l6-keyboard'),
    },
    {
      id: 'm06-l07-hover-focus-drag',
      title: {
        en: 'Hover, focus and drag',
        te: 'Hover, focus, drag',
      },
      minutes: 16,
      load: () => import('./l7-hover-focus-drag'),
    },
    {
      id: 'm06-l08-file-upload',
      title: {
        en: 'File upload and the filechooser pattern',
        te: 'File upload, filechooser pattern',
      },
      minutes: 18,
      load: () => import('./l8-file-upload'),
    },
  ],
});
