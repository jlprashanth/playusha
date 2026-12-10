import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
import { buildCurriculum, loadLesson } from '../src/content/curriculum';
import type { Module } from '../src/content/types';

const dir = resolve('src/content/modules');
const files: Record<string, { default: Module }> = {};
for (const d of readdirSync(dir)) files[d] = await import(pathToFileURL(resolve(dir, d, 'index.ts')).href);
const curriculum = buildCurriculum(files);

/**
 * Playwright 1.65.2 checks, before a click: the locator resolves to one element,
 * and the element is visible, stable, receives events, enabled and not inert
 * (docs: https://playwright.dev/docs/actionability; "element is inert" and
 * "intercepts pointer events" come from the call log). `force: true` skips all of
 * them. Every lesson that lists the checks must list these, in this order, and
 * none may list "attached", which is the locator finding the element, not a check.
 */
const LIST = 'visible, stable, receives events, enabled and not inert';
const LIST_COMMA = 'visible, stable, receives events, enabled, not inert';

const lessonText = async (id: string) => {
  const ref = curriculum.flatMap((m) => m.lessons).find((l) => l.id === id)!;
  const l = await loadLesson(ref);
  return JSON.stringify(l.loop);
};

test('2.5, 4.4, 6.1 and 12.2 list the same checks', async () => {
  for (const id of ['m02-l05-covered', 'm04-l04-auto-waiting', 'm06-l01-click-and-variants', 'm12-l02-questions-everyone-gets']) {
    const t = await lessonText(id);
    assert.ok(
      t.includes(LIST) || t.includes(LIST_COMMA) || t.includes('**visible**, **stable**, **receives events**, **enabled** and **not inert**') || t.includes('visible, stable, receives events, enabled and not inert'),
      `${id} does not list visible, stable, receives events, enabled, not inert`,
    );
  }
});

test('no lesson lists "attached" as one of the checks before an action', async () => {
  for (const m of curriculum) for (const ref of m.lessons) {
    const t = await lessonText(ref.id);
    assert.doesNotMatch(t, /attached, visible|\*\*attached\*\*|checks (that the element is )?attached/, `${ref.id} still lists "attached"`);
  }
});
