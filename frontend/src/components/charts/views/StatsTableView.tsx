import { GROUP_BY_OPTIONS, METRIC_OPTIONS, type ChartConfig } from '../../../charts/chartConfig';
import { formatMetric } from '../../../charts/format';
import type { ChartPoint } from '../../../hooks/useChartData';
import { DataTable, type Column } from '../../ui/DataTable';

/** The chart's numbers as a table: a chart type of its own, and every chart's "view as table". */
export function StatsTableView({ points, chart }: { points: ChartPoint[]; chart: ChartConfig }) {
  const columns: Column<ChartPoint>[] = [
    ...chart.groupBy.map((g) => ({
      header: GROUP_BY_OPTIONS.find((o) => o.value === g)?.label ?? g,
      render: (p: ChartPoint) => String(p.row.group[g] ?? ''),
    })),
    {
      header: METRIC_OPTIONS.find((m) => m.value === chart.metric)?.label ?? chart.metric,
      render: (p) => <strong>{formatMetric(chart.metric, p.value)}</strong>,
      numeric: true,
    },
    ...(chart.metric !== 'cases' ? [{ header: 'Cases', render: (p: ChartPoint) => p.row.cases, numeric: true }] : []),
    { header: 'Patients', render: (p) => p.row.patients, numeric: true },
  ];

  return <DataTable caption={chart.title} columns={columns} rows={points} rowKey={(p) => p.label} maxHeight={320} />;
}
