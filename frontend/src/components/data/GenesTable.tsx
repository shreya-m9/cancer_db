import type { GeneLink } from '../../api/types';
import type { useGenes } from '../../hooks/useGenes';
import { Badge, type BadgeTone } from '../ui/Badge';
import { DataTable, type Column } from '../ui/DataTable';
import { describeError } from '../../api/errors';
import { displayValue } from '../../charts/labels';
import { StatusMessage } from '../ui/StatusMessage';

// Graded, not alarmed: this is reference data, so it doesn't borrow the error/warning colors.
const RELATIONSHIP_TONE: Record<string, BadgeTone> = {
  Pathogenic: 'strong',
  'Likely pathogenic': 'medium',
};

const COLUMNS: Column<GeneLink>[] = [
  { header: 'Gene', render: (g) => <strong>{g.gene}</strong> },
  { header: 'Cancer type', render: (g) => g.cancer },
  { header: 'Mutation', render: (g) => displayValue('mutation_type', g.mutation_type) },
  { header: 'Relationship', render: (g) => <Badge tone={RELATIONSHIP_TONE[g.relationship] ?? 'neutral'}>{g.relationship}</Badge> },
  { header: 'Chromosome', render: (g) => g.chromosome, numeric: true },
];

/** Genes linked to the cancers that patients matching the global filters have. */
export function GenesTable({ genes }: { genes: ReturnType<typeof useGenes> }) {
  return genes.isPending ? <StatusMessage kind="loading" />
    : genes.error ? <StatusMessage kind="error" onRetry={genes.refetch}>{describeError(genes.error, 'the gene links')}</StatusMessage>
    : genes.items.length === 0 ? <StatusMessage kind="empty">No linked genes for this selection.</StatusMessage>
    : (
      <DataTable caption="Genes linked to the selected cancers" columns={COLUMNS} rows={genes.items}
        rowKey={(g) => `${g.cancer}|${g.gene}|${g.mutation_type}`} maxHeight={420}
        onReachEnd={genes.loadMore} isLoadingMore={genes.isLoadingMore} total={genes.total} />
    );
}
