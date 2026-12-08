import { Icon } from './Icon';

interface Segment<T extends string> {
  value: T;
  label: string;
}

interface SegmentedButtonProps<T extends string> {
  segments: Segment<T>[];
  value: T;
  onChange: (value: T) => void;
  label: string;
}

/** MD3 single-select segmented button. Selected segment shows a check. */
export function SegmentedButton<T extends string>({ segments, value, onChange, label }: SegmentedButtonProps<T>) {
  return (
    <div className="segmented" role="radiogroup" aria-label={label}>
      {segments.map((s) => {
        const selected = s.value === value;
        return (
          <button
            key={s.value}
            type="button"
            role="radio"
            aria-checked={selected}
            className={`segmented__item ${selected ? 'is-selected' : ''}`}
            onClick={() => onChange(s.value)}
          >
            {selected && <Icon name="check" size={18} />}
            <span>{s.label}</span>
          </button>
        );
      })}
    </div>
  );
}
