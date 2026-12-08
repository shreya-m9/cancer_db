import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useDismiss } from '../../hooks/useDismiss';
import { Field } from './Field';
import { Icon } from './Icon';
import styles from './Dropdown.module.css';

interface DropdownProps {
  label: ReactNode;
  hint?: ReactNode;
  /** What the closed trigger shows: the current choice, or the placeholder. */
  summary: ReactNode;
  /** True when `summary` is a placeholder (shown in secondary text). */
  isPlaceholder?: boolean;
  /** Tint the trigger, e.g. for a filter that's narrowing the data. */
  active?: boolean;
  /** The popover's contents. `close` shuts it and puts focus back on the trigger. */
  children: (close: () => void) => ReactNode;
}

/**
 * The shared dropdown: a labelled trigger with a chevron, and a popover under it.
 * Select (pick one) and MultiSelect (pick several) are both built on it, so every
 * dropdown in the app looks and behaves the same.
 */
export function Dropdown({ label, hint, summary, isPlaceholder, active, children }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  // Clicking outside or tabbing away closes it without moving focus.
  const dismiss = useDismiss<HTMLDivElement>(open, () => setOpen(false));
  const close = () => {
    setOpen(false);
    document.getElementById(id)?.focus();
  };
  const onKeyDown = (e: KeyboardEvent) => {
    if (open && e.key === 'Escape') {
      // Don't let Escape also close a dialog or filter panel this dropdown sits in.
      e.preventDefault();
      e.stopPropagation();
      close();
    }
  };

  return (
    <Field label={label} htmlFor={id} hint={hint}>
      <div className={styles.root} ref={dismiss.ref} onKeyDown={onKeyDown}>
        <button id={id} type="button" aria-haspopup="true" aria-expanded={open}
          className={[styles.trigger, active && styles.active].filter(Boolean).join(' ')}
          onClick={() => setOpen((o) => !o)}>
          <span className={[styles.summary, isPlaceholder && styles.placeholder].filter(Boolean).join(' ')}>{summary}</span>
          <Icon name="chevron" size={14} />
        </button>
        {open && <div className={styles.popover}>{children(close)}</div>}
      </div>
    </Field>
  );
}
