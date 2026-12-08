import type { ReactNode } from 'react';
import styles from './DashboardLayout.module.css';

interface DashboardLayoutProps {
  header: ReactNode;
  /** The page's sections, top to bottom in reading order. */
  children: ReactNode;
}

/** Page skeleton: header, then full-width sections. Knows nothing about data. */
export function DashboardLayout({ header, children }: DashboardLayoutProps) {
  return (
    <div className={styles.page}>
      {header}
      <main className={styles.main}>{children}</main>
    </div>
  );
}
