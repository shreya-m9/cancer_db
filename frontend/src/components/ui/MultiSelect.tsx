import { useState, type ReactNode } from 'react';
import { Dropdown } from './Dropdown';
import styles from './Dropdown.module.css';

type Option<T> = T | { value: T; label: string };

interface MultiSelectProps<T extends string | number> {
  label: ReactNode;
  options: Option<T>[];
  value: T[];
  onChange: (value: T[]) => void;
  /** Shown when nothing is selected. */
  placeholder?: string;
  /** A line of help under the control. */
  hint?: ReactNode;
  /** Show a search box. Defaults to on for lists longer than 8. */
  searchable?: boolean;
  /** Most picks allowed. At the limit, a new pick replaces the most recent one. */
  max?: number;
  /** Tint the trigger apricot while something is picked. Only the page filters use it: there it means "a filter is on". */
  highlight?: boolean;
}

const optValue = <T,>(o: Option<T>): T => (typeof o === 'object' && o !== null ? (o as { value: T }).value : (o as T));
const optLabel = <T,>(o: Option<T>): string => (typeof o === 'object' && o !== null ? (o as { label: string }).label : String(o));

/** A dropdown of checkboxes for picking any number of values. Long lists get a search box. */
export function MultiSelect<T extends string | number>({
  label, options, value, onChange, placeholder = 'All', hint, searchable = options.length > 8, max, highlight = false,
}: MultiSelectProps<T>) {
  const [search, setSearch] = useState('');

  const toggle = (v: T) => {
    if (value.includes(v)) onChange(value.filter((x) => x !== v));
    // At the limit, the newest pick takes the place of the last one.
    else if (max !== undefined && value.length >= max) onChange([...value.slice(0, max - 1), v]);
    else onChange([...value, v]);
  };

  const labelFor = (v: T) => optLabel(options.find((o) => optValue(o) === v) ?? v);
  // Up to three picks are named ("Region, Sex, Stage"); more than that become a count.
  const summary = value.length === 0 ? placeholder : value.length <= 3 ? value.map(labelFor).join(', ') : `${value.length} selected`;

  const visible = search
    ? options.filter((o) => optLabel(o).toLowerCase().includes(search.toLowerCase()))
    : options;

  return (
    <Dropdown label={label} hint={hint} summary={summary} isPlaceholder={value.length === 0}
      active={highlight && value.length > 0}>
      {() => (
        <>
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
            <span>{value.length ? `${value.length}${max ? ` of ${max}` : ''} selected` : placeholder}</span>
            {value.length > 0 && (
              <button type="button" className={styles.linkButton} onClick={() => onChange([])}>Clear</button>
            )}
          </div>
        </>
      )}
    </Dropdown>
  );
}
