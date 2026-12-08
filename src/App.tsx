import { useLang } from './i18n/LanguageContext';
import { LanguageToggle } from './i18n/LanguageToggle';

export function App() {
  const { ui } = useLang();
  return (
    <main className="page">
      <h1 className="t-display">{ui('appName')}</h1>
      <p>{ui('tagline')}</p>
      <LanguageToggle />
    </main>
  );
}
