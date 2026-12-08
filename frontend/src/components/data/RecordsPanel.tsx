import { useState } from 'react';
import { useCases } from '../../hooks/useCases';
import { useFilters } from '../../hooks/useFilters';
import { useGenes } from '../../hooks/useGenes';
import { useLookups } from '../../hooks/useLookups';
import { Section } from '../layout/Section';
import { Panel } from '../ui/Panel';
import { Tabs } from '../ui/Tabs';
import { tabId, tabPanelId } from '../ui/tabIds';
import { ToggleChips } from '../ui/ToggleChips';
import { CasesTable } from './CasesTable';
import { GenesTable } from './GenesTable';
import { displayValue } from '../../charts/labels';
import styles from './RecordsPanel.module.css';

type RecordsTab = 'cases' | 'genes';
const ID = 'records';

/** One line under the panel title describing the open tab. */
function summary(tab: RecordsTab, cases: ReturnType<typeof useCases>, genes: ReturnType<typeof useGenes>): string {
  // The counts live on the tabs; the subtitle says what one row is.
  if (tab === 'cases') {
    if (cases.isPending || cases.error) return '';
    const more = cases.items.length < cases.total ? ' Scroll to load more.' : '';
    return `Each row is one diagnosis.${more}`;
  }
  if (genes.isPending || genes.error) return '';
  return 'Each row links a gene to one of the matching patients’ cancer types.';
}

/** The rows behind the charts: matching cases, and the genes linked to their cancers, as two tabs. */
export function RecordsPanel() {
  const { filters } = useFilters();
  const lookups = useLookups();
  const [tab, setTab] = useState<RecordsTab>('cases');
  // Genes-only filters: they don't affect the rest of the dashboard.
  const [relationship, setRelationship] = useState<string[]>([]);
  const [mutation, setMutation] = useState<string[]>([]);
  const cases = useCases(filters);
  const genes = useGenes(filters, { relationship, mutation_type: mutation });

  return (
    <Section id={ID} title="Records">
      <Panel
        lead={
          <Tabs label="Records" idBase={ID} value={tab} onChange={setTab} tabs={[
            { id: 'cases', label: 'Cases', count: cases.isPending || cases.error ? undefined : cases.total },
            { id: 'genes', label: 'Gene links', count: genes.isPending || genes.error ? undefined : genes.total },
          ]} />
        }
        subtitle={summary(tab, cases, genes) || undefined}
        toolbar={tab === 'genes' && lookups.data && (
          <div className={styles.geneFilters}>
            <ToggleChips label="Mutation" showLabel value={mutation} onChange={setMutation}
              options={lookups.data.mutation_types.map((m) => ({ value: m, label: displayValue('mutation_type', m) }))} />
            <ToggleChips label="Relationship" showLabel options={lookups.data.relationships}
              value={relationship} onChange={setRelationship} />
          </div>
        )}
      >
        <div role="tabpanel" id={tabPanelId(ID)} aria-labelledby={tabId(ID, tab)}>
          {tab === 'cases' ? <CasesTable cases={cases} /> : <GenesTable genes={genes} />}
        </div>
      </Panel>
    </Section>
  );
}
