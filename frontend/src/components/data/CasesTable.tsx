import type { Case } from '../../api/types';
import type { useCases } from '../../hooks/useCases';
import { describeError } from '../../api/errors';
import { DataTable, type Column } from '../ui/DataTable';
import { StatusMessage } from '../ui/StatusMessage';

const COLUMNS: Column<Case>[] = [
  { header: 'Case', render: (c) => `#${c.case_id}`, numeric: true },
  { header: 'Cancer type', render: (c) => c.cancer },
  { header: 'Stage', render: (c) => c.diagnosis_stage, numeric: true },
  { header: 'Age', render: (c) => c.diagnosis_age, numeric: true },
  { header: 'Year diagnosed', render: (c) => c.diagnosis_year, numeric: true },
  { header: 'Sex', render: (c) => c.sex },
  { header: 'Country', render: (c) => c.country },
  { header: 'Occupation', render: (c) => c.occupation },
  { header: 'AQI', render: (c) => c.aqi, numeric: true },
];

/** Every individual case matching the global filters, loaded as you scroll. */
export function CasesTable({ cases }: { cases: ReturnType<typeof useCases> }) {
  return cases.isPending ? <StatusMessage kind="loading" />
    : cases.error ? <StatusMessage kind="error" onRetry={cases.refetch}>{describeError(cases.error, 'the cases')}</StatusMessage>
    : cases.items.length === 0 ? <StatusMessage kind="empty" />
    : (
      <DataTable caption="Matching cancer cases" columns={COLUMNS} rows={cases.items} rowKey={(c) => c.case_id}
        maxHeight={420} onReachEnd={cases.loadMore} isLoadingMore={cases.isLoadingMore} total={cases.total} />
    );
}
