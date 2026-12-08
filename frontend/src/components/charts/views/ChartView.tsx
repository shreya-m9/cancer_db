import { chartTypeFor, type ChartConfig } from '../../../charts/chartConfig';
import type { ChartPoint } from '../../../hooks/useChartData';
import { BarChartView } from './BarChartView';
import { GroupedBarView } from './GroupedBarView';
import { LineChartView } from './LineChartView';
import { PieView } from './PieView';

/** Picks the view for a chart from its statistic and compare-by fields (see chartTypeFor). */
export function ChartView({ chart, points }: { chart: ChartConfig; points: ChartPoint[] }) {
  switch (chartTypeFor(chart)) {
    case 'line':
      return <LineChartView points={points} metric={chart.metric} />;
    case 'share':
      return <PieView points={points} metric={chart.metric} groupBy={chart.groupBy[0]} />;
    default:
      // Compared by 2+ fields: bars grouped under the first field, instead of one long list of "ASIA · Female".
      return chart.groupBy.length > 1
        ? <GroupedBarView points={points} metric={chart.metric} groupBy={chart.groupBy} />
        : <BarChartView points={points} metric={chart.metric} />;
  }
}
