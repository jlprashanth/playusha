import type { StepKind } from '../content/types';
import { useLang } from '../i18n/LanguageContext';
import { Icon } from '../ui/Icon';
import { Shape } from '../ui/Shape';
import { STEP_META } from './stepMeta';

export function StepHeader({ kind, index }: { kind: StepKind; index: number }) {
  const { ui } = useLang();
  const meta = STEP_META[kind];
  return (
    <header className={`step-header step-header--${kind}`}>
      <Shape name={meta.shape} size={40} className="step-header__shape">
        <Icon name={meta.icon} size={20} />
      </Shape>
      <div>
        <p className="t-label-medium t-muted">{ui('stepOf', index + 1)}</p>
        <h2 className="t-title-large">{ui(meta.label)}</h2>
      </div>
    </header>
  );
}
