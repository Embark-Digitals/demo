import { GlassPanel } from '../ui/GlassPanel';
import { TrendChart } from '../charts/TrendChart';
import { TopicBarChart } from '../charts/TopicBarChart';
import { chartColors } from '../charts/chartTheme';
import type { AssistantCard as Card } from '../../types/assistant';

/** Inline tool-card rendered inside an assistant answer. */
export function AssistantCard({ card }: { card: Card }) {
  return (
    <GlassPanel level="panel" className="!p-4" aria-label={card.title}>
      <h3 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-3">
        {card.title}
      </h3>

      {card.kind === 'sentiment' && (
        <>
          <TrendChart
            data={card.series}
            xKey="label"
            unit="%"
            height={170}
            summary={card.caption}
            series={[
              { key: 'positive', label: 'Positive', color: chartColors.primary },
              { key: 'concerned', label: 'Concerned', color: chartColors.secondary },
            ]}
          />
          <p className="mt-2 text-[11px] text-text-muted">{card.caption}</p>
        </>
      )}

      {card.kind === 'kpi' && (
        <div className="grid grid-cols-2 gap-2">
          {card.kpis.map((k) => (
            <div key={k.label} className="rounded-xl border border-white/10 bg-ink-900/40 p-3">
              <p className="text-[11px] text-text-muted">{k.label}</p>
              <p className="mt-1 text-lg font-bold text-white tabular-nums">{k.value}</p>
              <p className={`text-[11px] font-semibold ${k.up ? 'text-brand-green' : 'text-brand-red'}`}>
                {k.delta}
              </p>
            </div>
          ))}
        </div>
      )}

      {card.kind === 'topics' && (
        <>
          <TopicBarChart
            data={card.data}
            summary={card.caption}
            height={180}
            color={chartColors.primary}
          />
          <p className="mt-2 text-[11px] text-text-muted">{card.caption}</p>
        </>
      )}
    </GlassPanel>
  );
}
