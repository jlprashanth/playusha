import { useLang } from '../i18n/LanguageContext';

/** "Last time you wrote…": shown on a repeat pass, never compared or judged. */
export function PastAnswer({ text }: { text: string }) {
  const { ui } = useLang();
  return (
    <details className="past">
      <summary className="t-label">{ui('lastTimeYouWrote')}</summary>
      <p className="past__text t-body">{text}</p>
    </details>
  );
}
