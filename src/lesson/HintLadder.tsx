import { useState } from 'react';
import type { Hints } from '../content/types';
import { useLang } from '../i18n/LanguageContext';
import { RichText } from '../i18n/RichText';
import { Button } from '../ui/Button';
import { CodeBlock } from '../ui/CodeBlock';
import { Icon } from '../ui/Icon';

/**
 * Graduated hints: a nudge, then a bigger hint, then the answer with its explanation.
 * Nothing about hint use is recorded or shown anywhere.
 * The answer has no copy button: she types it herself.
 */
export function HintLadder({
  hints,
  answerLang,
  typeIt,
  minLevel = 0,
}: {
  hints: Hints;
  answerLang?: 'ts' | 'bash' | 'text';
  typeIt: boolean;
  /** Open the ladder at least this far (the locator gym opens the nudge when nothing matched). */
  minLevel?: number;
}) {
  const { t, ui } = useLang();
  const [clicked, setLevel] = useState(0);
  const level = Math.max(clicked, minLevel);
  const [nudge, bigger, answer] = hints;
  const nextLabel = level === 0 ? ui('needHint') : level === 1 ? ui('biggerHint') : ui('showAnswer');

  return (
    <div className="hints">
      {level >= 1 && (
        <div className="hint enter">
          <p className="hint__title t-label">
            <Icon name="lightbulb" size={18} /> {ui('hint')}
          </p>
          <RichText text={t(nudge)} className="t-body" />
        </div>
      )}
      {level >= 2 && (
        <div className="hint enter">
          <p className="hint__title t-label">
            <Icon name="lightbulb" size={18} /> {ui('biggerHintTitle')}
          </p>
          <RichText text={t(bigger)} className="t-body" />
        </div>
      )}
      {level >= 3 && (
        <div className="hint hint--answer enter" data-testid="hint-answer">
          <p className="hint__title t-label">{ui('theAnswer')}</p>
          {answer.code && <CodeBlock code={answer.code} lang={answerLang ?? 'ts'} wrap={answerLang === 'text'} />}
          {answer.text && <RichText text={t(answer.text)} className="t-body" />}
          <RichText text={t(answer.why)} className="t-body" />
          {typeIt && <p className="t-body-medium hint__note">{ui('typeItYourself')}</p>}
        </div>
      )}
      {level < 3 && (
        <div>
          <Button variant="text" icon="lightbulb" onClick={() => setLevel(level + 1)}>
            {nextLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
