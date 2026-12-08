import type { Locator, Step } from './build';

/**
 * Renders a locator the way Playwright prints it in error messages
 * (asLocator with the JavaScript generator, 1.65.2):
 * - strings in single quotes, escaped like escapeWithQuotes(text, "'")
 * - getByRole options in Playwright's order: name, exact (only with a name),
 *   then checked, disabled, level
 * - .nth(0) prints as .first() and .nth(-1) as .last()
 * - one filter with hasText AND hasNotText prints as two .filter() calls;
 *   an empty .filter({}) prints nothing
 * - no "page." prefix
 */
export function formatLocator(locator: Locator, upTo = locator.steps.length): string {
  return locator.steps
    .slice(0, upTo)
    .map(formatStep)
    .filter(Boolean)
    .join('.');
}

export function quote(text: string): string {
  const json = JSON.stringify(text);
  const inner = json.substring(1, json.length - 1).replace(/\\"/g, '"');
  return "'" + inner.replace(/'/g, "\\'") + "'";
}

const TEXT_METHOD = {
  text: 'getByText',
  label: 'getByLabel',
  placeholder: 'getByPlaceholder',
  alt: 'getByAltText',
  title: 'getByTitle',
} as const;

export function formatStep(step: Step): string {
  switch (step.kind) {
    case 'role': {
      const attrs: string[] = [];
      if (step.name !== undefined) attrs.push(`name: ${quote(step.name)}`);
      if (step.exact && step.name !== undefined) attrs.push('exact: true');
      if (step.checked !== undefined) attrs.push(`checked: ${step.checked}`);
      if (step.disabled !== undefined) attrs.push(`disabled: ${step.disabled}`);
      if (step.level !== undefined) attrs.push(`level: ${step.level}`);
      return `getByRole(${quote(step.role)}${attrs.length ? `, { ${attrs.join(', ')} }` : ''})`;
    }
    case 'text':
    case 'label':
    case 'placeholder':
    case 'alt':
    case 'title':
      return step.exact
        ? `${TEXT_METHOD[step.kind]}(${quote(step.value)}, { exact: true })`
        : `${TEXT_METHOD[step.kind]}(${quote(step.value)})`;
    case 'testid':
      return `getByTestId(${quote(step.value)})`;
    case 'css':
      return `locator(${quote(step.selector)})`;
    case 'filter': {
      const parts: string[] = [];
      if (step.hasText !== undefined) parts.push(`filter({ hasText: ${quote(step.hasText)} })`);
      if (step.hasNotText !== undefined) parts.push(`filter({ hasNotText: ${quote(step.hasNotText)} })`);
      return parts.join('.');
    }
    case 'nth':
      if (step.index === 0) return 'first()';
      if (step.index === -1) return 'last()';
      return `nth(${step.index})`;
  }
}
