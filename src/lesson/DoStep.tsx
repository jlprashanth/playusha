import { lazy, Suspense, useState } from 'react';
import type { Bi, DoChoose, DoFix, DoStep as DoStepData, DoWrite } from '../content/types';
import { useLang } from '../i18n/LanguageContext';
import { RichText } from '../i18n/RichText';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { CodeBlock } from '../ui/CodeBlock';
import { Icon } from '../ui/Icon';
import { TextArea } from '../ui/TextArea';
import { Loading } from '../ui/Loading';
import { HintLadder } from './HintLadder';
import { checkCode } from './validate';
import { strings } from '../i18n/strings';

// The locator gym (engine, mock pages, styles) is only fetched for locate steps.
const LocateTask = lazy(() => import('../gym/LocateTask').then((m) => ({ default: m.LocateTask })));

interface Props {
  step: DoStepData;
  done: boolean;
  onDone: () => void;
}

export function DoStep({ step, done, onDone }: Props) {
  const { t } = useLang();
  return (
    <div className="stack">
      <RichText text={t(step.prompt)} className="t-title-large prompt" />
      {step.task === 'locate' ? (
        <Suspense fallback={<Loading />}>
          <LocateTask step={step} done={done} onDone={onDone} />
        </Suspense>
      ) : step.task === 'choose' ? (
        <ChooseTask step={step} done={done} onDone={onDone} />
      ) : (
        <CodeTask step={step} done={done} onDone={onDone} />
      )}
    </div>
  );
}

function Feedback({ kind, text }: { kind: 'almost' | 'success'; text: Bi }) {
  const { t } = useLang();
  return (
    <Card
      accent={kind === 'success' ? 'primary' : 'tertiary'}
      className={`feedback feedback--${kind} enter`}
      role="status"
      aria-live="polite"
    >
      {kind === 'success' && <Icon name="check" className="feedback__icon" />}
      <RichText text={t(text)} className="t-body" />
    </Card>
  );
}

function CodeTask({ step, done, onDone }: { step: DoWrite | DoFix; done: boolean; onDone: () => void }) {
  const { ui } = useLang();
  // A fix task whose starting text is prose (a weak interview answer) is edited as prose, not code.
  const answerLang = step.task === 'write' ? step.answerLang : step.buggy.lang === 'text' ? 'text' : 'ts';
  const isProse = answerLang === 'text';
  const initial = step.task === 'fix' ? step.buggy.code : '';
  const [code, setCode] = useState(initial);
  const [passed, setPassed] = useState(done);
  const [almost, setAlmost] = useState<Bi | null>(null);
  const [attempt, setAttempt] = useState(0);

  const onCheck = () => {
    setAttempt((a) => a + 1);
    if (step.task === 'fix' && code.trim() === initial.trim()) {
      setAlmost(isProse ? strings.fixUnchangedProse : strings.fixUnchanged);
      return;
    }
    const r = checkCode(code, step.check);
    if (r.result === 'empty') return;
    if (r.result === 'pass') {
      setAlmost(null);
      setPassed(true);
      onDone();
    } else {
      setAlmost(r.say ?? step.check.otherwise);
    }
  };

  return (
    <>
      {(step.task === 'write' || step.task === 'fix') && step.context && <CodeBlock {...step.context} />}
      <TextArea
        code={!isProse}
        label={step.task === 'fix' ? ui(isProse ? 'editTheAnswer' : 'editTheCode') : ui('yourAnswer')}
        value={code}
        onChange={(v) => {
          setCode(v);
          setAlmost(null);
        }}
        rows={step.task === 'fix' ? (isProse ? 9 : Math.min(14, step.buggy.code.split('\n').length + 1)) : isProse ? 5 : 2}
        placeholder={step.task === 'write' ? step.placeholder : undefined}
        readOnly={passed}
        data-testid="do-editor"
      />
      {!passed && (
        <div className="row row--between">
          {step.task === 'fix' && code !== initial ? (
            <Button variant="text" icon="replay" onClick={() => setCode(initial)}>
              {ui(isProse ? 'resetAnswer' : 'resetCode')}
            </Button>
          ) : (
            <span />
          )}
          <Button onClick={onCheck} disabled={!code.trim()}>
            {ui('check')}
          </Button>
        </div>
      )}
      {/* key forces the entrance animation on each new attempt, so she sees it's a fresh response */}
      {almost && !passed && <Feedback key={attempt} kind="almost" text={almost} />}
      {passed && <Feedback kind="success" text={step.success} />}
      {!passed && <HintLadder hints={step.hints} answerLang={answerLang} typeIt />}
    </>
  );
}

function ChooseTask({ step, done, onDone }: { step: DoChoose; done: boolean; onDone: () => void }) {
  const { t, ui } = useLang();
  const [picked, setPicked] = useState<number | null>(done ? step.options.findIndex((o) => o.correct) : null);
  const passed = picked !== null && step.options[picked].correct;

  const pick = (i: number) => {
    if (passed) return;
    setPicked(i);
    if (step.options[i].correct) onDone();
  };

  return (
    <>
      {step.context && <CodeBlock {...step.context} />}
      <p className="t-label t-muted">{ui('pickOne')}</p>
      <div className="options" role="radiogroup">
        {step.options.map((o, i) => (
          <button
            key={i}
            type="button"
            role="radio"
            aria-checked={picked === i}
            className={`option ${picked === i ? 'is-picked' : ''} ${picked === i && o.correct ? 'is-right' : ''}`}
            onClick={() => pick(i)}
            disabled={passed && picked !== i}
          >
            <span className="option__mark" aria-hidden="true">
              {picked === i && o.correct ? <Icon name="check" size={18} /> : String.fromCharCode(65 + i)}
            </span>
            <RichText text={t(o.label)} as="span" className="t-body" />
          </button>
        ))}
      </div>
      {picked !== null && !passed && (
        <Feedback key={picked} kind="almost" text={step.options[picked].feedback} />
      )}
      {passed && (
        <>
          <Feedback kind="success" text={step.options[picked!].feedback} />
          <RichText text={t(step.success)} className="t-body" />
        </>
      )}
      {!passed && <HintLadder hints={step.hints} typeIt={false} />}
    </>
  );
}
