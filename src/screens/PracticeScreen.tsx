import { useState } from 'react';
import { mockPages } from '../content/gym/pages';
import { practice } from '../content/gym/practice';
import { LocateTask } from '../gym/LocateTask';
import '../gym/gym.css';
import { useLang } from '../i18n/LanguageContext';
import { LanguageToggle } from '../i18n/LanguageToggle';
import { RichText } from '../i18n/RichText';
import { href, navigate } from '../router';
import { Button } from '../ui/Button';
import { Icon } from '../ui/Icon';
import { TopAppBar } from '../ui/TopAppBar';

/**
 * The standalone locator gym. Open from the start, independent of lesson
 * progress, and stateless: nothing here is stored, so every visit is a
 * fresh go.
 */
export function PracticeScreen({ id }: { id?: string }) {
  const index = id ? practice.findIndex((c) => c.id === id) : -1;
  if (id && index !== -1) return <Challenge index={index} />;
  return <ChallengeList />;
}

function ChallengeList() {
  const { t, ui } = useLang();
  return (
    <>
      <TopAppBar
        onBack={() => navigate({ name: 'home' })}
        backLabel={ui('backToModules')}
        title={ui('practiceTitle')}
        trailing={<LanguageToggle />}
      />
      <main className="page">
        <p className="t-reading t-muted">{ui('practiceIntro')}</p>
        <ol className="list practice-list" aria-label={ui('practiceAll')}>
          {practice.map((c, i) => (
            <li key={c.id}>
              <a className="list-item" href={href({ name: 'practice', id: c.id })} data-testid="practice-item">
                <span className="lesson-num t-title" aria-hidden="true">
                  {i + 1}
                </span>
                <span className="list-item__text">
                  <span className="t-title">{t(c.title)}</span>
                  <span className="t-body-medium t-muted">{t(mockPages[c.do.page].title)}</span>
                </span>
                <Icon name="chevronRight" className="t-muted" />
              </a>
            </li>
          ))}
        </ol>
      </main>
    </>
  );
}

function Challenge({ index }: { index: number }) {
  const { t, ui } = useLang();
  const c = practice[index];
  const next = practice[index + 1];
  const [passed, setPassed] = useState(false);

  return (
    <>
      <TopAppBar
        onBack={() => navigate({ name: 'practice' })}
        backLabel={ui('practiceAll')}
        title={ui('practiceChallengeN', index + 1)}
        trailing={<LanguageToggle />}
      />
      <main className="page">
        <h1 className="t-headline">{t(c.title)}</h1>
        <RichText text={t(c.do.prompt)} className="t-title-large prompt" />
        <LocateTask step={c.do} done={false} onDone={() => setPassed(true)} />
        {passed &&
          (next ? (
            <div className="row row--end">
              <Button
                trailingIcon="arrowForward"
                onClick={() => navigate({ name: 'practice', id: next.id })}
                data-testid="practice-next"
              >
                {ui('practiceNext')}
              </Button>
            </div>
          ) : (
            <p className="t-body t-muted">{ui('practiceDoneAll')}</p>
          ))}
      </main>
    </>
  );
}
