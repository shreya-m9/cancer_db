import { useId, useState, type ReactNode } from 'react';
import { useDismiss } from '../../hooks/useDismiss';
import { Field } from './Field';
import { Icon } from './Icon';
import styles from './MultiSelect.module.css';

type Option<T> = T | { value: T; label: string };

interface MultiSelectProps<T extends string | number> {
  label: ReactNode;
  options: Option<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  /** Shown when nothing is selected. */
  placeholder?: string;
}

const optValue = <T,>(o: Option<T>): T => (typeof o === 'object' && o !== null ? (o as { value: T }).value : (o as T));
const optLabel = <T,>(o: Option<T>): string => (typeof o === 'object' && o !== null ? (o as { label: string }).label : String(o));

/** A dropdown of checkboxes for picking any number of values. Long lists get a search box. */
export function MultiSelect<T extends string | number>({ label, options, value, onChange, placeholder = 'All' }: MultiSelectProps<T>) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
    const id = useId();

  const dismiss = useDismiss<HTMLDivElement>(open, () => setOpen(false));

  const toggle = (v: T) => onChange(value.includes(v) ? value.filter((x) => x !== v) : [...value, v]);

  const labelFor = (v: T) => optLabel(options.find((o) => optValue(o) === v) ?? v);
  const summary = value.length === 0 ? placeholder : value.length === 1 ? labelFor(value[0]) : `${value.length} selected`;

  const searchable = options.length > 8;
  const visible = search
    ? options.filter((o) => optLabel(o).toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <Field label={label} htmlFor={id}>
      <div className={styles.root} ref={dismiss.ref} onKeyDown={dismiss.onKeyDown}>
        <button id={id} type="button" aria-haspopup="true" aria-expanded={open}
          className={[styles.trigger, value.length > 0 && styles.active].filter(Boolean).join(' ')}
          onClick={() => setOpen((o) => !o)}>
          <span className={[styles.summary, value.length === 0 && styles.placeholder].filter(Boolean).join(' ')}>
            {summary}
          </span>
          <Icon name="chevron" size={14} />
        </button>

        {open && (
          <div className={styles.popover}>
            {searchable && (
              <input className={styles.search} placeholder="Search…" value={search} autoFocus
                onChange={(e) => setSearch(e.target.value)} aria-label="Search options" />
            )}
            <ul className={styles.list}>
              {visible.map((o) => {
                const v = optValue(o);
                return (
                  <li key={String(v)}>
                    <label className={styles.option}>
                      <input type="checkbox" checked={value.includes(v)} onChange={() => toggle(v)} />
                      {optLabel(o)}
                    </label>
                  </li>
                );
              })}
              {visible.length === 0 && <li className={styles.none}>No matches</li>}
            </ul>
            <div className={styles.footer}>
              <span>{value.length ? `${value.length} selected` : placeholder}</span>
              {value.length > 0 && (
                <button type="button" className={styles.linkButton} onClick={() => onChange([])}>Clear</button>
              )}
            </div>
          </div>
        )}
      </div>
    </Field>
  );
}
