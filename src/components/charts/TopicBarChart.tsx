import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { chartColors, tooltipStyle } from './chartTheme';

interface BarDatum {
  label: string;
  share: number;
}

interface TopicBarChartProps {
  data: BarDatum[];
  summary: string;
  height?: number;
  /** Single categorical slot for nominal bars (identity lives in the axis labels). */
  color?: string;
}

/** Horizontal nominal bars — one hue, thin marks, rounded data-end. */
export function TopicBarChart({
  data,
  summary,
  height = 220,
  color = chartColors.series[0],
}: TopicBarChartProps) {
  return (
    <figure role="img" aria-label={summary}>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            layout="vertical"
            margin={{ top: 0, right: 34, bottom: 0, left: 8 }}
            barSize={14}
          >
            <XAxis type="number" hide domain={[0, 'dataMax']} />
            <YAxis
              type="category"
              dataKey="label"
              width={158}
              tickLine={false}
              axisLine={false}
              tick={{ fill: '#AEB5C2', fontSize: 12 }}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              formatter={(v: number) => [`${v}%`, 'Share']}
              cursor={{ fill: 'rgba(255,255,255,0.05)' }}
            />
            <Bar
              dataKey="share"
              radius={[0, 4, 4, 0]}
              isAnimationActive={false}
              label={{ position: 'right', fill: '#AEB5C2', fontSize: 11, formatter: (v: number) => `${v}%` }}
            >
              {data.map((d) => (
                <Cell key={d.label} fill={color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">{summary}</figcaption>
    </figure>
  );
}
