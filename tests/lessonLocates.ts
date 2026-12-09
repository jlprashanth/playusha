import locators from '../src/content/modules/03-locators';
import type { DoLocate, Lesson, Module } from '../src/content/types';

/**
 * Every `task: 'locate'` Do step in the lessons, for the unit tests and the
 * parity test. Add a module to MODULES_WITH_LOCATE when it gets one.
 */
const MODULES_WITH_LOCATE: Module[] = [locators];

export interface LessonLocate {
  lessonId: string;
  step: DoLocate;
}

export function lessonLocates(): LessonLocate[] {
  return MODULES_WITH_LOCATE.flatMap((m) =>
    m.lessons.flatMap((l: Lesson) => {
      const d = l.loop[2];
      return d.task === 'locate' ? [{ lessonId: l.id, step: d }] : [];
    }),
  );
}
