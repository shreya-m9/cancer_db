import type { Case } from '../../api/types';
import { useCases } from '../../hooks/useCases';
import { useFilters } from '../../hooks/useFilters';
import { DataTable, type Column } from '../ui/DataTable';
import { Panel } from '../ui/Panel';
import { StatusMessage } from '../ui/StatusMessage';

const COLUMNS: Column<Case>[] = [
  { header: 'Case', render: (c) => `#${c.case_id}`, numeric: true },
  { header: 'Cancer', render: (c) => c.cancer },
  { header: 'Stage', render: (c) => c.diagnosis_stage, numeric: true },
  { header: 'Age', render: (c) => c.diagnosis_age, numeric: true },
  { header: 'Year', render: (c) => c.diagnosis_year, numeric: true },
  { header: 'Sex', render: (c) => c.sex },
  { header: 'Country', render: (c) => c.country },
  { header: 'Occupation', render: (c) => c.occupation },
  { header: 'AQI', render: (c) => c.aqi, numeric: true },
];

/** Every individual case matching the global filters, loaded as you scroll. */
export function CasesPanel() {
  const { filters } = useFilters();
  const cases = useCases(filters);

  return (
    <Panel title="Cases" subtitle={cases.isPending ? 'Loading…' : `${cases.total} matching cases. Scroll to load more.`}>
      {cases.isPending ? <StatusMessage kind="loading" />
        : cases.error ? <StatusMessage kind="error">{cases.error.message}</StatusMessage>
        : cases.items.length === 0 ? <StatusMessage kind="empty" />
        : (
          <DataTable caption="Matching cancer cases" columns={COLUMNS} rows={cases.items} rowKey={(c) => c.case_id}
            onReachEnd={cases.loadMore} isLoadingMore={cases.isLoadingMore} total={cases.total} />
        )}
    </Panel>
  );
}
