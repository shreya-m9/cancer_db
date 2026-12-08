import { useId } from 'react';
import { Icon } from './Icon';
import styles from './ToggleChips.module.css';

type Option<T> = T | { value: T; label: string };

interface ToggleChipsProps<T extends string | number> {
  /** Names the group. Read by screen readers; shown above the chips when `showLabel` is set. */
  label: string;
  showLabel?: boolean;
  options: Option<T>[];
  value: T[];
  onChange: (value: T[]) => void;
}

const optValue = <T,>(o: Option<T>): T => (typeof o === 'object' && o !== null ? (o as { value: T }).value : (o as T));
const optLabel = <T,>(o: Option<T>): string => (typeof o === 'object' && o !== null ? (o as { label: string }).label : String(o));

/** A row of on/off pills, for short option lists that fit on screen. None selected means "all". */
export function ToggleChips<T extends string | number>({ label, showLabel, options, value, onChange }: ToggleChipsProps<T>) {
  const labelId = useId();
  const toggle = (v: T) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);
  const chips = (
    <div className={styles.group} role="group"
      {...(showLabel ? { 'aria-labelledby': labelId } : { 'aria-label': label })}>
      {options.map((o) => {
        const v = optValue(o);
        const on = value.includes(v);
        return (
          <button key={String(v)} type="button" aria-pressed={on}
            className={[styles.chip, on && styles.on].filter(Boolean).join(' ')} onClick={() => toggle(v)}>
            {on && <Icon name="check" size={12} />}
            {optLabel(o)}
          </button>
        );
      })}
    </div>
  );

  if (!showLabel) return chips;
  return (
    <div className={styles.field}>
      <span id={labelId} className={styles.label}>{label}</span>
      {chips}
    </div>
  );
}
