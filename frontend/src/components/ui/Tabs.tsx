import { useRef, type KeyboardEvent, type ReactNode } from 'react';
import { tabId, tabPanelId } from './tabIds';
import styles from './Tabs.module.css';

export interface TabItem<T extends string> {
  id: T;
  label: ReactNode;
  /** A small figure after the label, e.g. a row count. */
  count?: number;
}

interface TabsProps<T extends string> {
  label: string;
  tabs: TabItem<T>[];
  value: T;
  onChange: (id: T) => void;
  /** Prefix for tab and panel ids, so the panel can point back with aria-labelledby. */
  idBase: string;
}

/** A segmented row of tabs. Arrow keys move between them (roving focus, per the ARIA tabs pattern). */
export function Tabs<T extends string>({ label, tabs, value, onChange, idBase }: TabsProps<T>) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent, index: number) => {
    const last = tabs.length - 1;
    const next = e.key === 'ArrowRight' ? (index === last ? 0 : index + 1)
      : e.key === 'ArrowLeft' ? (index === 0 ? last : index - 1)
      : e.key === 'Home' ? 0
      : e.key === 'End' ? last
      : undefined;
    if (next === undefined) return;
    e.preventDefault();
    onChange(tabs[next].id);
    refs.current[next]?.focus();
  };

  return (
    <div className={styles.list} role="tablist" aria-label={label}>
      {tabs.map((t, i) => {
        const selected = t.id === value;
        return (
          <button key={t.id} ref={(el) => { refs.current[i] = el; }} type="button" role="tab"
            id={tabId(idBase, t.id)} aria-controls={tabPanelId(idBase)} aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            className={[styles.tab, selected && styles.selected].filter(Boolean).join(' ')}
            onClick={() => onChange(t.id)} onKeyDown={(e) => onKeyDown(e, i)}>
            {t.label}
            {t.count !== undefined && <span className={`${styles.count} tabular`}>{t.count}</span>}
          </button>
        );
      })}
    </div>
  );
}
