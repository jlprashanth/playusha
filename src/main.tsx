import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/roboto-flex/wdth.css';
import './theme/global.css';
import './ui/ui.css';
import './lesson/lesson.css';
import './screens/screens.css';
import './screens/welcome.css';
import { App } from './App';
import { LanguageProvider, loadInitialLang } from './i18n/LanguageContext';
import { DEFAULT_NAME, hasTenglish, resolveName, type Name } from './name';
import { ProgressProvider } from './storage/ProgressContext';
import { getSetting, requestPersistence, setSetting } from './storage/db';

/** The name in the link (`?for=`), saved for next time and then removed from the URL; else the saved one. */
async function loadName(): Promise<Name> {
  const url = new URL(window.location.href);
  const fromLink = resolveName(url.searchParams.get('for'));
  if (fromLink) await setSetting('name', fromLink);
  if (url.searchParams.has('for')) {
    url.searchParams.delete('for');
    window.history.replaceState(window.history.state, '', url); // keeps the hash, which is the route
  }
  return fromLink ?? (await getSetting<Name>('name')) ?? DEFAULT_NAME;
}

async function boot() {
  // Settle the language before the first paint, so there is no flash of the wrong one. The name comes
  // first: it decides whether Tenglish is available. If not, a saved 'te' is left alone for later.
  const name = await loadName();
  const tenglish = hasTenglish(name);
  const lang = tenglish ? await loadInitialLang() : 'en';
  const welcomed = (await getSetting<boolean>('welcomed')) === true;
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <LanguageProvider initial={lang} tenglish={tenglish}>
        <ProgressProvider>
          <App welcomed={welcomed} name={name} />
        </ProgressProvider>
      </LanguageProvider>
    </StrictMode>,
  );
  void requestPersistence();
}

void boot();
