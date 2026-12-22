import type { Lang, StepKind } from '../content/types';
import { STEP_META, STEP_ORDER } from '../lesson/stepMeta';
import { RichText } from '../i18n/RichText';
import { useLang } from '../i18n/LanguageContext';
import type { StringKey } from '../i18n/strings';
import type { Name } from '../name';
import { Button } from '../ui/Button';
import { CodeBlock } from '../ui/CodeBlock';
import { FitLine } from '../ui/FitLine';
import { Icon } from '../ui/Icon';
import { SegmentedButton } from '../ui/SegmentedButton';
import { Shape } from '../ui/Shape';

const STEP_LINE: Record<StepKind, StringKey> = {
  show: 'howShow',
  predict: 'howPredict',
  do: 'howDo',
  sayItBack: 'howSayItBack',
  realTask: 'howRealTask',
};

/** The same sentence in each language, shown side by side whichever is picked, so she can compare before choosing. */
const SAMPLE_EN = 'A locator tells Playwright which element on the page to use.';
const SAMPLE_TE = 'Locator ante Playwright ki page lo ye element vaadalo cheppe daari.';

/**
 * First-run welcome, and the page the home "How the app works" card reopens.
 * One scrolling page: a full-bleed greeting, then the loop, the language
 * choice (only when Tenglish is available) and what she needs. It is
 * information only; nothing here gates her.
 */
export function WelcomeScreen({ name, onStart }: { name: Name; onStart: () => void }) {
  const { lang, setLang, tenglish, ui } = useLang();

  return (
    <main className="welcome" data-testid="welcome">
      <section className="welcome__greeting" aria-labelledby="welcome-hello">
        <h1 id="welcome-hello" className="welcome__hello">
          <span>Hi</span>{' '}
          <FitLine className={`welcome__name ${name.te ? 'welcome__name--te' : ''}`}>
            {name.te ? (
              <>
                <span className="welcome__name-en">{name.en}</span>
                {/* Hidden from screen readers: the heading is read once, as "Hi" and the English name. */}
                <span className="welcome__name-te" lang="te" aria-hidden="true">
                  {name.te}
                </span>
              </>
            ) : (
              name.en
            )}
          </FitLine>
        </h1>
        <a className="welcome__cue t-label" href="#how-this-works" onClick={scrollToHow} data-testid="welcome-cue">
          <span>{ui('welcomeScroll')}</span>
          <Icon name="arrowForward" className="welcome__cue-arrow" />
        </a>
      </section>

      <div className="welcome__body">
        <section id="how-this-works" className="welcome__section" aria-labelledby="how-title">
          <h2 id="how-title" className="t-headline">
            {ui('howTitle')}
          </h2>
          <p className="t-reading t-muted">{ui('howIntro')}</p>
          <ol className="welcome__steps">
            {STEP_ORDER.map((kind, i) => {
              const meta = STEP_META[kind];
              return (
                <li key={kind} className={`welcome__step welcome__step--${kind}`}>
                  <Shape name={meta.shape} size={44} className="step-header__shape welcome__step-shape">
                    <Icon name={meta.icon} size={22} />
                  </Shape>
                  <div>
                    <h3 className="t-title-large">
                      <span className="t-muted">{i + 1}. </span>
                      {ui(meta.label)}
                    </h3>
                    <RichText className="t-body" text={ui(STEP_LINE[kind])} />
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="welcome__note t-title">{ui('howNotScored')}</p>
        </section>

        {tenglish && (
          <section className="welcome__section" aria-labelledby="lang-title">
            <h2 id="lang-title" className="t-headline">
              {ui('welcomeLangTitle')}
            </h2>
            <p className="t-reading t-muted">{ui('welcomeLangIntro')}</p>
            <SegmentedButton<Lang>
              label={ui('language')}
              value={lang}
              onChange={setLang}
              segments={[
                { value: 'en', label: 'EN' },
                { value: 'te', label: 'Tenglish' },
              ]}
            />
            <div className="welcome__samples">
              <p className={`welcome__sample ${lang === 'en' ? 'is-picked' : ''}`} lang="en">
                <span className="t-label-medium">EN</span>
                <span className="t-body">{SAMPLE_EN}</span>
              </p>
              <p className={`welcome__sample ${lang === 'te' ? 'is-picked' : ''}`} lang="te-Latn">
                <span className="t-label-medium">Tenglish</span>
                <span className="t-body">{SAMPLE_TE}</span>
              </p>
            </div>
          </section>
        )}

        <section className="welcome__section" aria-labelledby="need-title">
          <h2 id="need-title" className="t-headline">
            {ui('needTitle')}
          </h2>
          <p className="t-reading">{ui('needBody')}</p>
          <p className="t-body t-muted">{ui('needCheck')}</p>
          <CodeBlock code="node -v" lang="bash" copyable />
        </section>

        <div className="welcome__start">
          <Button size="large" trailingIcon="arrowForward" onClick={onStart} data-testid="welcome-start">
            {ui('start')}
          </Button>
        </div>
      </div>
    </main>
  );
}

function scrollToHow(e: React.MouseEvent) {
  // A hash link would change the route; scroll instead.
  e.preventDefault();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  document.getElementById('how-this-works')?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}
