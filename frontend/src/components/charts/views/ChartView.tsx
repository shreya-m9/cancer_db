import type { ChartConfig } from '../../../charts/chartConfig';
import type { ChartPoint } from '../../../hooks/useChartData';
import { BarChartView } from './BarChartView';
import { LineChartView } from './LineChartView';
import { ShareBarView } from './ShareBarView';
import { StatsTableView } from './StatsTableView';

/** Picks the right view for a chart's type. */
export function ChartView({ chart, points }: { chart: ChartConfig; points: ChartPoint[] }) {
  if (chart.type === 'table') return <StatsTableView points={points} chart={chart} />;
  switch (chart.type) {
    case 'line':
      return <LineChartView points={points} metric={chart.metric} />;
    case 'share':
      return <ShareBarView points={points} metric={chart.metric} groupBy={chart.groupBy[0]} />;
    default:
      return <BarChartView points={points} metric={chart.metric} />;
  }
}
