import { type KeyboardEvent, type ReactNode } from 'react';
import { Dropdown } from './Dropdown';
import { Icon } from './Icon';
import styles from './Dropdown.module.css';

export interface SelectOption<T> {
  value: T;
  label: string;
}

interface SelectProps<T extends string | number> {
  label: ReactNode;
  hint?: ReactNode;
  value: T;
  options: SelectOption<T>[];
  onChange: (value: T) => void;
}

/** Up/Down (and Home/End) move focus between the options of the list the event came from. */
function moveFocus(e: KeyboardEvent<HTMLUListElement>) {
  const items = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('[role="option"]')];
  const i = items.indexOf(document.activeElement as HTMLButtonElement);
  const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: items.length - 1 }[e.key];
  if (next === undefined) return;
  e.preventDefault();
  items[Math.max(0, Math.min(items.length - 1, next))]?.focus();
}

/**
 * Pick exactly one option. Looks like MultiSelect; each option is a full-width row,
 * so a click anywhere on it picks it and closes the list. Arrow keys move between rows,
 * Enter or Space picks.
 */
export function Select<T extends string | number>({ label, hint, value, options, onChange }: SelectProps<T>) {
  const current = options.find((o) => o.value === value);

  return (
    <Dropdown label={label} hint={hint} summary={current?.label ?? ''}>
      {(close) => (
        <ul className={styles.list} role="listbox" aria-label={typeof label === 'string' ? label : undefined} onKeyDown={moveFocus}>
          {options.map((o) => {
            const selected = o.value === value;
            return (
              <li key={String(o.value)}>
                <button type="button" role="option" aria-selected={selected} autoFocus={selected}
                  className={[styles.option, styles.single, selected && styles.selected].filter(Boolean).join(' ')}
                  onClick={() => { onChange(o.value); close(); }}>
                  {o.label}
                  {selected && <Icon name="check" size={14} />}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </Dropdown>
  );
}
