import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Bi, Lang } from '../content/types';
import { getSetting, setSetting } from '../storage/db';
import { strings, type StringKey } from './strings';

interface LanguageValue {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** Pick the current language from a bilingual content string. */
  t: (bi: Bi) => string;
  /** App-chrome string, with optional {n} substitution. */
  ui: (key: StringKey, n?: number | string) => string;
}

const LanguageContext = createContext<LanguageValue | null>(null);

export async function loadInitialLang(): Promise<Lang> {
  const saved = await getSetting<Lang>('lang');
  return saved === 'te' || saved === 'en' ? saved : 'en';
}

export function LanguageProvider({ initial, children }: { initial: Lang; children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(initial);

  useEffect(() => {
    // Tenglish is Telugu in Latin script: te-Latn
    document.documentElement.lang = lang === 'te' ? 'te-Latn' : 'en';
  }, [lang]);

  const setLang = useCallback((next: Lang) => {
    setLangState(next);
    void setSetting('lang', next);
  }, []);

  const value = useMemo<LanguageValue>(
    () => ({
      lang,
      setLang,
      t: (bi) => bi[lang],
      ui: (key, n) => {
        const s = strings[key][lang];
        return n === undefined ? s : s.replaceAll('{n}', String(n));
      },
    }),
    [lang, setLang],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang(): LanguageValue {
  const v = useContext(LanguageContext);
  if (!v) throw new Error('useLang must be used inside LanguageProvider');
  return v;
}
