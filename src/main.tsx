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
import { ProgressProvider } from './storage/ProgressContext';
import { getSetting, requestPersistence } from './storage/db';

async function boot() {
  // Read the saved language before the first paint, so there is no flash of the wrong language.
  const lang = await loadInitialLang();
  const welcomed = (await getSetting<boolean>('welcomed')) === true;
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <LanguageProvider initial={lang}>
        <ProgressProvider>
          <App welcomed={welcomed} />
        </ProgressProvider>
      </LanguageProvider>
    </StrictMode>,
  );
  void requestPersistence();
}

void boot();
