import type { ShowStep as ShowStepData } from '../content/types';
import { useLang } from '../i18n/LanguageContext';
import { RichText } from '../i18n/RichText';
import { CodeBlock } from '../ui/CodeBlock';

export function ShowStep({ step }: { step: ShowStepData }) {
  const { t, ui } = useLang();
  return (
    <div className="stack">
      <RichText text={t(step.body)} className="t-reading" />
      {step.code && <CodeBlock {...step.code} />}
      {step.selenium && (
        <div className="bridge">
          <div className="bridge__grid">
            <CodeBlock {...step.selenium.java} tag={ui('seleniumWay')} wrap />
            <CodeBlock {...step.selenium.playwright} tag={ui('playwrightWay')} wrap />
          </div>
          <RichText text={t(step.selenium.note)} className="t-body bridge__note" />
        </div>
      )}
    </div>
  );
}
