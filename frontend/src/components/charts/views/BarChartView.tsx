import { Bar, BarChart, CartesianGrid, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { Metric } from '../../../charts/chartConfig';
import { formatMetric, valueAxis } from '../../../charts/format';
import type { ChartPoint } from '../../../hooks/useChartData';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { ChartTooltip } from './ChartTooltip';

const ROW_HEIGHT = 28;
const LABEL_WIDTH = 184;
const truncate = (s: string, n = 26) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Ranked horizontal bars: one series, so one color and no legend (the title names it). */
export function BarChartView({ points, metric }: { points: ChartPoint[]; metric: Metric }) {
  const c = useThemeColors();
  const tick = { fill: c.textSecondary, fontSize: 12 };

  return (
    <ResponsiveContainer width="100%" height={points.length * ROW_HEIGHT + 36}>
      <BarChart data={points} layout="vertical" margin={{ top: 4, right: 56, bottom: 4, left: 0 }}>
        <CartesianGrid horizontal={false} stroke={c.grid} />
        <XAxis type="number" tick={tick} axisLine={{ stroke: c.axis }} tickLine={false} {...valueAxis(metric)}
          tickFormatter={(v: number) => formatMetric(metric, v)} />
        <YAxis type="category" dataKey="label" width={LABEL_WIDTH} axisLine={{ stroke: c.axis }} tickLine={false} interval={0}
          // Drawn by hand so long names stay on one line (shortened; the tooltip shows the full name).
          tick={({ x, y, payload }) => (
            <text x={x} y={y} dx={-8} dy={4} textAnchor="end" fill={c.textSecondary} fontSize={12}>
              <title>{payload.value}</title>
              {truncate(String(payload.value))}
            </text>
          )} />
        <Tooltip cursor={{ fill: c.grid, opacity: 0.5 }}
          content={({ payload }) => <ChartTooltip point={payload?.[0]?.payload as ChartPoint | undefined} metric={metric} />} />
        {/* <= 24px thick, 4px rounded at the data end, square at the baseline */}
        {/* minPointSize: a zero still gets a hairline stub, so its "0" label has somewhere to sit */}
        <Bar dataKey="value" fill={c.series[0]} barSize={18} radius={[0, 4, 4, 0]} minPointSize={1} isAnimationActive={false}>
          {/* Drawn by hand so zero-length bars still get a label ("0%"), instead of looking like missing data. */}
          <LabelList dataKey="value" content={({ x, y, width, height, value }) => (
            <text x={Number(x) + Number(width) + 6} y={Number(y) + Number(height) / 2} dy={4}
              fill={c.textPrimary} fontSize={12} className="tabular">
              {formatMetric(metric, Number(value))}
            </text>
          )} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
