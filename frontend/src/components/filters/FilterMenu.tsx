import { useState } from 'react';
import type { CaseFilters } from '../../api/types';
import { useDismiss } from '../../hooks/useDismiss';
import { useFilters } from '../../hooks/useFilters';
import { useLookups } from '../../hooks/useLookups';
import { Button } from '../ui/Button';
import { MultiSelect } from '../ui/MultiSelect';
import { RangeInput } from '../ui/RangeInput';
import { StatusMessage } from '../ui/StatusMessage';
import { describeFilters, LIST_FILTERS } from './filterDefs';
import styles from './FilterMenu.module.css';

/** The "Filters" button in the header, and the dropdown of global filters it opens. */
export function FilterMenu() {
  const { filters, setFilter, clearFilters } = useFilters();
  const lookups = useLookups();
  const [open, setOpen] = useState(false);
  const dismiss = useDismiss<HTMLDivElement>(open, () => setOpen(false));
  const activeCount = describeFilters(filters).length;

  return (
    <div className={styles.root} ref={dismiss.ref} onKeyDown={dismiss.onKeyDown}>
      <Button variant={activeCount ? 'primary' : 'secondary'} icon="filter"
        aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        Filters
        {activeCount > 0 && <span className={styles.count}>{activeCount}</span>}
      </Button>

      {open && (
        <div className={styles.panel} role="dialog" aria-label="Filters">
          {lookups.isPending ? <StatusMessage kind="loading" />
            : lookups.error ? <StatusMessage kind="error">Couldn’t load filter options: {lookups.error.message}</StatusMessage>
            : (
              <div className={styles.grid}>
                {LIST_FILTERS.map((f) => (
                  <MultiSelect key={f.key} label={f.label}
                    options={lookups.data[f.options]}
                    value={filters[f.key] ?? []}
                    onChange={(v) => setFilter(f.key, v as CaseFilters[typeof f.key])} />
                ))}
                <MultiSelect label="Stage" options={lookups.data.stages.map((s) => ({ value: s, label: `Stage ${s}` }))}
                  value={filters.stage ?? []} onChange={(v) => setFilter('stage', v)} />
                <RangeInput label="Air quality (AQI)" bounds={lookups.data.aqi}
                  min={filters.min_aqi} max={filters.max_aqi}
                  onChange={(lo, hi) => { setFilter('min_aqi', lo); setFilter('max_aqi', hi); }} />
                <RangeInput label="Diagnosis year" bounds={lookups.data.years}
                  min={filters.year_from} max={filters.year_to}
                  onChange={(lo, hi) => { setFilter('year_from', lo); setFilter('year_to', hi); }} />
              </div>
            )}
          <div className={styles.footer}>
            <Button variant="ghost" icon="close" disabled={!activeCount} onClick={clearFilters}>Clear all</Button>
            <Button variant="primary" onClick={() => setOpen(false)}>Done</Button>
          </div>
        </div>
      )}
    </div>
  );
}
