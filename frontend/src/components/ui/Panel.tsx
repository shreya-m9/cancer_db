import type { ReactNode } from 'react';
import styles from './Panel.module.css';

interface PanelProps {
  title: ReactNode;
  subtitle?: ReactNode;
  /** Buttons shown at the top-right. */
  actions?: ReactNode;
  /** Controls shown under the title (e.g. panel-specific filters). */
  toolbar?: ReactNode;
  children: ReactNode;
  className?: string;
}

/** The card every dashboard section sits in: title row, optional toolbar, then content. */
export function Panel({ title, subtitle, actions, toolbar, children, className }: PanelProps) {
  return (
    <section className={[styles.panel, className].filter(Boolean).join(' ')}>
      <header className={styles.header}>
        <div className={styles.titles}>
          <h2 className={styles.title}>{title}</h2>
          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {toolbar && <div className={styles.toolbar}>{toolbar}</div>}
      <div className={styles.body}>{children}</div>
    </section>
  );
}
