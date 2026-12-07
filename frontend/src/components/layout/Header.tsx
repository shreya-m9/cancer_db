import type { ReactNode } from 'react';
import { Icon } from '../ui/Icon';
import styles from './Header.module.css';

interface HeaderProps {
  /** Controls on the right, e.g. the Filters button. */
  actions?: ReactNode;
  /** A second row under the title, e.g. the active filter chips. */
  children?: ReactNode;
}

/** The sticky bar across the top of the page. */
export function Header({ actions, children }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.row}>
        <div className={styles.brand}>
          <div className={styles.logo}><Icon name="chart" size={20} /></div>
          <div className={styles.titles}>
            <h1 className={styles.title}>Cancer DB Dashboard</h1>
            <p className={styles.subtitle}>See how where people live and work relates to the cancers they get</p>
          </div>
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      {children}
    </header>
  );
}
