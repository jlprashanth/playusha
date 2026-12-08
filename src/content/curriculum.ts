import type { Lesson, Module } from './types';

/**
 * Turns a set of module files into the ordered curriculum.
 * Shared by the app (via import.meta.glob in index.ts) and by
 * scripts/check-content.ts (via the filesystem), so both see the same thing.
 */
export function buildCurriculum(files: Record<string, { default: Module }>): Module[] {
  const modules = Object.entries(files).map(([path, mod]) => {
    if (!mod?.default) throw new Error(`${path} must have a default export of type Module`);
    return mod.default;
  });
  modules.sort((a, b) => a.number - b.number);

  const ids = new Set<string>();
  for (const m of modules) {
    for (const id of [m.id, ...m.lessons.map((l) => l.id)]) {
      if (ids.has(id)) throw new Error(`Duplicate content id: ${id}`);
      ids.add(id);
    }
  }
  return modules;
}

export function findLesson(modules: Module[], lessonId: string): { module: Module; lesson: Lesson; index: number } | undefined {
  for (const module of modules) {
    const index = module.lessons.findIndex((l) => l.id === lessonId);
    if (index >= 0) return { module, lesson: module.lessons[index], index };
  }
  return undefined;
}

/**
 * Helper for authors: `defineModule({...})` gives full type checking and
 * autocomplete in content files without importing the type separately.
 */
export const defineModule = (m: Module): Module => m;
export const defineLesson = (l: Lesson): Lesson => l;
