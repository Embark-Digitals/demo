import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { chartColors, tooltipLabelStyle, tooltipStyle } from './chartTheme';

export interface TrendSeries {
  key: string;
  label: string;
  color: string;
}

interface TrendChartProps<T> {
  data: T[];
  series: TrendSeries[];
  xKey: keyof T & string;
  height?: number;
  /** Accessible one-sentence summary of what the chart shows. */
  summary: string;
  yDomain?: [number | 'auto', number | 'auto'];
  unit?: string;
}

/** Multi-series line chart: 2px lines, ringed markers, tooltip, legend. */
export function TrendChart<T extends object>({
  data,
  series,
  xKey,
  height = 240,
  summary,
  yDomain,
  unit,
}: TrendChartProps<T>) {
  return (
    <figure role="img" aria-label={summary}>
      <div style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -14 }}>
            <CartesianGrid stroke={chartColors.grid} vertical={false} />
            <XAxis dataKey={xKey} tickLine={false} axisLine={{ stroke: chartColors.grid }} />
            <YAxis
              tickLine={false}
              axisLine={false}
              domain={yDomain ?? ['auto', 'auto']}
              unit={unit}
            />
            <Tooltip
              contentStyle={tooltipStyle}
              labelStyle={tooltipLabelStyle}
              cursor={{ stroke: 'rgba(255,255,255,0.22)', strokeWidth: 1 }}
            />
            {series.length > 1 && (
              <Legend iconType="plainline" wrapperStyle={{ fontSize: 12, color: '#AEB5C2' }} />
            )}
            {series.map((s) => (
              <Line
                key={s.key}
                type="monotone"
                dataKey={s.key}
                name={s.label}
                stroke={s.color}
                strokeWidth={3}
                style={{ filter: `drop-shadow(0 0 8px ${s.color}80)` }}
                dot={{ r: 3, fill: s.color, stroke: chartColors.surface, strokeWidth: 2 }}
                activeDot={{ r: 6, fill: '#fff', stroke: s.color, strokeWidth: 3 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <figcaption className="sr-only">{summary}</figcaption>
    </figure>
  );
}
