import { useLang } from '../i18n/LanguageContext';
import { Icon } from '../ui/Icon';
import { Shape } from '../ui/Shape';
import { STEP_META, STEP_ORDER } from './stepMeta';

/** Where she is in the loop. Position only, not a score. */
export function StepIndicator({ current, done }: { current: number; done: boolean[] }) {
  const { ui } = useLang();
  return (
    <nav className="steps" aria-label={ui('stepOf', current + 1)}>
      <ol className="steps__list">
        {STEP_ORDER.map((kind, i) => {
          const meta = STEP_META[kind];
          const state = i === current ? 'current' : done[i] ? 'done' : 'upcoming';
          return (
            <li key={kind} className={`steps__item is-${state}`} aria-current={i === current ? 'step' : undefined}>
              <span className="steps__dot">
                <Shape name={meta.shape} size={i === current ? 44 : 32} className="steps__shape">
                {state === 'done' ? <Icon name="check" size={16} /> : <Icon name={meta.icon} size={i === current ? 22 : 16} />}
              </Shape>
              </span>
              <span className={`steps__label t-label-medium ${i === current ? '' : 'visually-hidden'}`}>{ui(meta.label)}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
