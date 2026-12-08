import { useId, type TextareaHTMLAttributes } from 'react';

interface TextAreaProps extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'onChange'> {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Code mode: monospace, and switches off iOS autocorrect / smart punctuation. */
  code?: boolean;
  supporting?: string;
}

export function TextArea({ label, value, onChange, code, supporting, rows, className, ...rest }: TextAreaProps) {
  const id = useId();
  const codeProps = code
    ? { autoCapitalize: 'off', autoCorrect: 'off', spellCheck: false, autoComplete: 'off' as const }
    : { autoCapitalize: 'sentences', spellCheck: true };
  return (
    <div className={`field ${code ? 'field--code' : ''} ${className ?? ''}`}>
      <label htmlFor={id} className="field__label t-label">
        {label}
      </label>
      <textarea
        id={id}
        className="field__input"
        value={value}
        rows={rows ?? (code ? 3 : 4)}
        onChange={(e) => onChange(e.target.value)}
        {...codeProps}
        {...rest}
      />
      {supporting && <div className="field__supporting t-body-medium">{supporting}</div>}
    </div>
  );
}
