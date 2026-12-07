import { useId, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import styles from './Field.module.css';

/** A label above a control, with an optional hint below. */
export function Field({ label, hint, htmlFor, children }: {
  label: ReactNode; hint?: ReactNode; htmlFor?: string; children: ReactNode;
}) {
  return (
    <div className={styles.field}>
      <label className={styles.label} htmlFor={htmlFor}>{label}</label>
      {children}
      {hint && <span className={styles.hint}>{hint}</span>}
    </div>
  );
}

/** Labelled text/number input. */
export function TextInput({ label, hint, ...rest }: { label: ReactNode; hint?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <input id={id} className={styles.control} {...rest} />
    </Field>
  );
}

/** Labelled dropdown for picking exactly one option. */
export function Select<T extends string | number>({ label, hint, value, options, onChange, ...rest }: {
  label: ReactNode;
  hint?: ReactNode;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
} & Omit<SelectHTMLAttributes<HTMLSelectElement>, 'value' | 'onChange'>) {
  const id = useId();
  return (
    <Field label={label} hint={hint} htmlFor={id}>
      <select id={id} className={styles.control} value={value}
        onChange={(e) => onChange(options.find((o) => String(o.value) === e.target.value)!.value)} {...rest}>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </Field>
  );
}

