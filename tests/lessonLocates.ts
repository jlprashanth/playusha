import locators from '../src/content/modules/03-locators';
import { loadLesson } from '../src/content/curriculum';
import type { DoLocate, Module } from '../src/content/types';

/**
 * Every `task: 'locate'` Do step in the lessons, for the unit tests and the
 * parity test. Add a module to MODULES_WITH_LOCATE when it gets one.
 */
const MODULES_WITH_LOCATE: Module[] = [locators];

export interface LessonLocate {
  lessonId: string;
  step: DoLocate;
}

export async function lessonLocates(): Promise<LessonLocate[]> {
  const lessons = await Promise.all(MODULES_WITH_LOCATE.flatMap((m) => m.lessons.map(loadLesson)));
  return lessons.flatMap((l) => {
    const d = l.loop[2];
    return d.task === 'locate' ? [{ lessonId: l.id, step: d }] : [];
  });
}
