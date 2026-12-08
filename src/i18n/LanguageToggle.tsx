import type { Lang } from '../content/types';
import { SegmentedButton } from '../ui/SegmentedButton';
import { useLang } from './LanguageContext';

export function LanguageToggle() {
  const { lang, setLang, ui } = useLang();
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
