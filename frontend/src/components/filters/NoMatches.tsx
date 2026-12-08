import { useFilters } from '../../hooks/useFilters';
import { Button } from '../ui/Button';
import { describeFilters } from './filterDefs';
import styles from './NoMatches.module.css';

/**
 * Shown once, in place of the charts, when the page filters match no cases at all
 * (every chart would otherwise repeat the same empty message). Offers the way back.
 */
export function NoMatches() {
  const { filters, setFilter, clearFilters } = useFilters();
  const active = describeFilters(filters);

  return (
    <div className={styles.root} role="status">
      <p className={styles.title}>No cases match all of these filters together.</p>
      <p className={styles.hint}>Remove one to widen the selection:</p>
      <div className={styles.actions}>
        {active.map((a) => (
          <Button key={a.id} icon="close" onClick={() => a.keys.forEach((k) => setFilter(k, undefined))}>
            {a.label}: {a.text}
          </Button>
        ))}
        {active.length > 1 && <Button variant="ghost" onClick={clearFilters}>Clear all filters</Button>}
      </div>
    </div>
  );
}
