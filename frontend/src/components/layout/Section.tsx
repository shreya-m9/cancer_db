import type { ReactNode } from 'react';
import { SampleDataBadge } from './SampleDataBadge';
import styles from './Section.module.css';

interface SectionProps {
  /** Used for the heading id, so the section is a named landmark. */
  id: string;
  title: string;
  /** A short fact after the title, e.g. "35 cases match". */
  meta?: ReactNode;
  /** One line of guidance under the title. */
  description?: ReactNode;
  /** Controls at the right, e.g. "Add a chart". */
  actions?: ReactNode;
  children: ReactNode;
}

/** A page section with the shared header: title, sample-data badge, meta, actions and a rule. */
export function Section({ id, title, meta, description, actions, children }: SectionProps) {
  const headingId = `${id}-heading`;
  return (
    <section className={styles.section} aria-labelledby={headingId}>
      <header className={styles.header}>
        <div className={styles.titles}>
          <div className={styles.titleRow}>
            <h2 id={headingId} className={styles.title}>{title}</h2>
            <SampleDataBadge />
            {meta && <span className={`${styles.meta} tabular`}>{meta}</span>}
          </div>
          {description && <p className={styles.description}>{description}</p>}
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {children}
    </section>
  );
}
