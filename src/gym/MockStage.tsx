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
  // Boxes, with the highlight set they were measured for
  const [measured, setMeasured] = useState<{ of: Highlight[]; boxes: Box[] }>({ of: [], boxes: [] });
  const boxes = measured.boxes;
  const scrolledFor = useRef<Highlight[] | null>(null);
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
      setMeasured({
        of: highlights,
        boxes: highlights.map(({ el, n, tone }) => {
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
      });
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

  // Bring the matches into view inside the stage: all of them when they fit
  // together (so a strict-mode count is visible at a glance), else the first.
  useEffect(() => {
    const sc = scroller.current;
    if (!sc || !boxes.length || scrolledFor.current === measured.of) return;
    scrolledFor.current = measured.of;
    const pad = 16;
    const union = boxes.reduce(
      (u, b) => ({
        top: Math.min(u.top, b.top),
        left: Math.min(u.left, b.left),
        bottom: Math.max(u.bottom, b.top + b.height),
        right: Math.max(u.right, b.left + b.width),
      }),
      { top: Infinity, left: Infinity, bottom: -Infinity, right: -Infinity },
    );
    const fits =
      union.bottom - union.top + 2 * pad <= sc.clientHeight && union.right - union.left + 2 * pad <= sc.clientWidth;
    const first = boxes[0];
    const want = fits
      ? union
      : { top: first.top, left: first.left, bottom: first.top + first.height, right: first.left + first.width };
    const inView =
      want.top >= sc.scrollTop && want.bottom <= sc.scrollTop + sc.clientHeight &&
      want.left >= sc.scrollLeft && want.right <= sc.scrollLeft + sc.clientWidth;
    if (inView) return;
    const centre = (lo: number, hi: number, size: number) => Math.max(0, (lo + hi) / 2 - size / 2);
    sc.scrollTo({
      top: fits ? centre(want.top, want.bottom, sc.clientHeight) : Math.max(0, want.top - pad * 2),
      left: fits ? centre(want.left, want.right, sc.clientWidth) : Math.max(0, want.left - pad * 2),
      behavior: 'smooth',
    });
  }, [measured, boxes]);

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
