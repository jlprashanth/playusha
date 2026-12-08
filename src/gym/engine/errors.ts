import type { Bi } from '../../content/types';

/**
 * A problem with what she typed, never a crash. `kind`:
 * - 'syntax':       it does not parse; say what and where
 * - 'unsupported':  real Playwright, just not in the gym yet
 * - 'not-locator':  valid Playwright, but not a locator (an action, expect, a page method)
 */
export type GymErrorKind = 'syntax' | 'unsupported' | 'not-locator';

export class GymInputError extends Error {
  constructor(
    readonly kind: GymErrorKind,
    readonly bi: Bi,
    readonly start: number,
    readonly end: number,
  ) {
    super(bi.en);
  }
}
