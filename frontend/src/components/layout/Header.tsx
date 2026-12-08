import type { ReactNode } from 'react';
import styles from './Header.module.css';

interface HeaderProps {
  /** Controls on the right, e.g. the Filters button. */
  actions?: ReactNode;
}

/** The logo: a short stretch of double helix, tilted. The back strand is lighter, for depth. */
function HelixMark() {
  return (
    <svg className={styles.logo} viewBox="0 0 40 40" fill="none" stroke="currentColor" strokeWidth={2}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <g transform="rotate(30 20 20)">
        <path d="M13.3 7h13.4M13.4 17h13.2M13.4 23h13.2M13.3 33h13.4" opacity={0.6} />
        <path d="M28 4c0 6-16 10-16 16s16 10 16 16" opacity={0.6} />
        <path d="M12 4c0 6 16 10 16 16s-16 10-16 16" />
      </g>
    </svg>
  );
}

/** The sticky bar across the top of the page. */
export function Header({ actions }: HeaderProps) {
  return (
    <header className={styles.header}>
      {/* The band is full-bleed; its contents line up with the page's content column. */}
      <div className={styles.inner}>
      <div className={styles.row}>
        <div className={styles.brand}>
          <HelixMark />
          <div className={styles.titles}>
            <h1 className={styles.title}>Cancer Case Exploration Dashboard</h1>
            <p className={styles.subtitle}>See how people’s patient and life history impact their cancer cases</p>
          </div>
        </div>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      </div>
    </header>
  );
}
