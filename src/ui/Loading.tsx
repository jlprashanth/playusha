import { useLang } from '../i18n/LanguageContext';

/** Shown for the moment a lazy chunk (a lesson, the gym) is on its way. */
export function Loading() {
  const { ui } = useLang();
  return (
    <div className="page">
      <p className="t-body" role="status">
        {ui('loading')}
      </p>
    </div>
  );
}
