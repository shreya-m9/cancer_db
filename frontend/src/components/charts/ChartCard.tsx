import { autoTitle, chartProblems, type ChartConfig } from '../../charts/chartConfig';
import { useChartData } from '../../hooks/useChartData';
import { useCharts } from '../../hooks/useCharts';
import { IconButton } from '../ui/Button';
import { Panel } from '../ui/Panel';
import { StatusMessage } from '../ui/StatusMessage';
import { ChartView } from './views/ChartView';

/** Lists a chart's own filters, e.g. "Only: Lung · ASIA". */
function chartFilterSummary(chart: ChartConfig): string | undefined {
  const values = Object.values(chart.filters).flatMap((v) => (Array.isArray(v) ? v : [v])).filter((v) => v !== undefined);
  return values.length ? `Only: ${values.join(' · ')}` : undefined;
}

interface ChartCardProps {
  chart: ChartConfig;
  isFirst: boolean;
  isLast: boolean;
  onEdit: (chart: ChartConfig) => void;
}

/** One user-built chart: its title, its controls, and the chart. */
export function ChartCard({ chart, isFirst, isLast, onEdit }: ChartCardProps) {
  const { removeChart, moveChart } = useCharts();
  const { points, isPending, error, data } = useChartData(chart);
  const problems = chartProblems(chart);
  const title = chart.title || autoTitle(chart);

  const subtitle = [data && `${data.total_cases} cases`, chartFilterSummary(chart)].filter(Boolean).join(' · ');

  return (
    <Panel
      title={title}
      subtitle={subtitle || undefined}
      actions={
        <>
          <IconButton icon="up" label="Move up" disabled={isFirst} onClick={() => moveChart(chart.id, -1)} />
          <IconButton icon="down" label="Move down" disabled={isLast} onClick={() => moveChart(chart.id, 1)} />
          <IconButton icon="edit" label="Edit chart" onClick={() => onEdit(chart)} />
          <IconButton icon="trash" label="Remove chart" variant="danger"
            onClick={() => { if (window.confirm(`Remove “${title}”?`)) removeChart(chart.id); }} />
        </>
      }
    >
      {problems.length ? <StatusMessage kind="error">{problems.join(' ')}</StatusMessage>
        : isPending ? <StatusMessage kind="loading" />
        : error ? <StatusMessage kind="error">{error.message}</StatusMessage>
        : points.length === 0 ? <StatusMessage kind="empty" />
        : <ChartView chart={chart} points={points} />}
    </Panel>
  );
}
