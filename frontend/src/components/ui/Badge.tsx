import type { ReactNode } from 'react';
import styles from './Badge.module.css';

/**
 * A small rounded label; the text always says what it means.
 * `strong` / `medium` / `neutral` grade reference data without status colors
 * (solid outline, dashed outline, plain). `warning` / `critical` are for real status.
 */
export type BadgeTone = 'neutral' | 'medium' | 'strong' | 'warning' | 'critical';

export function Badge({ tone = 'neutral', children }: { tone?: BadgeTone; children: ReactNode }) {
  return <span className={[styles.badge, tone !== 'neutral' && styles[tone]].filter(Boolean).join(' ')}>{children}</span>;
}
