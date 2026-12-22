import { curriculum } from '../content';
import { useLang } from '../i18n/LanguageContext';
import { LanguageToggle } from '../i18n/LanguageToggle';
import { href } from '../router';
import { useProgress } from '../storage/ProgressContext';
import { Card } from '../ui/Card';
import { FitLine } from '../ui/FitLine';
import { Icon } from '../ui/Icon';
import { Shape } from '../ui/Shape';
import { TopAppBar } from '../ui/TopAppBar';
import { moduleAccent, moduleShape } from './accents';
import { moduleAccess, nextUp } from './unlock';

export function HomeScreen({ name }: { name: string }) {
  const { t, ui, tenglish } = useLang();
  const { progress, ready, resetAll } = useProgress();
  const access = moduleAccess(curriculum, progress);
  const up = ready ? nextUp(curriculum, progress, access) : undefined;
  const [beforeName, afterName] = ui('hello').split('{n}');
  const started = Object.keys(progress).length > 0;

  return (
    <>
      <TopAppBar
        title={
          <span className="brand">
            <img src={`${import.meta.env.BASE_URL}icon.svg`} alt="" width={28} height={28} />
            {ui('appName')}
          </span>
        }
        trailing={<LanguageToggle />}
      />
      <main className="page home">
        <section className="hero">
          <h1 className="t-display">
            {beforeName}
            <FitLine>{name}</FitLine>
            {afterName}
          </h1>
          <p className="t-reading t-muted">{ui('homeIntro')}</p>
        </section>

        {up && (
          <a className="continue enter" href={href({ name: 'lesson', id: up.lesson.id })} data-testid="continue">
            <div className="continue__text">
              <span className="t-label-medium">
                {started ? ui('continueWhere') : `${ui('moduleN', up.module.number)} · ${ui('lessonN', up.index + 1)}`}
              </span>
              <span className="t-title-large">{t(up.lesson.title)}</span>
            </div>
            <span className="continue__go" aria-hidden="true">
              <Icon name="arrowForward" />
            </span>
          </a>
        )}

        <div className="home-tiles">
          <a className="home-tile home-tile--practice" href={href({ name: 'practice' })} data-testid="practice-card">
            <Icon name="code" />
            <span className="t-title">{ui('practiceHomeTitle')}</span>
            <span className="t-body-medium">{ui('practiceHomeBody')}</span>
          </a>
          <a className="home-tile home-tile--how" href={href({ name: 'welcome' })} data-testid="how-card">
            <Icon name="lightbulb" />
            <span className="t-title">{ui('howHomeTitle')}</span>
            <span className="t-body-medium">{ui(tenglish ? 'howHomeBody' : 'howHomeBodyNoSwitch')}</span>
          </a>
        </div>

        {import.meta.env.DEV && (
          <button
            type="button"
            data-testid="dev-reset"
            style={{ alignSelf: 'start', margin: '8px 0', padding: '6px 12px', border: '1px dashed currentColor', borderRadius: 8, background: 'none', color: 'inherit', font: 'inherit' }}
            onClick={() => {
              if (window.confirm('DEV: clear all progress, answers and resume points?')) void resetAll();
            }}
          >
            DEV: reset progress (all modules are open in dev)
          </button>
        )}

        <ol className="modules" aria-label="Modules">
          {curriculum.map((m) => {
            const a = access[m.id];
            const open = a.state === 'open';
            const minutes = m.lessons.reduce((s, l) => s + l.minutes, 0);
            const body = (
              <Card
                as="article"
                accent={open ? moduleAccent(m.number) : 'surface'}
                className={`module-card ${open ? '' : 'is-closed'}`}
              >
                <Shape
                  name={moduleShape(m.number)}
                  size={52}
                  className="module-card__badge"
                  fill={open ? 'var(--card-strong)' : 'var(--md-sys-color-surface-container-highest)'}
                  color={open ? 'var(--card-bg)' : 'var(--md-sys-color-on-surface-variant)'}
                >
                  <span className="t-title-large">{m.number}</span>
                </Shape>
                <div className="module-card__text">
                  <span className="t-label-medium module-card__eyebrow">{ui('moduleN', m.number)}</span>
                  <h2 className="t-title-large">{t(m.title)}</h2>
                  <p className="t-body-medium">{t(m.summary)}</p>
                  <p className="t-label-medium module-card__meta">
                    {a.state === 'open' && (
                      <>
                        {ui('lessonsInModule', m.lessons.length)} · {ui('aboutMinutes', minutes)}
                      </>
                    )}
                    {a.state === 'locked' && (
                      <>
                        <Icon name="lock" size={14} /> {ui('opensAfter', a.after)}
                      </>
                    )}
                    {a.state === 'soon' && ui('comingSoon')}
                  </p>
                </div>
                {open && <Icon name="chevronRight" className="module-card__chev" />}
              </Card>
            );
            return (
              <li key={m.id} data-testid="module-card" data-state={a.state}>
                {open ? (
                  <a className="module-link" href={href({ name: 'module', id: m.id })}>
                    {body}
                  </a>
                ) : (
                  <div aria-disabled="true">{body}</div>
                )}
              </li>
            );
          })}
        </ol>
      </main>
    </>
  );
}
