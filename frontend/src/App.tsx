// TEMPORARY: a smoke test that every hook reaches the API. Replace with the real layout.
import { chartProblems, newChart, type ChartConfig } from './charts/chartConfig';
import { useCases } from './hooks/useCases';
import { useChartData } from './hooks/useChartData';
import { useCharts } from './hooks/useCharts';
import { useFilters } from './hooks/useFilters';
import { useGenes } from './hooks/useGenes';
import { useInfiniteScroll } from './hooks/useInfiniteScroll';
import { useLookups } from './hooks/useLookups';
import { useStats } from './hooks/useStats';

function ChartPreview({ chart }: { chart: ChartConfig }) {
  const { removeChart, moveChart } = useCharts();
  const { points, isPending, error } = useChartData(chart);
  const problems = chartProblems(chart);
  return (
    <div style={{ border: '1px solid #ccc', padding: 8, marginBottom: 8 }}>
      <strong>{chart.title}</strong> <small>({chart.type}, {chart.metric} by {chart.groupBy.join(' + ')})</small>{' '}
      <button onClick={() => moveChart(chart.id, -1)}>↑</button>
      <button onClick={() => moveChart(chart.id, 1)}>↓</button>
      <button onClick={() => removeChart(chart.id)}>remove</button>
      <pre style={{ margin: 0 }}>
        {problems.length ? problems.join('\n') : isPending ? 'loading…' : error ? error.message
          : points.map((p) => `${p.label}: ${p.value}`).join('\n')}
      </pre>
    </div>
  );
}

const scrollBox = { maxHeight: 160, overflowY: 'auto', border: '1px solid #ccc', padding: 8 } as const;

export default function App() {
  const { filters, setFilter, clearFilters } = useFilters();
  const { charts, addChart, resetCharts } = useCharts();
  const lookups = useLookups();
  const stats = useStats(filters, { group_by: ['region'] });
  // Small batches so you can watch more rows load as you scroll.
  const cases = useCases(filters, 8);
  const genes = useGenes(filters, { relationship: ['Pathogenic'] }, 8);
  const casesBottom = useInfiniteScroll(cases.loadMore, cases.items.length);
  const genesBottom = useInfiniteScroll(genes.loadMore, genes.items.length);

  return (
    <main style={{ padding: 24, fontFamily: 'system-ui', textAlign: 'left' }}>
      <h1>Hook check</h1>
      <p>
        <button onClick={() => setFilter('region', ['ASIA'])}>region = ASIA</button>{' '}
        <button onClick={() => setFilter('min_aqi', 150)}>min_aqi = 150</button>{' '}
        <button onClick={clearFilters}>clear</button>
      </p>
      <pre>filters: {JSON.stringify(filters)}</pre>

      <h2>useCharts ({charts.length} charts, saved in this browser)</h2>
      <p>
        <button onClick={() => addChart(newChart({ title: 'Avg stage by pollution, Lung only', groupBy: ['aqi_level'], metric: 'avg_stage', filters: { cancer: ['Lung'] } }))}>
          add "avg stage by pollution, Lung only"
        </button>{' '}
        <button onClick={resetCharts}>reset to defaults</button>
      </p>
      {charts.map((c) => <ChartPreview key={c.id} chart={c} />)}

      <h2>useLookups</h2>
      <pre>{lookups.isPending ? 'loading…' : lookups.error ? lookups.error.message : `${lookups.data.countries.length} countries, ${lookups.data.cancers.length} cancers`}</pre>

      <h2>useStats (group_by=region)</h2>
      <pre>{stats.error?.message ?? stats.data?.items.map((r) => `${r.group.region}: ${r.cases}`).join('\n') ?? 'loading…'}</pre>

      <h2>useCases ({cases.items.length} of {cases.total} loaded)</h2>
      <div style={scrollBox}>
        {cases.error?.message}
        {cases.items.map((c) => (
          <div key={c.case_id}>#{c.case_id} {c.country} · {c.occupation} · {c.cancer}</div>
        ))}
        {cases.isLoadingMore && <div>loading more…</div>}
        <div ref={casesBottom} />
      </div>

      <h2>useGenes, Pathogenic ({genes.items.length} of {genes.total} loaded)</h2>
      <div style={scrollBox}>
        {genes.error?.message}
        {genes.items.map((g) => (
          <div key={`${g.cancer}-${g.gene}-${g.mutation_type}`}>{g.cancer}: {g.gene} ({g.mutation_type})</div>
        ))}
        {genes.isLoadingMore && <div>loading more…</div>}
        <div ref={genesBottom} />
      </div>
    </main>
  );
}
