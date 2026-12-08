/**
 * Puts a mock page's HTML into a container (a shadow root in the app,
 * document.body in the parity test, a jsdom body in the content checker),
 * records every `data-gym="name"` anchor, then REMOVES the anchor
 * attributes. Her locator runs afterwards, so it can never see an anchor,
 * and anchors never show up in a strict-mode preview.
 */
export interface MountedPage {
  /** Where locators are resolved from: the container itself. */
  root: Document | ShadowRoot | Element;
  anchors: Map<string, Element>;
}

export const ANCHOR_ATTR = 'data-gym';

export function mountMockPage(container: ShadowRoot | Element, html: string): MountedPage {
  container.innerHTML = html;
  const anchors = new Map<string, Element>();
  for (const el of Array.from(container.querySelectorAll(`[${ANCHOR_ATTR}]`))) {
    const name = el.getAttribute(ANCHOR_ATTR)!;
    if (anchors.has(name)) throw new Error(`mock page: duplicate anchor "${name}"`);
    anchors.set(name, el);
    el.removeAttribute(ANCHOR_ATTR);
  }
  return { root: container, anchors };
}
