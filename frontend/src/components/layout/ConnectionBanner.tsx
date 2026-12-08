import { useQueryClient } from '@tanstack/react-query';
import { isConnectionError } from '../../api/errors';
import { useCases } from '../../hooks/useCases';
import { useFilters } from '../../hooks/useFilters';
import { useLookups } from '../../hooks/useLookups';
import { Button } from '../ui/Button';
import styles from './ConnectionBanner.module.css';

/**
 * One page-level message when the API can't be reached, instead of a raw
 * server error repeated in every card. Retry refetches everything on the page.
 */
export function ConnectionBanner() {
  const { filters } = useFilters();
  const cases = useCases(filters);
  const lookups = useLookups();
  const queryClient = useQueryClient();
  const down = [cases.error, lookups.error].some((e) => e && isConnectionError(e));
  if (!down) return null;

  return (
    <div className={styles.banner} role="alert">
      <div className={styles.text}>
        <strong>Can’t reach the database right now.</strong>
        <span>The charts and records need the API, which may still be starting up. Try again in a moment.</span>
      </div>
      <Button variant="secondary" onClick={() => void queryClient.refetchQueries({ type: 'active' })}>Retry</Button>
    </div>
  );
}
