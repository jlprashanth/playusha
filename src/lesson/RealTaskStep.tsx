import type { RealTaskStep as RealTaskData } from '../content/types';
import { useLang } from '../i18n/LanguageContext';
import { RichText } from '../i18n/RichText';
import type { LessonStatus } from '../storage/db';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { CodeBlock } from '../ui/CodeBlock';
import { Icon } from '../ui/Icon';
import { useIsPhone } from './useIsPhone';

interface Props {
  step: RealTaskData;
  finished: LessonStatus | null;
  hasNextLesson: boolean;
  onFinish: (status: LessonStatus) => void;
  onNextLesson: () => void;
  onBackToLessons: () => void;
}

export function RealTaskStep({ step, finished, hasNextLesson, onFinish, onNextLesson, onBackToLessons }: Props) {
  const { t, ui } = useLang();
  const isPhone = useIsPhone();

  return (
    <div className="stack">
      {isPhone && (
        <Card accent="tertiary" className="row phone-note">
          <Icon name="laptop" />
          <p className="t-body" style={{ flex: 1 }}>
            {ui('onPhone')}
          </p>
        </Card>
      )}
      <RichText text={t(step.intro)} className="t-reading" />

      <ol className="task-steps">
        {step.steps.map((s, i) => (
          <li key={i} className="task-step">
            <span className="task-step__num t-label" aria-hidden="true">
              {i + 1}
            </span>
            <div className="stack task-step__body">
              <RichText text={t(s.text)} className="t-body" />
              {s.command && <CodeBlock code={s.command} lang="bash" copyable />}
              {s.code && <CodeBlock {...s.code} copyable />}
            </div>
          </li>
        ))}
      </ol>

      <Card accent="primary">
        <p className="t-label card__eyebrow">{ui('youShouldSee')}</p>
        <RichText text={t(step.expect)} className="t-body" />
      </Card>

      {step.ifStuck && step.ifStuck.length > 0 && (
        <details className="stuck">
          <summary className="t-label">{ui('ifStuck')}</summary>
          <dl className="stuck__list">
            {step.ifStuck.map((s, i) => (
              <div key={i} className="stuck__item">
                <dt className="t-title">
                  <RichText text={t(s.symptom)} as="span" />
                </dt>
                <dd className="t-body">
                  <RichText text={t(s.fix)} />
                </dd>
              </div>
            ))}
          </dl>
        </details>
      )}

      {!finished ? (
        <Card variant="outlined" className="finish">
          <p className="t-title">{ui('howDoesItFeel')}</p>
          <div className="finish__buttons">
            <Button size="large" icon="check" onClick={() => onFinish('got-it')}>
              {ui('gotIt')}
            </Button>
            <Button size="large" variant="tonal" icon={isPhone ? 'laptop' : 'replay'} onClick={() => onFinish('coming-back')}>
              {isPhone ? ui('saveForLaptop') : ui('comingBack')}
            </Button>
          </div>
        </Card>
      ) : (
        <Card accent="secondary" className="stack enter" data-testid="finished">
          <p className="t-body">{finished === 'got-it' ? ui('finishedGotIt') : ui('finishedComingBack')}</p>
          <div className="row">
            {hasNextLesson && (
              <Button trailingIcon="arrowForward" onClick={onNextLesson}>
                {ui('nextLesson')}
              </Button>
            )}
            <Button variant={hasNextLesson ? 'text' : 'filled'} onClick={onBackToLessons}>
              {ui('backToLessons')}
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
}
