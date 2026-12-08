import { useState } from 'react';
import type { SayItBackStep as SayItBackData } from '../content/types';
import { useLang } from '../i18n/LanguageContext';
import { RichText } from '../i18n/RichText';
import { saveAnswer } from '../storage/db';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { FilterChip } from '../ui/FilterChip';
import { TextArea } from '../ui/TextArea';
import { PastAnswer } from './PastAnswer';

interface Props {
  step: SayItBackData;
  lessonId: string;
  current?: string;
  previous?: string;
  onDone: () => void;
}

/**
 * Free text in her own words. The model answer appears only after she submits.
 * Never auto-graded: the key ideas are a self-check she ticks herself, and the
 * ticks are not stored.
 */
export function SayItBackStep({ step, lessonId, current, previous, onDone }: Props) {
  const { t, ui } = useLang();
  const [text, setText] = useState(current ?? '');
  const [savedText, setSavedText] = useState(current ?? '');
  const [submitted, setSubmitted] = useState(current !== undefined);
  const [ticked, setTicked] = useState<boolean[]>(() => step.keyIdeas.map(() => false));
  const [emptyTried, setEmptyTried] = useState(false);

  const save = async () => {
    if (!text.trim()) {
      setEmptyTried(true);
      return;
    }
    await saveAnswer(lessonId, 'sayItBack', text.trim());
    setSavedText(text);
    if (!submitted) {
      setSubmitted(true);
      onDone();
    }
  };

  return (
    <div className="stack">
      <RichText text={t(step.prompt)} className="t-title-large prompt" />
      <p className="t-body-medium t-muted">{ui('sayItBackIntro')}</p>
      {previous && !submitted && <PastAnswer text={previous} />}
      <TextArea
        label={ui('yourWords')}
        value={text}
        onChange={(v) => {
          setText(v);
          if (v.trim()) setEmptyTried(false);
        }}
        placeholder={step.starter ? t(step.starter) : undefined}
        rows={5}
        supporting={emptyTried ? ui('writeSomethingFirst') : undefined}
        data-testid="say-editor"
      />
      {(!submitted || text !== savedText) && (
        <div className="row row--end">
          <Button onClick={save}>{submitted ? ui('saveMyWords') : ui('submit')}</Button>
        </div>
      )}

      {submitted && (
        <div className="stack enter" data-testid="model-answer">
          <Card accent="primary">
            <p className="t-label card__eyebrow">{ui('oneWayToSayIt')}</p>
            <RichText text={t(step.modelAnswer)} className="t-reading" />
          </Card>
          <p className="t-body-medium">{ui('keyIdeasIntro')}</p>
          <div className="chips">
            {step.keyIdeas.map((idea, i) => (
              <FilterChip
                key={i}
                selected={ticked[i]}
                onToggle={() => setTicked((arr) => arr.map((v, j) => (j === i ? !v : v)))}
              >
                <RichText text={t(idea)} as="span" />
              </FilterChip>
            ))}
          </div>
          <p className="t-body-medium t-muted">{ui('keyIdeasNote')}</p>
        </div>
      )}
    </div>
  );
}
