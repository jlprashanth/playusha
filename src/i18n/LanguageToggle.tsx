import type { Lang } from '../content/types';
import { SegmentedButton } from '../ui/SegmentedButton';
import { useLang } from './LanguageContext';

/** The EN / Tenglish switch in the top bar. Nothing at all when Tenglish is not available. */
export function LanguageToggle() {
  const { lang, setLang, tenglish, ui } = useLang();
  if (!tenglish) return null;
  return (
    <SegmentedButton<Lang>
      label={ui('language')}
      value={lang}
      onChange={setLang}
      segments={[
        { value: 'en', label: 'EN' },
        { value: 'te', label: 'Tenglish' },
      ]}
    />
  );
}
