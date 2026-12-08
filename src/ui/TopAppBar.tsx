import type { ReactNode } from 'react';
import { IconButton } from './Button';

interface TopAppBarProps {
  title?: ReactNode;
  onBack?: () => void;
  backLabel?: string;
  trailing?: ReactNode;
}

export function TopAppBar({ title, onBack, backLabel = 'Back', trailing }: TopAppBarProps) {
  return (
    <header className="top-app-bar">
      <div className="top-app-bar__inner">
        {onBack && <IconButton icon="arrowBack" label={backLabel} onClick={onBack} />}
        <div className="top-app-bar__title t-title">{title}</div>
        {trailing && <div className="top-app-bar__trailing">{trailing}</div>}
      </div>
    </header>
  );
}
