import type { LessonRef, Module } from '../content/types';
import type { LessonProgress } from '../storage/db';

export type ModuleAccess = { state: 'open' } | { state: 'locked'; after: number } | { state: 'soon' };

/**
 * Module N opens when every lesson in module N-1 has ANY status: "got it"
 * or "coming back to this". Coming back never blocks her.
 * Modules with no lessons yet are "coming soon".
 */
export function moduleAccess(
  modules: Module[],
  progress: Record<string, LessonProgress>,
  /** Dev-only review bypass. `import.meta.env.DEV` is a literal `false` in production builds, so this is dead code there. */
  bypass: boolean = import.meta.env?.DEV === true,
): Record<string, ModuleAccess> {
  const out: Record<string, ModuleAccess> = {};
  modules.forEach((m, i) => {
    if (bypass) {
      out[m.id] = m.lessons.length > 0 ? { state: 'open' } : { state: 'soon' };
      return;
    }
    const prev = modules[i - 1];
    const prevOpen = !prev || out[prev.id]?.state === 'open';
    const prevFinished = !prev || (prev.lessons.length > 0 && prev.lessons.every((l) => progress[l.id]));
    if (!(prevOpen && prevFinished)) out[m.id] = { state: 'locked', after: prev.number };
    else if (m.lessons.length === 0) out[m.id] = { state: 'soon' };
    else out[m.id] = { state: 'open' };
  });
  return out;
}

/** The first lesson, in an open module, that she hasn't finished yet. */
export function nextUp(
  modules: Module[],
  progress: Record<string, LessonProgress>,
  access: Record<string, ModuleAccess>,
): { module: Module; lesson: LessonRef; index: number } | undefined {
  for (const module of modules) {
    if (access[module.id]?.state !== 'open') continue;
    const index = module.lessons.findIndex((l) => !progress[l.id]);
    if (index >= 0) return { module, lesson: module.lessons[index], index };
  }
  return undefined;
}
