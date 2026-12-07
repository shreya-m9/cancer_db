import { useId, useState, type ReactNode } from 'react';
import { Field } from './Field';
import styles from './RangeInput.module.css';

interface RangeInputProps {
  label: ReactNode;
  min?: number;
  max?: number;
  /** Shown as placeholders, e.g. the data's full range. */
  bounds?: { min: number | null; max: number | null };
  step?: number;
  onChange: (min: number | undefined, max: number | undefined) => void;
}

const parse = (s: string) => (s.trim() === '' || Number.isNaN(Number(s)) ? undefined : Number(s));

/**
 * Two number boxes (from / to). Applies on Enter or when the box loses focus,
 * not on every keystroke, so typing "2021" doesn't fetch for 2, 20 and 202 first.
 */
export function RangeInput({ label, min, max, bounds, step = 1, onChange }: RangeInputProps) {
  const id = useId();
  const [lo, setLo] = useState(min?.toString() ?? '');
  const [hi, setHi] = useState(max?.toString() ?? '');

  // Follow outside changes (e.g. "Clear all"): when the props change, reset the boxes.
  // (React's recommended alternative to syncing state in an effect.)
  const [prev, setPrev] = useState({ min, max });
  if (prev.min !== min || prev.max !== max) {
    setPrev({ min, max });
    setLo(min?.toString() ?? '');
    setHi(max?.toString() ?? '');
  }

  const commit = () => {
    const a = parse(lo);
    const b = parse(hi);
    if (a !== min || b !== max) onChange(a, b);
  };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') commit();
  };

  const a = parse(lo);
  const b = parse(hi);
  const invalid = a !== undefined && b !== undefined && a > b;

  return (
    <Field label={label} htmlFor={id} hint={invalid ? <span className={styles.error}>“From” is above “to”</span> : undefined}>
      <div className={styles.row}>
        <input id={id} type="number" inputMode="decimal" step={step} aria-label={`${label} from`}
          className={[styles.input, min !== undefined && styles.set].filter(Boolean).join(' ')}
          placeholder={bounds?.min?.toString() ?? 'Min'} value={lo}
          onChange={(e) => setLo(e.target.value)} onBlur={commit} onKeyDown={onKey} />
        <span className={styles.dash} aria-hidden="true">–</span>
        <input type="number" inputMode="decimal" step={step} aria-label={`${label} to`}
          className={[styles.input, max !== undefined && styles.set].filter(Boolean).join(' ')}
          placeholder={bounds?.max?.toString() ?? 'Max'} value={hi}
          onChange={(e) => setHi(e.target.value)} onBlur={commit} onKeyDown={onKey} />
      </div>
    </Field>
  );
}
