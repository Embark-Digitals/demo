import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { chartColors, tooltipStyle } from './chartTheme';

interface SentimentDonutProps {
  positive: number;
  neutral: number;
  concerned: number;
  size?: number;
}

/**
 * Sentiment donut. These are status colours (sentiment has polarity),
 * paired with a text legend so colour is never the only channel.
 */
export function SentimentDonut({ positive, neutral, concerned, size = 190 }: SentimentDonutProps) {
  const data = [
    { name: 'Positive', value: positive, color: chartColors.positive },
    { name: 'Neutral', value: neutral, color: chartColors.neutral },
    { name: 'Concerned', value: concerned, color: chartColors.concerned },
  ];
  const summary = `Overall sentiment: ${positive}% positive, ${neutral}% neutral, ${concerned}% concerned.`;

  return (
    <figure role="img" aria-label={summary} className="flex flex-wrap items-center gap-5">
      <div className="relative" style={{ width: size, height: size }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={size * 0.34}
              outerRadius={size * 0.46}
              paddingAngle={2}
              stroke={chartColors.surface}
              strokeWidth={2}
              isAnimationActive={false}
            >
              {data.map((d) => (
                <Cell key={d.name} fill={d.color} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(v: number) => `${v}%`} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-semibold">{positive}%</span>
          <span className="text-[10px] uppercase tracking-wide text-text-muted">positive</span>
        </div>
      </div>
      <ul className="space-y-2 text-sm">
        {data.map((d) => (
          <li key={d.name} className="flex items-center gap-2.5">
            <span
              aria-hidden="true"
              className="h-2.5 w-2.5 rounded-full"
              style={{ backgroundColor: d.color }}
            />
            <span className="text-text-secondary">{d.name}</span>
            <span className="ml-1 font-medium tabular-nums">{d.value}%</span>
          </li>
        ))}
      </ul>
      <figcaption className="sr-only">{summary}</figcaption>
    </figure>
  );
}
