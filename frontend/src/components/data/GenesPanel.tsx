import { useState } from 'react';
import type { GeneLink } from '../../api/types';
import { useFilters } from '../../hooks/useFilters';
import { useGenes } from '../../hooks/useGenes';
import { useLookups } from '../../hooks/useLookups';
import { Badge } from '../ui/Badge';
import { DataTable, type Column } from '../ui/DataTable';
import { Panel } from '../ui/Panel';
import { StatusMessage } from '../ui/StatusMessage';
import { ToggleChips } from '../ui/ToggleChips';

const RELATIONSHIP_TONE: Record<string, 'critical' | 'warning' | 'neutral'> = {
  Pathogenic: 'critical',
  'Likely pathogenic': 'warning',
};

const COLUMNS: Column<GeneLink>[] = [
  { header: 'Gene', render: (g) => <strong>{g.gene}</strong> },
  { header: 'Cancer', render: (g) => g.cancer },
  { header: 'Mutation', render: (g) => g.mutation_type },
  { header: 'Relationship', render: (g) => <Badge tone={RELATIONSHIP_TONE[g.relationship] ?? 'neutral'}>{g.relationship}</Badge> },
  { header: 'Chr.', render: (g) => g.chromosome, numeric: true },
];

/** Genes linked to the cancers that patients matching the global filters have. */
export function GenesPanel() {
  const { filters } = useFilters();
  const lookups = useLookups();
  // Panel-only filter: doesn't affect the rest of the dashboard.
  const [relationship, setRelationship] = useState<string[]>([]);
  const genes = useGenes(filters, { relationship });

  return (
    <Panel
      title="Linked genes"
      subtitle={genes.isPending ? 'Loading…' : `${genes.total} gene–cancer links for the selected patients’ cancers`}
      toolbar={lookups.data && (
        <ToggleChips label="Filter by relationship" options={lookups.data.relationships}
          value={relationship} onChange={setRelationship} />
      )}
    >
      {genes.isPending ? <StatusMessage kind="loading" />
        : genes.error ? <StatusMessage kind="error">{genes.error.message}</StatusMessage>
        : genes.items.length === 0 ? <StatusMessage kind="empty">No linked genes for this selection.</StatusMessage>
        : (
          <DataTable caption="Genes linked to the selected cancers" columns={COLUMNS} rows={genes.items}
            rowKey={(g) => `${g.cancer}|${g.gene}|${g.mutation_type}`}
            onReachEnd={genes.loadMore} isLoadingMore={genes.isLoadingMore} total={genes.total} />
        )}
    </Panel>
  );
}
