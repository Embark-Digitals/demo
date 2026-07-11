import { TrendingDown, TrendingUp, Minus } from 'lucide-react';
import type { IntelligenceMetric } from '../../types/domain';
import { GlassPanel } from './GlassPanel';

/** Stat tile: label · value · signed delta with direction icon (never colour alone). */
export function MetricCard({ metric }: { metric: IntelligenceMetric }) {
  const goodMove =
    metric.trend === 'flat' ? null : (metric.trend === 'up') === metric.upIsGood;
  const deltaColor =
    goodMove === null ? 'text-text-secondary' : goodMove ? 'text-brand-green' : 'text-brand-red';
  const TrendIcon =
    metric.trend === 'up' ? TrendingUp : metric.trend === 'down' ? TrendingDown : Minus;

  return (
    <GlassPanel as="article" className="min-w-0" aria-label={`${metric.label}: ${metric.value}`}>
      <p className="text-xs font-medium uppercase tracking-wide text-text-muted">{metric.label}</p>
      <p className="mt-2 text-2xl font-semibold sm:text-3xl">{metric.value}</p>
      <p className={`mt-1 flex items-center gap-1.5 text-sm ${deltaColor}`}>
        <TrendIcon size={15} aria-hidden="true" />
        <span>{metric.delta}</span>
      </p>
      <p className="mt-2 text-xs leading-relaxed text-text-muted">{metric.description}</p>
    </GlassPanel>
  );
}
