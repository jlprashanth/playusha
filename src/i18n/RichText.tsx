import { Fragment, type ReactNode } from 'react';

/**
 * Renders the tiny markup allowed in content strings: `code` and **bold**.
 * Blank lines split paragraphs. No HTML is ever injected.
 */
export function RichText({ text, className, as: Tag = 'div' }: { text: string; className?: string; as?: 'div' | 'span' }) {
  const paragraphs = text.split(/\n\s*\n/);
  if (Tag === 'span') return <span className={`rich ${className ?? ''}`}>{inline(text)}</span>;
  return (
    <div className={`rich ${className ?? ''}`}>
      {paragraphs.map((p, i) => (
        <p key={i}>{inline(p)}</p>
      ))}
    </div>
  );
}

function inline(text: string): ReactNode[] {
  // Split on `code` first so ** inside code is left alone.
  return text.split(/(`[^`]+`)/g).map((part, i) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length > 1) {
      const code = part.slice(1, -1);
      // Short snippets stay on one line; long ones may wrap so they never overflow a phone screen.
      return (
        <code key={i} className={code.length <= 26 ? 'nowrap' : undefined}>
          {code}
        </code>
      );
    }
    return (
      <Fragment key={i}>
        {part.split(/(\*\*[^*]+\*\*)/g).map((seg, j) =>
          seg.startsWith('**') && seg.endsWith('**') && seg.length > 4 ? (
            <strong key={j}>{seg.slice(2, -2)}</strong>
          ) : (
            <Fragment key={j}>{seg}</Fragment>
          ),
        )}
      </Fragment>
    );
  });
}
