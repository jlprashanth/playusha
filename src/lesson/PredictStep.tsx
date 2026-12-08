import { useState } from 'react';
import type { PredictStep as PredictStepData } from '../content/types';
import { useLang } from '../i18n/LanguageContext';
import { RichText } from '../i18n/RichText';
import { saveAnswer } from '../storage/db';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { CodeBlock } from '../ui/CodeBlock';
import { TextArea } from '../ui/TextArea';
import { PastAnswer } from './PastAnswer';

interface Props {
  step: PredictStepData;
  lessonId: string;
  /** Her answer from this pass, if she resumed after already submitting. */
  current?: string;
  /** Her answer from a previous pass. */
  previous?: string;
  onDone: () => void;
}

/**
 * She commits to a guess in her own words BEFORE anything is explained.
 * The reveal stays hidden until she submits.
 */
export function PredictStep({ step, lessonId, current, previous, onDone }: Props) {
  const { t, ui } = useLang();
  const [text, setText] = useState(current ?? '');
  const [submitted, setSubmitted] = useState(current !== undefined);
  const [showNudge, setShowNudge] = useState(false);
  const [emptyTried, setEmptyTried] = useState(false);

  const submit = async () => {
    if (!text.trim()) {
      setEmptyTried(true);
      return;
    }
    await saveAnswer(lessonId, 'predict', text.trim());
    setSubmitted(true);
    onDone();
  };

  return (
    <div className="stack">
      <p className="t-body-medium t-muted">{ui('predictIntro')}</p>
      <RichText text={t(step.question)} className="t-title-large prompt" />
      {step.code && <CodeBlock {...step.code} />}

      {previous && !submitted && <PastAnswer text={previous} />}

      {!submitted && (
        <>
          <TextArea
            label={ui('yourPrediction')}
            value={text}
            onChange={(v) => {
              setText(v);
              if (v.trim()) setEmptyTried(false);
            }}
            rows={4}
            supporting={emptyTried ? ui('writeSomethingFirst') : undefined}
          />
          <div className="row row--between">
            {step.nudge ? (
              <Button variant="text" icon="lightbulb" onClick={() => setShowNudge((s) => !s)}>
                {ui('stuckGuessing')}
              </Button>
            ) : (
              <span />
            )}
            <Button onClick={submit}>{ui('lockInGuess')}</Button>
          </div>
          {showNudge && step.nudge && (
            <div className="hint enter">
              <RichText text={t(step.nudge)} className="t-body" />
            </div>
          )}
        </>
      )}

      {submitted && (
        <div className="stack enter" data-testid="predict-reveal">
          <Card variant="outlined">
            <p className="t-label t-muted">{ui('youWrote')}</p>
            <p className="t-body user-text">{text}</p>
          </Card>
          <Card accent="primary">
            <p className="t-label card__eyebrow">{ui('whatActuallyHappens')}</p>
            <RichText text={t(step.reveal)} className="t-reading" />
          </Card>
          <p className="t-body-medium t-muted">{ui('compareNote')}</p>
        </div>
      )}
    </div>
  );
}
