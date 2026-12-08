import type { ReactNode } from 'react';
import styles from './Panel.module.css';

interface PanelProps {
  /** The card's title. Cards sit inside page sections, so it renders as an h3. */
  title?: ReactNode;
  subtitle?: ReactNode;
  /** Controls at the start of the title strip (e.g. tabs), before the title. */
  lead?: ReactNode;
  /** Buttons shown at the top-right. */
  actions?: ReactNode;
  /** Controls shown under the title strip (e.g. panel-specific filters). */
  toolbar?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** The card every dashboard block sits in: a tinted title strip, optional toolbar, then content. */
export function Panel({ title, subtitle, lead, actions, toolbar, children, className }: PanelProps) {
  return (
    <div className={[styles.panel, className].filter(Boolean).join(' ')}>
      <header className={styles.header}>
        {lead}
        <div className={styles.titles}>
          {title && <h3 className={styles.title}>{title}</h3>}
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {toolbar && <div className={styles.toolbar}>{toolbar}</div>}
      <div className={styles.body}>{children}</div>
    </div>
  );
}
