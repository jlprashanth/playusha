import { Icon } from './Icon';

interface FilterChipProps {
  selected: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

export function FilterChip({ selected, onToggle, children }: FilterChipProps) {
  return (
    <button
      type="button"
      className={`chip ${selected ? 'is-selected' : ''}`}
      aria-pressed={selected}
      onClick={onToggle}
    >
      {selected && <Icon name="check" size={18} />}
      <span>{children}</span>
    </button>
  );
}
