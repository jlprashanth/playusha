import { openDB, type DBSchema, type IDBPDatabase } from 'idb';
import type { StepKind } from '../content/types';

/**
 * Local-only storage. No backend, no accounts, no analytics.
 *
 * progress: lessonId → 'got-it' | 'coming-back'
 * answers:  `${lessonId}:${stepKind}` → her own words (predictions, say-it-back)
 * resume:   lessonId → which step she was on
 * settings: key → value (e.g. 'lang')
 */

export type LessonStatus = 'got-it' | 'coming-back';

export interface LessonProgress {
  lessonId: string;
  status: LessonStatus;
  updatedAt: number;
  /** How many times she has finished it. Only used to choose wording; never shown as a number. */
  passes: number;
}

export interface SavedAnswer {
  key: string;
  lessonId: string;
  step: StepKind;
  text: string;
  updatedAt: number;
}

interface ResumePoint {
  lessonId: string;
  step: number;
  updatedAt: number;
}

interface Setting {
  key: string;
  value: unknown;
}

interface PlayushaDB extends DBSchema {
  progress: { key: string; value: LessonProgress };
  answers: { key: string; value: SavedAnswer };
  resume: { key: string; value: ResumePoint };
  settings: { key: string; value: Setting };
}

type StoreName = 'progress' | 'answers' | 'resume' | 'settings';

let dbPromise: Promise<IDBPDatabase<PlayushaDB> | null> | undefined;

/** In-memory fallback if IndexedDB is unavailable (e.g. some private modes). */
const memory: Record<StoreName, Map<string, unknown>> = {
  progress: new Map(),
  answers: new Map(),
  resume: new Map(),
  settings: new Map(),
};

function db(): Promise<IDBPDatabase<PlayushaDB> | null> {
  dbPromise ??= openDB<PlayushaDB>('playusha', 1, {
    upgrade(d) {
      d.createObjectStore('progress', { keyPath: 'lessonId' });
      d.createObjectStore('answers', { keyPath: 'key' });
      d.createObjectStore('resume', { keyPath: 'lessonId' });
      d.createObjectStore('settings', { keyPath: 'key' });
    },
  }).catch((err) => {
    console.warn('IndexedDB unavailable; progress will not be saved.', err);
    return null;
  });
  return dbPromise;
}

async function get<S extends StoreName>(store: S, key: string): Promise<PlayushaDB[S]['value'] | undefined> {
  const d = await db();
  if (!d) return memory[store].get(key) as PlayushaDB[S]['value'] | undefined;
  return d.get(store, key) as Promise<PlayushaDB[S]['value'] | undefined>;
}

async function put<S extends StoreName>(store: S, value: PlayushaDB[S]['value'], key: string): Promise<void> {
  const d = await db();
  if (!d) {
    memory[store].set(key, value);
    return;
  }
  await d.put(store, value as never);
}

/** Ask the browser not to evict our data (helps on iOS). Safe to call repeatedly. */
export async function requestPersistence(): Promise<void> {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist();
    }
  } catch {
    /* not supported, fine */
  }
}

/* ---------- progress ---------- */

export async function getAllProgress(): Promise<Record<string, LessonProgress>> {
  const d = await db();
  const all = d ? await d.getAll('progress') : ([...memory.progress.values()] as LessonProgress[]);
  return Object.fromEntries(all.map((p) => [p.lessonId, p]));
}

export async function setLessonStatus(lessonId: string, status: LessonStatus): Promise<LessonProgress> {
  const prev = await get('progress', lessonId);
  const next: LessonProgress = { lessonId, status, updatedAt: Date.now(), passes: (prev?.passes ?? 0) + 1 };
  await put('progress', next, lessonId);
  return next;
}

/** Dev tool: wipe progress, saved answers and resume points (settings like language are kept). */
export async function clearAllProgress(): Promise<void> {
  const d = await db();
  if (!d) {
    memory.progress.clear();
    memory.answers.clear();
    memory.resume.clear();
    return;
  }
  const tx = d.transaction(['progress', 'answers', 'resume'], 'readwrite');
  await Promise.all([tx.objectStore('progress').clear(), tx.objectStore('answers').clear(), tx.objectStore('resume').clear(), tx.done]);
}

/* ---------- answers ---------- */

const answerKey = (lessonId: string, step: StepKind) => `${lessonId}:${step}`;

export async function getAnswer(lessonId: string, step: StepKind): Promise<SavedAnswer | undefined> {
  return get('answers', answerKey(lessonId, step));
}

export async function saveAnswer(lessonId: string, step: StepKind, text: string): Promise<void> {
  const key = answerKey(lessonId, step);
  await put('answers', { key, lessonId, step, text, updatedAt: Date.now() }, key);
}

/* ---------- resume ---------- */

export async function getResumeStep(lessonId: string): Promise<number | undefined> {
  return (await get('resume', lessonId))?.step;
}

export async function setResumeStep(lessonId: string, step: number): Promise<void> {
  await put('resume', { lessonId, step, updatedAt: Date.now() }, lessonId);
}

/* ---------- settings ---------- */

export async function getSetting<T>(key: string): Promise<T | undefined> {
  return (await get('settings', key))?.value as T | undefined;
}

export async function setSetting<T>(key: string, value: T): Promise<void> {
  await put('settings', { key, value }, key);
}
