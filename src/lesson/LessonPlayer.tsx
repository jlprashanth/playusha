import { useCallback, useEffect, useState } from 'react';
import { loadLesson } from '../content/curriculum';
import type { Lesson, LessonRef, Module } from '../content/types';
import { useLang } from '../i18n/LanguageContext';
import { LanguageToggle } from '../i18n/LanguageToggle';
import { getAnswer, getResumeStep, setResumeStep, type LessonStatus } from '../storage/db';
import { useProgress } from '../storage/ProgressContext';
import { Button } from '../ui/Button';
import { TopAppBar } from '../ui/TopAppBar';
import { DoStep } from './DoStep';
import { PredictStep } from './PredictStep';
import { RealTaskStep } from './RealTaskStep';
import { SayItBackStep } from './SayItBackStep';
import { ShowStep } from './ShowStep';
import { StepHeader } from './StepHeader';
import { StepIndicator } from './StepIndicator';

interface Props {
  module: Module;
  lesson: LessonRef;
  lessonIndex: number;
  onExit: () => void;
  onOpenLesson: (lessonId: string) => void;
}

interface Loaded {
  /** The lesson's steps, fetched on demand. */
  loop: Lesson['loop'];
  step: number;
  done: boolean[];
  secondPass: boolean;
  predict: { current?: string; previous?: string };
  say: { current?: string; previous?: string };
}

const PREDICT = 1;
const SAY = 3;

/**
 * Runs one lesson through the fixed loop: Show → Predict → Do → Say it back → Real task.
 * Steps after the current one stay locked until she has produced something in it.
 * Going back is always allowed. All five steps stay mounted so her work survives Back/Next.
 */
export function LessonPlayer({ module, lesson, lessonIndex, onExit, onOpenLesson }: Props) {
  const { t, ui } = useLang();
  const { progress, setStatus } = useProgress();
  const [state, setState] = useState<Loaded | null>(null);
  const [finished, setFinished] = useState<LessonStatus | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;
    setState(null);
    setFinished(null);
    setLoadFailed(false);
    (async () => {
      const [loaded, resume, predictSaved, saySaved] = await Promise.all([
        loadLesson(lesson).catch(() => null),
        getResumeStep(lesson.id),
        getAnswer(lesson.id, 'predict'),
        getAnswer(lesson.id, 'sayItBack'),
      ]);
      if (cancelled) return;
      if (!loaded) {
        setLoadFailed(true);
        return;
      }
      const step = resume && resume > 0 && resume < 5 ? resume : 0;
      const split = (saved: string | undefined, idx: number) =>
        step > idx ? { current: saved } : { previous: saved };
      setState({
        loop: loaded.loop,
        step,
        done: [true, step > PREDICT, step > 2, step > SAY, false],
        secondPass: step === 0 && progress[lesson.id] !== undefined,
        predict: split(predictSaved?.text, PREDICT),
        say: split(saySaved?.text, SAY),
      });
    })();
    return () => {
      cancelled = true;
    };
    // progress is read once per lesson open; later status changes shouldn't reset the lesson
  }, [lesson, attempt]);

  const goTo = useCallback(
    (i: number) => {
      setState((s) => (s ? { ...s, step: i } : s));
      void setResumeStep(lesson.id, i);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [lesson.id],
  );

  const markDone = useCallback((i: number) => {
    setState((s) => (s ? { ...s, done: s.done.map((d, j) => (j === i ? true : d)) } : s));
  }, []);

  const finish = async (status: LessonStatus) => {
    await setStatus(lesson.id, status);
    await setResumeStep(lesson.id, 0); // next visit is a fresh pass
    markDone(4);
    setFinished(status);
  };

  const nextLesson = module.lessons[lessonIndex + 1];
  
  return (
    <>
      <TopAppBar
        onBack={onExit}
        backLabel={ui('backToLessons')}
        title={`${ui('moduleN', module.number)} · ${ui('lessonN', lessonIndex + 1)}`}
        trailing={<LanguageToggle />}
      />
      <main className="page lesson">
        <h1 className="t-headline lesson__title">{t(lesson.title)}</h1>
        {loadFailed && (
          <div className="stack">
            <p className="t-body" role="status">
              {ui('lessonLoadFailed')}
            </p>
            <div>
              <Button variant="outlined" onClick={() => setAttempt((n) => n + 1)}>
                {ui('tryAgain')}
              </Button>
            </div>
          </div>
        )}
        {state && (
          <>
            <StepIndicator current={state.step} done={state.done} />
            {state.secondPass && state.step === 0 && (
              <p className="second-pass t-body enter">{ui('secondPass')}</p>
            )}

            <section className="step-card" hidden={state.step !== 0} aria-label={ui('stepShow')}>
              <StepHeader kind="show" index={0} />
              <ShowStep step={state.loop[0]} />
            </section>

            <section className="step-card" hidden={state.step !== 1} aria-label={ui('stepPredict')}>
              <StepHeader kind="predict" index={1} />
              <PredictStep
                step={state.loop[1]}
                lessonId={lesson.id}
                current={state.predict.current}
                previous={state.predict.previous}
                onDone={() => markDone(PREDICT)}
              />
            </section>

            <section className="step-card" hidden={state.step !== 2} aria-label={ui('stepDo')}>
              <StepHeader kind="do" index={2} />
              <DoStep step={state.loop[2]} done={state.done[2]} onDone={() => markDone(2)} />
            </section>

            <section className="step-card" hidden={state.step !== 3} aria-label={ui('stepSayItBack')}>
              <StepHeader kind="sayItBack" index={3} />
              <SayItBackStep
                step={state.loop[3]}
                lessonId={lesson.id}
                current={state.say.current}
                previous={state.say.previous}
                onDone={() => markDone(SAY)}
              />
            </section>

            <section className="step-card" hidden={state.step !== 4} aria-label={ui('stepRealTask')}>
              <StepHeader kind="realTask" index={4} />
              <RealTaskStep
                step={state.loop[4]}
                finished={finished}
                hasNextLesson={!!nextLesson}
                onFinish={finish}
                onNextLesson={() => nextLesson && onOpenLesson(nextLesson.id)}
                onBackToLessons={onExit}
              />
            </section>

            <nav className="lesson-nav">
              {state.step > 0 ? (
                <Button variant="outlined" icon="arrowBack" onClick={() => goTo(state.step - 1)}>
                  {ui('back')}
                </Button>
              ) : (
                <span />
              )}
              {state.step < 4 && (
                <Button
                  trailingIcon="arrowForward"
                  disabled={!state.done[state.step]}
                  onClick={() => goTo(state.step + 1)}
                  data-testid="next"
                >
                  {ui('next')}
                </Button>
              )}
            </nav>
          </>
        )}
      </main>
    </>
  );
}
