import { useLayoutEffect, useRef, type ReactNode } from 'react';

/**
 * Text that stays on one line: if it is wider than its container, its font
 * shrinks until it fits. Text that already fits keeps its CSS size.
 */
export function FitLine({ className = '', children }: { className?: string; children: ReactNode }) {
  const ref = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = ref.current!;
    const fit = () => {
      el.style.fontSize = '';
      const { clientWidth, scrollWidth } = el;
      if (scrollWidth <= clientWidth) return;
      const size = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = `${Math.floor(((size * clientWidth) / scrollWidth) * 10) / 10}px`;
    };
    fit();
    // The width changes again when the web font replaces the fallback.
    document.fonts.addEventListener('loadingdone', fit);
    window.addEventListener('resize', fit);
    return () => {
      document.fonts.removeEventListener('loadingdone', fit);
      window.removeEventListener('resize', fit);
    };
  }, [children]);

  return (
    <span ref={ref} className={`fit-line ${className}`}>
      {children}
    </span>
  );
}
