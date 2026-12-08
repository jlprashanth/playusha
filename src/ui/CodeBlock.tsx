import { useEffect, useRef, useState } from 'react';
import { Highlight, Prism, type PrismTheme } from 'prism-react-renderer';
import { Icon } from './Icon';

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
  copyLabel?: string;
  copiedLabel?: string;
  /** Visual tag shown at the top, e.g. "Selenium (Java)". */
  tag?: string;
}

export function CodeBlock({
  code,
  lang = 'ts',
  filename,
  copyable,
  copyLabel = 'Copy',
  copiedLabel = 'Copied',
  tag,
}: CodeBlockProps) {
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
    <figure className={`code code--${lang}`}>
      {header && (
        <figcaption className="code__header">
          <span className="code__name t-label-medium">
            {tag && <span className="code__tag">{tag}</span>}
            {filename}
            {!filename && !tag && lang === 'bash' && 'Terminal'}
          </span>
          {copyable && (
            <button type="button" className="code__copy t-label" onClick={onCopy} aria-live="polite">
              <Icon name={copied ? 'check' : 'copy'} size={18} />
              {copied ? copiedLabel : copyLabel}
            </button>
          )}
        </figcaption>
      )}
      <Highlight code={code.replace(/\n$/, '')} language={PRISM_LANG[lang]} theme={tokenTheme}>
        {({ tokens, getLineProps, getTokenProps }) => (
          <pre className="code__pre" tabIndex={0}>
            {tokens.map((line, i) => (
              <div key={i} {...getLineProps({ line })}>
                {lang === 'bash' && <span className="code__prompt" aria-hidden="true">$ </span>}
                {line.map((token, key) => (
                  <span key={key} {...getTokenProps({ token })} />
                ))}
              </div>
            ))}
          </pre>
        )}
      </Highlight>
    </figure>
  );
}
