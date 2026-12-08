import { autoTitle, chartProblems, type ChartConfig } from '../../charts/chartConfig';
import { describeError } from '../../api/errors';
import { useChartData } from '../../hooks/useChartData';
import { useCharts } from '../../hooks/useCharts';
import { IconButton } from '../ui/Button';
import { Panel } from '../ui/Panel';
import { StatusMessage } from '../ui/StatusMessage';
import { ChartView } from './views/ChartView';

interface ChartCardProps {
  chart: ChartConfig;
  isFirst: boolean;
  isLast: boolean;
  onEdit: (chart: ChartConfig) => void;
}

/** One user-built chart: its title, its controls, and the chart. */
export function ChartCard({ chart, isFirst, isLast, onEdit }: ChartCardProps) {
  const { removeChart, moveChart } = useCharts();
  const { points, isPending, error, refetch } = useChartData(chart);
  const problems = chartProblems(chart);
  const title = chart.title || autoTitle(chart);

  return (
    <Panel
      title={title}
      actions={
        <>
          <IconButton icon="left" label="Move earlier" disabled={isFirst} onClick={() => moveChart(chart.id, -1)} />
          <IconButton icon="right" label="Move later" disabled={isLast} onClick={() => moveChart(chart.id, 1)} />
          <IconButton icon="edit" label="Edit chart" onClick={() => onEdit(chart)} />
          <IconButton icon="trash" label="Remove chart" variant="danger"
            onClick={() => { if (window.confirm(`Remove “${title}”?`)) removeChart(chart.id); }} />
        </>
      }
    >
      {problems.length ? <StatusMessage kind="error">{problems.join(' ')}</StatusMessage>
        : isPending ? <StatusMessage kind="loading" />
        : error ? <StatusMessage kind="error" onRetry={() => void refetch()}>{describeError(error, 'this chart')}</StatusMessage>
        : points.length === 0 ? <StatusMessage kind="empty" />
        : <ChartView chart={chart} points={points} />}
    </Panel>
  );
}
