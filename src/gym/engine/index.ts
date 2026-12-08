/**
 * The locator gym engine: parse → build → resolve, plus Playwright-shaped
 * output. A practice approximation of how Playwright resolves locators,
 * cross-checked against real Playwright by e2e/gym-parity.spec.ts.
 */
import type { Bi } from '../../content/types';
import { buildLocator, type Locator } from './build';
import { GymInputError, type GymErrorKind } from './errors';
import { formatLocator } from './format';
import { say } from './messages';
import { resolve, type Resolution } from './resolve';

export { buildLocator, type Locator, type Step } from './build';
export { formatLocator, formatStep } from './format';
export { mountMockPage, type MountedPage } from './mount';
export { previewNode, strictModeError, STRICT_LIST_MAX } from './strict';
export { resolve } from './resolve';

export type Evaluation =
  | { ok: true; locator: Locator; text: string; resolution: Resolution }
  | { ok: false; kind: GymErrorKind | 'internal'; message: Bi; start: number; end: number };

/** Never throws: every problem, including a bug in the gym, becomes a message. */
export function evaluateLocator(root: Element | ShadowRoot | Document, input: string): Evaluation {
  try {
    const locator = buildLocator(input);
    const resolution = resolve(root, locator);
    return { ok: true, locator, text: formatLocator(locator), resolution };
  } catch (e) {
    if (e instanceof GymInputError) return { ok: false, kind: e.kind, message: e.bi, start: e.start, end: e.end };
    console.error('locator gym internal error', e);
    return { ok: false, kind: 'internal', message: say('internalError'), start: 0, end: input.length };
  }
}
export { judge, whyNothing, type Verdict } from './judge';
