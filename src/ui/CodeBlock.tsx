import { useEffect, useRef, useState } from 'react';
import { Highlight, Prism, type PrismTheme } from 'prism-react-renderer';
import { Icon } from './Icon';
import { useLang } from '../i18n/LanguageContext';

// prism-react-renderer ships TypeScript but not Java; add a small Java grammar.
const P = Prism as unknown as {
  languages: Record<string, unknown> & { extend: (base: string, def: object) => unknown };
};
if (!P.languages.java) {
  P.languages.java = P.languages.extend('clike', {
    keyword:
      /\b(?:abstract|boolean|break|case|catch|class|continue|default|do|double|else|extends|final|finally|for|if|implements|import|instanceof|int|interface|long|new|null|package|private|protected|public|return|static|super|switch|this|throw|throws|try|void|while|var)\b/,
    'class-name': /\b[A-Z]\w*\b/,
    annotation: { pattern: /@\w+/, alias: 'punctuation' },
  });
}

/** Theme expressed in design tokens, so it follows light/dark automatically. */
const tokenTheme: PrismTheme = {
  plain: { color: 'var(--pl-code-on-surface)', backgroundColor: 'transparent' },
  styles: [
    { types: ['comment', 'prolog', 'doctype', 'cdata'], style: { color: 'var(--pl-code-comment)', fontStyle: 'italic' } },
    { types: ['keyword', 'builtin', 'important', 'annotation'], style: { color: 'var(--pl-code-keyword)' } },
    { types: ['string', 'char', 'attr-value', 'regex', 'template-string'], style: { color: 'var(--pl-code-string)' } },
    { types: ['function', 'method'], style: { color: 'var(--pl-code-function)' } },
    { types: ['number', 'boolean', 'constant'], style: { color: 'var(--pl-code-number)' } },
    { types: ['punctuation', 'operator'], style: { color: 'var(--pl-code-punctuation)' } },
    { types: ['class-name'], style: { color: 'var(--pl-code-function)' } },
  ],
};

const PRISM_LANG: Record<string, string> = { ts: 'tsx', java: 'java', bash: 'plain', text: 'plain' };

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older iOS / non-secure contexts
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  }
}

interface CodeBlockProps {
  code: string;
  lang?: 'ts' | 'java' | 'bash' | 'text';
  filename?: string;
  /** Show a copy button. Real-task commands and files always have one. */
  copyable?: boolean;
  /** Visual tag shown at the top, e.g. "Selenium (Java)". */
  tag?: string;
  /** Wrap long lines (hanging indent) instead of scrolling sideways. */
  wrap?: boolean;
}

export function CodeBlock({
  code,
  lang = 'ts',
  filename,
  copyable,
  tag,
  wrap,
}: CodeBlockProps) {
  const { ui } = useLang();
  const [copied, setCopied] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const onCopy = async () => {
    if (await copyText(code)) {
      setCopied(true);
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const header = filename || tag || copyable;
  return (
    <figure className={`code code--${lang}${wrap ? ' code--wrap' : ''}`}>
      {header && (
        <figcaption className="code__header">
          <span className="code__name t-label-medium">
            {tag && <span className="code__tag">{tag}</span>}
            {filename}
            {!filename && !tag && lang === 'bash' && ui('terminal')}
          </span>
          {copyable && (
            <button type="button" className="code__copy t-label" onClick={onCopy} aria-live="polite">
              <Icon name={copied ? 'check' : 'copy'} size={18} />
              {copied ? ui('copied') : ui('copy')}
            </button>
          )}
        </figcaption>
      )}
      <Highlight code={code.replace(/\n$/, '')} language={PRISM_LANG[lang]} theme={tokenTheme}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className="code__pre" tabIndex={0}>
            {tokens.map((line, i) => {
              // In wrap mode the line's own indent becomes padding, so wrapped
              // continuation lines hang 2ch deeper than the line they belong to.
              let indent = 0;
              let shown = line;
              if (wrap) {
                const lead = line.map((t) => t.content).join('').match(/^ */)?.[0].length ?? 0;
                indent = lead;
                let drop = lead;
                shown = line
                  .map((t) => {
                    const cut = Math.min(drop, t.content.length - t.content.trimStart().length);
                    drop -= cut;
                    return { ...t, content: t.content.slice(cut) };
                  })
                  .filter((t) => t.content !== '');
              }
              const lineProps = getLineProps({ line });
              return (
                <div
                  key={i}
                  {...lineProps}
                  style={wrap ? { ...lineProps.style, paddingLeft: `${indent + 2}ch`, textIndent: '-2ch' } : lineProps.style}
                >
                  {lang === 'bash' && <span className="code__prompt" aria-hidden="true">$ </span>}
                  {shown.map((token, key) => (
                    <span key={key} {...getTokenProps({ token })} />
                  ))}
                </div>
              );
            })}
          </pre>
        )}
      </Highlight>
    </figure>
  );
}
