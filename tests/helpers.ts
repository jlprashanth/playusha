import { JSDOM } from 'jsdom';
import { mockPages } from '../src/content/gym/pages';
import type { MockPageId } from '../src/content/types';
import { mountMockPage } from '../src/gym/engine/mount';

/** Mounts a mock page in jsdom, the way the content checker does. */
export function mountInJsdom(id: MockPageId) {
  const dom = new JSDOM(`<!doctype html><html><head><style>${mockPages[id].css}</style></head><body></body></html>`);
  return mountMockPage(dom.window.document.body, mockPages[id].html);
}
