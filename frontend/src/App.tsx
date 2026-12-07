// TEMPORARY: a smoke test that every hook reaches the API. Replace with the real layout.
import { useCases } from './hooks/useCases';
import { useFilters } from './hooks/useFilters';
import { useGenes } from './hooks/useGenes';
import { useLookups } from './hooks/useLookups';
import { useStats } from './hooks/useStats';

export default function App() {
  const { filters, setFilter, clearFilters } = useFilters();
  const lookups = useLookups();
  const stats = useStats(filters, { group_by: ['region'] });
  const cases = useCases(filters, { limit: 5 });
  const genes = useGenes(filters, { relationship: ['Pathogenic'] }, { limit: 5 });

  return (
    <main style={{ padding: 24, fontFamily: 'system-ui', textAlign: 'left' }}>
      <h1>Hook check</h1>
      <p>
        <button onClick={() => setFilter('region', ['ASIA'])}>region = ASIA</button>{' '}
        <button onClick={() => setFilter('min_aqi', 150)}>min_aqi = 150</button>{' '}
        <button onClick={clearFilters}>clear</button>
      </p>
      <pre>filters: {JSON.stringify(filters)}</pre>

      <h2>useLookups</h2>
      <pre>{lookups.isPending ? 'loading…' : lookups.error ? lookups.error.message : `${lookups.data.countries.length} countries, ${lookups.data.cancers.length} cancers`}</pre>

      <h2>useStats (group_by=region)</h2>
      <pre>{stats.error?.message ?? stats.data?.items.map((r) => `${r.group.region}: ${r.cases}`).join('\n') ?? 'loading…'}</pre>

      <h2>useCases (first 5)</h2>
      <pre>{cases.error?.message ?? (cases.data ? `total ${cases.data.total}\n` + cases.data.items.map((c) => `#${c.case_id} ${c.country} · ${c.occupation} · ${c.cancer}`).join('\n') : 'loading…')}</pre>

      <h2>useGenes (Pathogenic, first 5)</h2>
      <pre>{genes.error?.message ?? (genes.data ? `total ${genes.data.total}\n` + genes.data.items.map((g) => `${g.cancer}: ${g.gene} (${g.mutation_type})`).join('\n') : 'loading…')}</pre>
    </main>
  );
}
