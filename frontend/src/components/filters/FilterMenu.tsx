import { useRef, useState } from 'react';
import type { CaseFilters, Lookups } from '../../api/types';
import { useDismiss } from '../../hooks/useDismiss';
import { useFilters } from '../../hooks/useFilters';
import { useLookups } from '../../hooks/useLookups';
import { useCases } from '../../hooks/useCases';
import { Button } from '../ui/Button';
import { MultiSelect } from '../ui/MultiSelect';
import { RangeInput } from '../ui/RangeInput';
import { StatusMessage } from '../ui/StatusMessage';
import { ToggleChips } from '../ui/ToggleChips';
import { Icon } from '../ui/Icon';
import { displayValue } from '../../charts/labels';
import { defKeys, describeFilters, FILTER_GROUPS, type FilterDef } from './filterDefs';
import styles from './FilterMenu.module.css';

/** The "Filters" button in the header, and the panel of grouped global filters it opens. */
export function FilterMenu() {
  const { filters, setFilter, clearFilters } = useFilters();
  const lookups = useLookups();
  const cases = useCases(filters);
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  // Closing from inside the panel (Done, Escape) puts focus back on the Filters button,
  // so keyboard users don't land at the top of the page.
  const close = () => {
    // The trigger's parent is the root that wraps the button and the panel.
    const hadFocus = triggerRef.current?.parentElement?.contains(document.activeElement);
    setOpen(false);
    if (hadFocus) triggerRef.current?.focus();
  };
  const dismiss = useDismiss<HTMLDivElement>(open, close);
  const active = describeFilters(filters);
  const activeCount = active.length;
  const activeIds = new Set(active.map((a) => a.id));

  const renderFilter = (def: FilterDef, data: Lookups) => {
    switch (def.kind) {
      case 'list': {
        // Raw values are what the API filters on; labels are what people read ("Sub-Saharan Africa").
        const options = (data[def.options] as string[]).map((v) => ({ value: v, label: displayValue(def.id, v) }));
        const value = filters[def.id] ?? [];
        const onChange = (v: string[]) => setFilter(def.id, v as CaseFilters[typeof def.id]);
        return def.control === 'chips'
          ? <ToggleChips key={def.id} label={def.label} showLabel options={options} value={value} onChange={onChange} />
          : <MultiSelect key={def.id} label={def.label} options={options} value={value} onChange={onChange} highlight />;
      }
      case 'stage':
        return (
          <ToggleChips key={def.id} label={def.label} showLabel
            options={data.stages.map((s) => ({ value: s, label: String(s) }))}
            value={filters.stage ?? []} onChange={(v) => setFilter('stage', v)} />
        );
      case 'range':
        return (
          <RangeInput key={def.id} label={def.label} bounds={data[def.bounds]}
            min={filters[def.lo]} max={filters[def.hi]}
            onChange={(lo, hi) => { setFilter(def.lo, lo); setFilter(def.hi, hi); }} />
        );
    }
  };

  return (
    <div className={styles.root} ref={dismiss.ref} onKeyDown={dismiss.onKeyDown}>
      <Button ref={triggerRef} variant="secondary" icon="filter" className={styles.trigger}
        aria-haspopup="dialog" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        Filters
        {activeCount > 0 && <span className={styles.count}>{activeCount}<span className="visually-hidden"> active</span></span>}
      </Button>

      {open && (
        <div className={styles.panel} role="dialog" aria-label="Filters">
          <div className={styles.body}>
            {lookups.isPending ? <StatusMessage kind="loading" />
              : lookups.error ? <StatusMessage kind="error">Couldn’t load filter options: {lookups.error.message}</StatusMessage>
              : (
                <div className={styles.groups}>
                  {FILTER_GROUPS.map((group) => {
                    const groupActive = group.filters.filter((d) => activeIds.has(d.id)).length;
                    return (
                      <fieldset key={group.id} className={styles.group}>
                        <legend className={styles.legend}>
                          <Icon name={group.icon} size={16} />
                          <span className={styles.groupTitle}>{group.title}</span>
                          {groupActive > 0 && (
                            <>
                              <span className={styles.count}>{groupActive}<span className="visually-hidden"> active</span></span>
                              <button type="button" className={styles.groupClear}
                                aria-label={`Clear ${group.title} filters`}
                                onClick={() => group.filters.flatMap(defKeys).forEach((k) => setFilter(k, undefined))}>
                                Clear
                              </button>
                            </>
                          )}
                        </legend>
                        <div className={styles.fields}>
                          {group.filters.map((def) => renderFilter(def, lookups.data))}
                        </div>
                      </fieldset>
                    );
                  })}
                </div>
              )}
          </div>
          <div className={styles.footer}>
            <Button variant="ghost" icon="close" className={styles.clearAll} disabled={!activeCount} onClick={clearFilters}>Clear all</Button>
            <div className={styles.footerEnd}>
              <span className={styles.matchCount} aria-live="polite">
                {cases.isPending || cases.error ? '' : `${cases.total.toLocaleString()} ${cases.total === 1 ? 'case matches' : 'cases match'}`}
              </span>
              <Button variant="primary" onClick={close}>Done</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
