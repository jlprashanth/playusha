import { useCallback, useMemo, useRef, useState } from 'react';
import { mockPages } from '../content/gym/pages';
import type { Bi, DoLocate } from '../content/types';
import { useLang } from '../i18n/LanguageContext';
import { RichText } from '../i18n/RichText';
import { HintLadder } from '../lesson/HintLadder';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { Icon } from '../ui/Icon';
import { TextArea } from '../ui/TextArea';
import { evaluateLocator, judge, strictModeError, STRICT_LIST_MAX, type MountedPage, type Verdict } from './engine';
import { MockStage, type Highlight } from './MockStage';
import './gym.css';

interface Props {
  step: DoLocate;
  done: boolean;
  onDone: () => void;
}

type Outcome =
  | { kind: 'input-error'; message: Bi; line: string; column: number; attempt: number }
  | { kind: 'judged'; verdict: Verdict; matches: Element[]; locatorText: string; attempt: number };

/**
 * The locator gym: she types a Playwright locator, it runs against the mock
 * page, and she sees what it matched. Judged only on WHAT IT MATCHED.
 * Evaluates on submit (Check, or Enter), like every other Do step.
 */
export function LocateTask({ step, done, onDone }: Props) {
  const { t, ui } = useLang();
  const page = mockPages[step.page];
  const mounted = useRef<MountedPage | null>(null);
  const [input, setInput] = useState('');
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [passed, setPassed] = useState(done);
  const [hintFloor, setHintFloor] = useState(0);
  const [flash, setFlash] = useState<{ n: number; key: number } | null>(null);

  const onMount = useCallback((m: MountedPage) => {
    mounted.current = m;
  }, []);

  const check = () => {
    const m = mounted.current;
    if (!m || !input.trim()) return;
    const attempt = (outcome?.attempt ?? 0) + 1;
    setFlash(null);
    const ev = evaluateLocator(m.root, input);
    if (!ev.ok) {
      const before = input.slice(0, ev.start);
      const lineStart = before.lastIndexOf('\n') + 1;
      const lineEnd = input.indexOf('\n', ev.start);
      setOutcome({
        kind: 'input-error',
        message: ev.message,
        line: input.slice(lineStart, lineEnd === -1 ? undefined : lineEnd),
        column: ev.start - lineStart,
        attempt,
      });
      return;
    }
    const targets = step.target.map((name) => m.anchors.get(name)!);
    const verdict = judge({ root: m.root, locator: ev.locator, matches: ev.resolution.matches, targets, use: step.use });
    setOutcome({ kind: 'judged', verdict, matches: ev.resolution.matches, locatorText: ev.text, attempt });
    if (verdict.kind === 'none') setHintFloor((f) => Math.max(f, 1));
    if (verdict.kind === 'pass' && !passed) {
      setPassed(true);
      onDone();
    }
  };

  const highlights = useMemo<Highlight[]>(() => {
    if (outcome?.kind !== 'judged') return [];
    const { verdict, matches } = outcome;
    const extras = verdict.kind === 'count-off' ? new Set(verdict.extras) : null;
    const strict = step.use === 'act' && matches.length > 1;
    return matches.map((el, i) => ({
      el,
      n: i + 1,
      tone: extras?.has(el) ? 'extra' : strict ? 'strict' : verdict.kind === 'pass' ? 'match' : step.use === 'act' ? 'strict' : 'match',
    }));
  }, [outcome, step.use]);

  const strictText =
    outcome?.kind === 'judged' && step.use === 'act' && outcome.matches.length > 1
      ? strictModeError(outcome.locatorText, outcome.matches)
      : null;

  const usage =
    step.use === 'act' ? (
      <>
        await <span className="gym-usage__slot">{ui('gymYourLocator').toLowerCase()}</span>.click()
      </>
    ) : (
      <>
        await expect(<span className="gym-usage__slot">{ui('gymYourLocator').toLowerCase()}</span>).toHaveCount(
        {step.target.length})
      </>
    );

  return (
    <div className="gym stack">
      <p className="gym-honesty t-body-medium" data-testid="gym-honesty">
        <Icon name="help" size={18} />
        <span>{ui('gymHonesty')}</span>
      </p>

      <div className="gym-usage">
        <span className="t-label-medium t-muted">{ui('gymUsedAs')}</span>
        <code className="gym-usage__code">{usage}</code>
      </div>

      <MockStage page={page} highlights={highlights} flash={flash} onMount={onMount} label={ui('gymPage')} />

      <form
        className="stack gym-form"
        onSubmit={(e) => {
          e.preventDefault();
          check();
        }}
      >
        <TextArea
          code
          label={ui('gymYourLocator')}
          value={input}
          onChange={(v) => setInput(v)}
          rows={2}
          placeholder="page.getByRole(…)"
          enterKeyHint="go"
          data-testid="gym-input"
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              check();
            }
          }}
        />
        <div className="row row--end">
          <Button type="submit" disabled={!input.trim()}>
            {ui('check')}
          </Button>
        </div>
      </form>

      {outcome?.kind === 'input-error' && (
        <Card accent="tertiary" className="feedback feedback--almost enter gym-error" key={outcome.attempt} role="status" aria-live="polite">
          <div className="stack" style={{ gap: 8 }}>
            <pre className="gym-caret" data-testid="gym-caret" aria-hidden="true">
              {outcome.line}
              {'\n'}
              {' '.repeat(Math.max(0, outcome.column))}^
            </pre>
            <RichText text={t(outcome.message)} className="t-body" />
          </div>
        </Card>
      )}

      {strictText && (
        <div className="gym-strict enter" key={`s${outcome?.attempt}`} data-testid="gym-strict">
          <pre className="gym-strict__text">
            {strictText.split('\n').map((line, i) => {
              const n = /^ {4}(\d+)\)/.exec(line)?.[1];
              return n ? (
                <button
                  key={i}
                  type="button"
                  className="gym-strict__line"
                  onClick={() => setFlash({ n: Number(n), key: Date.now() })}
                >
                  {line}
                </button>
              ) : (
                <span key={i} className="gym-strict__head">
                  {line}
                </span>
              );
            })}
          </pre>
          <p className="t-body-medium t-muted">
            {ui('gymTapLine')}
            {outcome?.kind === 'judged' && outcome.matches.length > STRICT_LIST_MAX ? ` ${ui('gymMatchedN', outcome.matches.length)}.` : ''}{' '}
            {ui('gymAkaNote')}
          </p>
        </div>
      )}

      {outcome?.kind === 'judged' && <VerdictCard key={outcome.attempt} verdict={outcome.verdict} success={step.success} />}
      {passed && outcome?.kind !== 'judged' && <VerdictCard verdict={{ kind: 'pass', note: null }} success={step.success} />}
      {passed && <p className="t-body-medium t-muted">{ui('gymKeepExploring')}</p>}

      {!passed && <HintLadder hints={step.hints} answerLang="ts" typeIt minLevel={hintFloor} />}
    </div>
  );
}

function VerdictCard({ verdict, success }: { verdict: Verdict; success: Bi }) {
  const { t } = useLang();
  if (verdict.kind === 'pass')
    return (
      <Card accent="primary" className="feedback feedback--success enter" role="status" aria-live="polite" data-testid="gym-verdict">
        <Icon name="check" className="feedback__icon" />
        <div className="stack" style={{ gap: 8 }}>
          <RichText text={t(success)} className="t-body" />
          {verdict.note && <RichText text={t(verdict.note)} className="t-body-medium gym-note" />}
        </div>
      </Card>
    );
  return (
    <Card accent="tertiary" className="feedback feedback--almost enter" role="status" aria-live="polite" data-testid="gym-verdict">
      <div className="stack" style={{ gap: 6 }}>
        <RichText text={t(verdict.message)} className="t-body" />
        {verdict.kind === 'none' && verdict.why && <RichText text={t(verdict.why)} className="t-body-medium" />}
      </div>
    </Card>
  );
}
