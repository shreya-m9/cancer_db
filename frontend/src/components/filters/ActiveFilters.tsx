import { useFilters } from '../../hooks/useFilters';
import { Icon } from '../ui/Icon';
import { describeFilters } from './filterDefs';
import styles from './ActiveFilters.module.css';

/** The filters currently applied, as removable chips. Renders nothing when there are none. */
export function ActiveFilters() {
  const { filters, setFilter, clearFilters } = useFilters();
  const active = describeFilters(filters);
  if (active.length === 0) return null;

  return (
    <ul className={styles.list} aria-label="Active filters">
      {active.map((a) => (
        <li key={a.id} className={styles.chip}>
          <span className={styles.label}>{a.label}:</span>
          <span className={styles.text} title={a.text}>{a.text}</span>
          <button type="button" className={styles.remove} aria-label={`Remove ${a.label} filter`}
            onClick={() => a.keys.forEach((k) => setFilter(k, undefined))}>
            <Icon name="close" size={12} />
          </button>
        </li>
      ))}
      {active.length > 1 && (
        <li><button type="button" className={styles.clear} onClick={clearFilters}>Clear all</button></li>
      )}
    </ul>
  );
}
