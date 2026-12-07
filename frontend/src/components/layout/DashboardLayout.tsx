import type { ReactNode } from 'react';
import styles from './DashboardLayout.module.css';

interface DashboardLayoutProps {
  header: ReactNode;
  /** Optional full-width block above the columns (e.g. the guide). */
  intro?: ReactNode;
  left: ReactNode;
  right: ReactNode;
}

/** Page skeleton: header, an optional intro, then two columns. Knows nothing about data. */
export function DashboardLayout({ header, intro, left, right }: DashboardLayoutProps) {
  return (
    <div className={styles.page}>
      {header}
      <main className={styles.main}>
        {intro}
        <div className={styles.columns}>
          <div className={styles.column}>{left}</div>
          <div className={`${styles.column} ${styles.right}`}>{right}</div>
        </div>
      </main>
    </div>
  );
}
