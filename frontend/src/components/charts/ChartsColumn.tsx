import { useState } from 'react';
import type { ChartConfig } from '../../charts/chartConfig';
import { useCharts } from '../../hooks/useCharts';
import { useColumnCount } from '../../hooks/useColumnCount';
import { Button } from '../ui/Button';
import { ChartBuilder } from './ChartBuilder';
import { ChartCard } from './ChartCard';
import styles from './ChartsColumn.module.css';

const MIN_CHART_WIDTH = 380;
const CHART_GAP = 16;

/** The right-hand column: the user's charts, plus the "Add a chart" button and builder. */
export function ChartsColumn() {
  const { charts, addChart, updateChart, resetCharts } = useCharts();
  // undefined = builder closed; 'new' = adding; a chart = editing that chart
  const [builder, setBuilder] = useState<'new' | ChartConfig | undefined>();
  // Each column stacks its own charts, so every chart sits the same gap below the one above it.
  // Charts are dealt across the columns left to right, keeping reading order.
  const [gridRef, columnCount] = useColumnCount(MIN_CHART_WIDTH, CHART_GAP);
  const columns = Array.from({ length: columnCount }, (_, col) =>
    charts.map((chart, i) => ({ chart, i })).filter(({ i }) => i % columnCount === col));

  const addButton = <Button variant="primary" icon="plus" onClick={() => setBuilder('new')}>Add a chart</Button>;

  return (
    <>
      <div className={styles.header}>
        <div>
          <h2 className={styles.title}>Charts</h2>
          <p className={styles.subtitle}>Add a chart for each question you’re asking. Charts follow the filters and are saved in this browser.</p>
        </div>
        {addButton}
      </div>

      {charts.length === 0 ? (
        <div className={styles.empty}>
          <p>No charts yet.</p>
          <div style={{ display: 'flex', gap: 8 }}>
            {addButton}
            <Button onClick={resetCharts}>Restore the starter charts</Button>
          </div>
        </div>
      ) : (
        <div className={styles.grid} ref={gridRef} style={{ gap: CHART_GAP }}>
          {columns.map((column, col) => (
            <div key={col} className={styles.column} style={{ gap: CHART_GAP }}>
              {column.map(({ chart, i }) => (
                <ChartCard key={chart.id} chart={chart} isFirst={i === 0} isLast={i === charts.length - 1}
                  onEdit={setBuilder} />
              ))}
            </div>
          ))}
        </div>
      )}

      {builder && (
        <ChartBuilder
          initial={builder === 'new' ? undefined : builder}
          onClose={() => setBuilder(undefined)}
          onSave={(chart) => (builder === 'new' ? addChart(chart) : updateChart(chart.id, chart))}
        />
      )}
    </>
  );
}
