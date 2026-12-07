import type { ReactNode } from 'react';
import styles from './Badge.module.css';

/** A small rounded label. `tone` sets its color; the text always says what it means. */
export function Badge({ tone = 'neutral', children }: { tone?: 'neutral' | 'warning' | 'critical'; children: ReactNode }) {
  return <span className={[styles.badge, tone !== 'neutral' && styles[tone]].filter(Boolean).join(' ')}>{children}</span>;
}
