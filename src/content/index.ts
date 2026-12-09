import { buildCurriculum } from './curriculum';
import type { Module } from './types';

/**
 * Every folder in ./modules with an index.ts is a module. Adding a module
 * means adding a folder: nothing in the app needs to change. These index
 * files hold metadata only (titles, ids, minutes); each lesson's steps sit
 * behind a dynamic import, so they are separate chunks.
 */
const files = import.meta.glob<{ default: Module }>('./modules/*/index.ts', { eager: true });

export const curriculum: Module[] = buildCurriculum(files);
export { findLesson, loadLesson } from './curriculum';
export type * from './types';
