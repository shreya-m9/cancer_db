import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Metric } from '../../../charts/chartConfig';
import { formatMetric } from '../../../charts/format';
import type { ChartPoint } from '../../../hooks/useChartData';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { ChartTooltip } from './ChartTooltip';

/** A single 2px line across an ordered field (e.g. year), with a crosshair tooltip. */
export function LineChartView({ points, metric }: { points: ChartPoint[]; metric: Metric }) {
  const c = useThemeColors();
  const tick = { fill: c.textSecondary, fontSize: 12 };

  return (
    <ResponsiveContainer width="100%" height={240}>
      <LineChart data={points} margin={{ top: 12, right: 16, bottom: 4, left: 0 }}>
        <CartesianGrid vertical={false} stroke={c.grid} />
        <XAxis dataKey="label" tick={tick} axisLine={{ stroke: c.axis }} tickLine={false} />
        <YAxis tick={tick} axisLine={false} tickLine={false} width={48}
          tickFormatter={(v: number) => formatMetric(metric, v)} allowDecimals={metric !== 'cases' && metric !== 'patients'} />
        <Tooltip cursor={{ stroke: c.axis }}
          content={({ payload }) => <ChartTooltip point={payload?.[0]?.payload as ChartPoint | undefined} metric={metric} />} />
        <Line dataKey="value" stroke={c.series[0]} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
          // >= 8px markers with a 2px surface-colored ring
          dot={{ r: 4, fill: c.series[0], stroke: c.surface, strokeWidth: 2 }}
          activeDot={{ r: 6, fill: c.series[0], stroke: c.surface, strokeWidth: 2 }}
          isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}
