import { Bar, BarChart, CartesianGrid, Cell, LabelList, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import type { GroupBy } from '../../../api/types';
import { categoryOrder, colorSlot } from '../../../charts/categoryColors';
import type { Metric } from '../../../charts/chartConfig';
import { formatMetric } from '../../../charts/format';
import { displayValue } from '../../../charts/labels';
import type { ChartPoint } from '../../../hooks/useChartData';
import { useLookups } from '../../../hooks/useLookups';
import { useThemeColors } from '../../../hooks/useThemeColors';
import { ChartTooltip } from './ChartTooltip';
import styles from './GroupedBarView.module.css';

const ROW_HEIGHT = 26;
const AXIS_HEIGHT = 24;
const LABEL_WIDTH = 184;
const truncate = (s: string, n = 26) => (s.length > n ? `${s.slice(0, n - 1)}…` : s);

/** Round, evenly spaced ticks from 0 past `max`, so every group's chart shares one scale. */
function niceTicks(max: number): number[] {
  const raw = Math.max(max, 1) / 4;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
  const top = Math.ceil(max / step) * step || step;
  return Array.from({ length: Math.round(top / step) + 1 }, (_, i) => i * step);
}

interface Group {
  heading: string;
  bars: (ChartPoint & { barLabel: string })[];
}

/**
 * Bars for a chart compared by 2–3 fields: a heading per value of the first field
 * ("ASIA"), and under it a small Recharts bar chart of the rest ("Female", "Male").
 * Every group's chart uses the same scale and label width, so bars compare across groups
 * and the gridlines line up. With exactly two fields and a short second field, each of
 * its values keeps a fixed colour (as in share charts) and a legend names them.
 */
export function GroupedBarView({ points, metric, groupBy }: { points: ChartPoint[]; metric: Metric; groupBy: GroupBy[] }) {
  const c = useThemeColors();
  const { data: lookups } = useLookups();
  const tick = { fill: c.textSecondary, fontSize: 12 };
  const [first, ...rest] = groupBy;
  const valueOf = (p: ChartPoint, g: GroupBy) => displayValue(g, p.row.group[g]);
  // A bare number doesn't say what it is: "Male · 2" reads as "Male · Stage 2".
  const display = (p: ChartPoint, g: GroupBy) => (g === 'stage' ? `Stage ${valueOf(p, g)}` : valueOf(p, g));

  // Headings follow the points' order (already sorted by the metric), so the biggest group leads.
  const groups: Group[] = [];
  for (const point of points) {
    const heading = display(point, first);
    let group = groups.find((g) => g.heading === heading);
    if (!group) groups.push((group = { heading, bars: [] }));
    group.bars.push({ ...point, barLabel: rest.map((g) => display(point, g)).join(' · ') });
  }

  // Colour by the second field only when there are exactly two and it has fixed colour slots.
  const order = groupBy.length === 2 ? categoryOrder(rest[0], lookups) : [];
  const slotOf = (p: ChartPoint) => colorSlot(valueOf(p, rest[0]), order);
  // Coloured bars keep a fixed order in every group (Female, then Male), so each colour sits in the same place.
  if (order.length) for (const g of groups) g.bars.sort((a, b) => slotOf(a) - slotOf(b));
  const colorFor = (p: ChartPoint) => (slotOf(p) >= 0 ? c.series[slotOf(p)] : c.series[0]);
  const legend = order.filter((v) => points.some((p) => valueOf(p, rest[0]) === v));

  // One shared scale: proportions run 0–100%, everything else 0 to a round number past the biggest value.
  const proportion = metric === 'rate' || metric === 'share';
  const ticks = proportion ? [0, 0.25, 0.5, 0.75, 1] : niceTicks(Math.max(...points.map((p) => p.value), 0));
  const domain: [number, number] = [0, ticks[ticks.length - 1]];

  return (
    <div>
      {legend.length > 0 && (
        <ul className={styles.legend} aria-label="Colours">
          {legend.map((v) => (
            <li key={v} className={styles.legendItem}>
              <span className={styles.swatch} style={{ background: c.series[colorSlot(v, order)] }} aria-hidden="true" />{v}
            </li>
          ))}
        </ul>
      )}

      <ul className={styles.groups}>
        {groups.map((group, gi) => {
          // Only the last group draws the value axis; the others share it.
          const last = gi === groups.length - 1;
          return (
            <li key={group.heading} className={styles.group}>
              <h4 className={styles.heading}>{group.heading}</h4>
              <ResponsiveContainer width="100%" height={group.bars.length * ROW_HEIGHT + (last ? AXIS_HEIGHT : 4)}>
                <BarChart data={group.bars} layout="vertical" margin={{ top: 2, right: 56, bottom: 0, left: 0 }}
                  accessibilityLayer={false}>
                  <CartesianGrid horizontal={false} stroke={c.grid} />
                  <XAxis type="number" domain={domain} ticks={ticks} hide={!last} tick={tick}
                    axisLine={{ stroke: c.axis }} tickLine={false} tickFormatter={(v: number) => formatMetric(metric, v)} />
                  <YAxis type="category" dataKey="barLabel" width={LABEL_WIDTH} axisLine={{ stroke: c.axis }} tickLine={false} interval={0}
                    tick={({ x, y, payload }) => (
                      <text x={x} y={y} dx={-8} dy={4} textAnchor="end" fill={c.textSecondary} fontSize={12}>
                        <title>{payload.value}</title>
                        {truncate(String(payload.value))}
                      </text>
                    )} />
                  <Tooltip cursor={{ fill: c.grid, opacity: 0.5 }}
                    content={({ payload }) => <ChartTooltip point={payload?.[0]?.payload as ChartPoint | undefined} metric={metric} />} />
                  <Bar dataKey="value" barSize={16} radius={[0, 4, 4, 0]} minPointSize={1} isAnimationActive={false}>
                    {group.bars.map((p) => (
                      <Cell key={p.label} fill={colorFor(p)} />
                    ))}
                    <LabelList dataKey="value" content={({ x, y, width, height, value }) => (
                      <text x={Number(x) + Number(width) + 6} y={Number(y) + Number(height) / 2} dy={4}
                        fill={c.textPrimary} fontSize={12} className="tabular">
                        {formatMetric(metric, Number(value))}
                      </text>
                    )} />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </li>
          );
        })}
      </ul>

    </div>
  );
}
