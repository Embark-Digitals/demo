import { BrainCircuit, ShieldQuestion } from 'lucide-react';
import { GlassPanel } from '../ui/GlassPanel';
import { generateInsight, type InsightContext } from '../../services/enterprise/aiInsight';
import { useDemo } from '../../app/store';

/** Synthetic AI briefing with confidence, evidence coverage and assumptions. */
export function AIInsightCard(ctx: InsightContext) {
  const { state } = useDemo();
  const insight = generateInsight({ ...ctx, simMinutes: state.enterprise.clock.simMinutes });

  return (
    <GlassPanel level="card" className="!p-5" aria-label="Synthetic AI briefing">
      <div className="flex items-center justify-between gap-3 mb-3">
        <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-brand-teal">
          <BrainCircuit size={14} aria-hidden="true" />
          Synthetic AI output
        </p>
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
            insight.confidence === 'high'
              ? 'border-brand-green/30 bg-brand-green/10 text-brand-green'
              : insight.confidence === 'moderate'
                ? 'border-brand-orange-primary/30 bg-brand-orange-primary/10 text-brand-orange-primary'
                : 'border-brand-red/30 bg-brand-red/10 text-brand-red'
          }`}
        >
          {insight.confidence} confidence
        </span>
      </div>

      <div className="space-y-2.5 text-[13px] leading-relaxed text-text-secondary">
        {insight.body.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </div>

      <div className="mt-4 border-t border-white/5 pt-3 space-y-1.5 text-[11px] text-text-muted">
        <p>
          Evidence coverage: <span className="text-text-secondary">{insight.evidenceCoverage}</span> ·
          Human review:{' '}
          <span
            className={
              insight.humanReview === 'required' ? 'text-brand-red font-semibold' : 'text-text-secondary'
            }
          >
            {insight.humanReview.replace('-', ' ')}
          </span>
        </p>
        <details>
          <summary className="cursor-pointer flex items-center gap-1.5 text-text-secondary hover:text-text-primary transition-soft">
            <ShieldQuestion size={12} aria-hidden="true" />
            Assumptions & provenance
          </summary>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {insight.assumptions.map((a) => (
              <li key={a}>{a}</li>
            ))}
          </ul>
        </details>
      </div>
    </GlassPanel>
  );
}
