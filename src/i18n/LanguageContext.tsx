import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Bi, Lang } from '../content/types';
import { getSetting, setSetting } from '../storage/db';
import { strings, type StringKey } from './strings';

interface LanguageValue {
  lang: Lang;
  /** Does nothing when Tenglish is not available. */
  setLang: (lang: Lang) => void;
  /** Whether Tenglish is available (see `hasTenglish`). When false, `lang` is always 'en'. */
  tenglish: boolean;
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

interface LanguageProviderProps {
  initial: Lang;
  tenglish: boolean;
  children: ReactNode;
}

export function LanguageProvider({ initial, tenglish, children }: LanguageProviderProps) {
  const [picked, setPicked] = useState<Lang>(initial);
  const lang: Lang = tenglish ? picked : 'en';

  useEffect(() => {
    // Tenglish is Telugu in Latin script: te-Latn
    document.documentElement.lang = lang === 'te' ? 'te-Latn' : 'en';
  }, [lang]);

  const setLang = useCallback(
    (next: Lang) => {
      if (!tenglish) return;
      setPicked(next);
      void setSetting('lang', next);
    },
    [tenglish],
  );

  const value = useMemo<LanguageValue>(
    () => ({
      lang,
      setLang,
      tenglish,
      t: (bi) => bi[lang],
      ui: (key, n) => {
        const s = strings[key][lang];
        return n === undefined ? s : s.replaceAll('{n}', String(n));
      },
    }),
    [lang, setLang, tenglish],
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang(): LanguageValue {
  const v = useContext(LanguageContext);
  if (!v) throw new Error('useLang must be used inside LanguageProvider');
  return v;
}
