import { useState } from 'react';
import type { ChartConfig } from '../../charts/chartConfig';
import { useCases } from '../../hooks/useCases';
import { useCharts } from '../../hooks/useCharts';
import { useFilters } from '../../hooks/useFilters';
import { describeFilters } from '../filters/filterDefs';
import { NoMatches } from '../filters/NoMatches';
import { Section } from '../layout/Section';
import { Button } from '../ui/Button';
import { ChartBuilder } from './ChartBuilder';
import { ChartCard } from './ChartCard';
import styles from './ChartsColumn.module.css';

/** The charts section: the user's charts, plus the "Add a chart" button and builder. */
export function ChartsColumn() {
  const { charts, addChart, updateChart, resetCharts } = useCharts();
  // undefined = builder closed; 'new' = adding; a chart = editing that chart
  const [builder, setBuilder] = useState<'new' | ChartConfig | undefined>();

  // When the page filters match nothing, every chart would be empty: say so once instead.
  const { filters } = useFilters();
  const cases = useCases(filters);
  const noMatches = !cases.isPending && cases.total === 0 && describeFilters(filters).length > 0;

  const addButton = <Button variant="primary" icon="plus" onClick={() => setBuilder('new')}>Add a chart</Button>;

  return (
    <Section id="charts" title="Charts" actions={addButton}
      meta={cases.isPending || cases.error ? undefined : `${cases.total} ${cases.total === 1 ? 'case matches' : 'cases match'}`}
      description="Create a chart to explore data within your filters.">

      {noMatches ? <NoMatches /> : charts.length === 0 ? (
        <div className={styles.empty}>
          <p>No charts yet.</p>
          <div className={styles.emptyActions}>
            {addButton}
            <Button onClick={resetCharts}>Restore the starter charts</Button>
          </div>
        </div>
      ) : (
        // A list in reading order (left to right, then down), so keyboard and screen-reader order match what's seen.
        <ol className={styles.grid} aria-label="Charts">
          {charts.map((chart, i) => (
            <li key={chart.id} className={styles.item}>
              <ChartCard chart={chart} isFirst={i === 0} isLast={i === charts.length - 1} onEdit={setBuilder} />
            </li>
          ))}
        </ol>
      )}

      {builder && (
        <ChartBuilder
          initial={builder === 'new' ? undefined : builder}
          onClose={() => setBuilder(undefined)}
          onSave={(chart) => (builder === 'new' ? addChart(chart) : updateChart(chart.id, chart))}
        />
      )}
    </Section>
  );
}
