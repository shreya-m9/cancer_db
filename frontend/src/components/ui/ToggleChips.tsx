import { Icon } from './Icon';
import styles from './ToggleChips.module.css';

interface ToggleChipsProps {
  /** Describes the group for screen readers. */
  label: string;
  options: string[];
  value: string[];
  onChange: (value: string[]) => void;
}

/** A row of on/off pills, for short option lists that fit on screen. None selected means "all". */
export function ToggleChips({ label, options, value, onChange }: ToggleChipsProps) {
  const toggle = (o: string) => onChange(value.includes(o) ? value.filter((v) => v !== o) : [...value, o]);
  return (
    <div className={styles.group} role="group" aria-label={label}>
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button key={o} type="button" aria-pressed={on}
            className={[styles.chip, on && styles.on].filter(Boolean).join(' ')} onClick={() => toggle(o)}>
            {on && <Icon name="check" size={12} />}
            {o}
          </button>
        );
      })}
    </div>
  );
}
