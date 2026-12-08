import styles from './StatusMessage.module.css';

interface StatusMessageProps {
  kind: 'loading' | 'error' | 'empty';
  children?: React.ReactNode;
  /** For errors: shows a Retry button. */
  onRetry?: () => void;
}

const DEFAULTS = { loading: 'Loading…', error: 'Something went wrong.', empty: 'Nothing matches these filters.' };

/** Placeholder shown in place of data: loading, an error, or no results. */
export function StatusMessage({ kind, children, onRetry }: StatusMessageProps) {
  return (
    <div className={[styles.status, kind === 'error' && styles.error].filter(Boolean).join(' ')}
      role={kind === 'error' ? 'alert' : 'status'}>
      <span>{children ?? DEFAULTS[kind]}</span>
      {onRetry && <button type="button" className={styles.retry} onClick={onRetry}>Retry</button>}
    </div>
  );
}
