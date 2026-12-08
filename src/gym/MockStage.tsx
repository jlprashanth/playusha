import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { MockPage } from '../content/types';
import { mountMockPage, type MountedPage } from './engine';

/**
 * Renders a mock page in an isolated shadow root and draws numbered
 * outlines over whatever a locator matched.
 *
 * Isolation: the app's CSS cannot reach into the shadow root, and the page's
 * CSS is applied as a constructable stylesheet (so there is no <style>
 * element a CSS locator could match). `:host { all: initial }` stops
 * inherited app styles leaking in. The page is a picture: taps do nothing,
 * so nothing she does can change what a locator matches.
 *
 * The outlines live OUTSIDE the shadow root, in an overlay, so they can
 * never be matched by a locator either.
 */

export type HighlightTone = 'match' | 'strict' | 'extra';
export interface Highlight {
  el: Element;
  n: number;
  tone: HighlightTone;
}

const BASE_CSS = `
:host { all: initial; display: block; }
*, *::before, *::after { box-sizing: border-box; pointer-events: none !important; user-select: none; -webkit-user-select: none; }
`;

interface Box {
  n: number;
  tone: HighlightTone;
  top: number;
  left: number;
  width: number;
  height: number;
}

interface Props {
  page: MockPage;
  highlights: Highlight[];
  /** Number of a highlight to pulse (e.g. tapped in the strict-mode list). Changes to `flashKey` replay it. */
  flash?: { n: number; key: number } | null;
  onMount: (mounted: MountedPage) => void;
  label: string;
}

export function MockStage({ page, highlights, flash, onMount, label }: Props) {
  const scroller = useRef<HTMLDivElement>(null);
  const host = useRef<HTMLDivElement>(null);
  const [boxes, setBoxes] = useState<Box[]>([]);
  const onMountRef = useRef(onMount);
  onMountRef.current = onMount;

  // Mount the page in a shadow root (once per page)
  useLayoutEffect(() => {
    const el = host.current!;
    const shadow = el.shadowRoot ?? el.attachShadow({ mode: 'open' });
    const base = new CSSStyleSheet();
    base.replaceSync(BASE_CSS);
    const sheet = new CSSStyleSheet();
    sheet.replaceSync(page.css);
    shadow.adoptedStyleSheets = [base, sheet];
    onMountRef.current(mountMockPage(shadow, page.html));
  }, [page]);

  // Measure the outlines, and keep them in place as things load and resize
  useLayoutEffect(() => {
    const sc = scroller.current!;
    const measure = () => {
      const origin = sc.getBoundingClientRect();
      setBoxes(
        highlights.map(({ el, n, tone }) => {
          const r = el.getBoundingClientRect();
          return {
            n,
            tone,
            top: r.top - origin.top + sc.scrollTop,
            left: r.left - origin.left + sc.scrollLeft,
            width: r.width,
            height: r.height,
          };
        }),
      );
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(sc);
    ro.observe(host.current!);
    window.addEventListener('resize', measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [highlights]);

  // Bring the first match into view inside the stage
  useEffect(() => {
    const sc = scroller.current;
    const first = boxes[0];
    if (!sc || !first) return;
    const outOfView =
      first.top < sc.scrollTop || first.top + first.height > sc.scrollTop + sc.clientHeight ||
      first.left < sc.scrollLeft || first.left + first.width > sc.scrollLeft + sc.clientWidth;
    if (outOfView)
      sc.scrollTo({ top: Math.max(0, first.top - 24), left: Math.max(0, first.left - 24), behavior: 'smooth' });
    // only when a new set of highlights arrives
  }, [highlights]);

  // A tapped line scrolls its element into view
  useEffect(() => {
    if (!flash) return;
    const sc = scroller.current;
    const box = boxes.find((b) => b.n === flash.n);
    if (sc && box) sc.scrollTo({ top: Math.max(0, box.top - 40), left: Math.max(0, box.left - 24), behavior: 'smooth' });
  }, [flash]);

  return (
    <figure className="stage" aria-label={label}>
      <figcaption className="stage__bar t-label-medium">
        <span className="stage__dots" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
        <span className="stage__title">{page.title.en}</span>
      </figcaption>
      <div className="stage__scroller" ref={scroller} data-testid="gym-stage">
        <div ref={host} className="stage__host" />
        <div className="stage__overlay" aria-hidden="true">
          {boxes.map((b) => (
            <div
              key={`${b.n}-${flash && flash.n === b.n ? flash.key : 0}`}
              className={`stage__box stage__box--${b.tone}${flash && flash.n === b.n ? ' is-flashing' : ''}`}
              style={{ top: b.top, left: b.left, width: b.width, height: b.height }}
              data-testid="gym-highlight"
            >
              <span className="stage__badge">{b.n}</span>
            </div>
          ))}
        </div>
      </div>
    </figure>
  );
}
