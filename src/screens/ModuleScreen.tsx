import type { Module } from '../content/types';
import { useLang } from '../i18n/LanguageContext';
import { LanguageToggle } from '../i18n/LanguageToggle';
import { href, navigate } from '../router';
import { useProgress } from '../storage/ProgressContext';
import { Icon } from '../ui/Icon';
import { Shape } from '../ui/Shape';
import { TopAppBar } from '../ui/TopAppBar';
import { moduleAccent, moduleShape } from './accents';

export function ModuleScreen({ module }: { module: Module }) {
  const { t, ui } = useLang();
  const { progress } = useProgress();

  return (
    <>
      <TopAppBar
        onBack={() => navigate({ name: 'home' })}
        backLabel={ui('backToModules')}
        title={ui('moduleN', module.number)}
        trailing={<LanguageToggle />}
      />
      <main className="page">
        <section className={`module-hero accent--${moduleAccent(module.number)}`}>
          <Shape
            name={moduleShape(module.number)}
            size={64}
            fill="var(--card-strong)"
            color="var(--card-bg)"
          >
            <span className="t-headline">{module.number}</span>
          </Shape>
          <div className="stack" style={{ gap: 4 }}>
            <h1 className="t-headline">{t(module.title)}</h1>
            <p className="t-body">{t(module.summary)}</p>
          </div>
        </section>

        <ol className="list" aria-label="Lessons">
          {module.lessons.map((l, i) => {
            const status = progress[l.id]?.status;
            return (
              <li key={l.id}>
                <a className="list-item" href={href({ name: 'lesson', id: l.id })} data-testid="lesson-item">
                  <span className="lesson-num t-title" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span className="list-item__text">
                    <span className="t-title">{t(l.title)}</span>
                    <span className="t-body-medium t-muted">{ui('aboutMinutes', l.minutes)}</span>
                  </span>
                  {status === 'got-it' && (
                    <span className="status status--got-it t-label-medium">
                      <Icon name="check" size={16} /> {ui('gotIt')}
                    </span>
                  )}
                  {status === 'coming-back' && (
                    <span className="status status--coming-back t-label-medium">
                      <Icon name="replay" size={16} /> {ui('comingBack')}
                    </span>
                  )}
                  {!status && <Icon name="chevronRight" className="t-muted" />}
                </a>
              </li>
            );
          })}
        </ol>
      </main>
    </>
  );
}
