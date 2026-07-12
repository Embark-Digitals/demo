import { ArrowRight, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GlassPanel } from '../components/ui/GlassPanel';
import { MetricCard } from '../components/ui/MetricCard';
import { SeverityBadge } from '../components/ui/badges';
import { ScoreRing } from '../components/ui/ScoreRing';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { TrendChart } from '../components/charts/TrendChart';
import { TopicBarChart } from '../components/charts/TopicBarChart';
import { chartColors } from '../components/charts/chartTheme';
import { intelligenceService } from '../services/mock';
import { intelligenceBrief } from '../data/intelligence';
import { useDemo } from '../app/store';

export function OverviewPage() {
  const { state } = useDemo();
  const metrics = intelligenceService.getOverviewMetrics();
  const series = intelligenceService.getSentimentSeries(state.simulatedDays);
  const latest = series[series.length - 1];
  const topics = intelligenceService.getTopics();
  const alerts = intelligenceService.getAlerts();

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      {/* Primary Operating Canvas (Left) */}
      <div className="flex-1 flex flex-col gap-6 min-w-0">
        <h1 className="sr-only">What the conversation is telling us</h1>
        <DemoDisclaimer />

        {/* Top Summary Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {metrics.map((m) => (
            <MetricCard key={m.id} metric={m} />
          ))}
        </div>

        {/* Primary Analytical Canvas */}
        <GlassPanel level="panel" className="flex flex-col flex-1 min-h-[400px]">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Intelligence Pulse</h2>
              <p className="text-sm text-text-secondary mt-1">Sentiment trajectory over time.</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium text-text-secondary">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-brand-orange-primary shadow-[0_0_8px_rgba(234,88,12,0.6)]"></span>{' '}
                Positive
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-brand-teal shadow-[0_0_8px_rgba(13,148,136,0.6)]"></span>{' '}
                Concerned
              </span>
            </div>
          </div>

          <div className="flex-1 h-full min-h-[300px]">
            <TrendChart
              data={series}
              xKey="day"
              unit="%"
              summary={`Sentiment trend: positive moved from ${series[0].positive}% to ${latest.positive}%.`}
              series={[
                { key: 'positive', label: 'Positive', color: chartColors.primary },
                { key: 'concerned', label: 'Concerned', color: chartColors.secondary },
              ]}
            />
          </div>
        </GlassPanel>

        {/* Lower Supporting Modules */}
        <div className="grid gap-6 xl:grid-cols-2">
          <GlassPanel level="panel">
            <h3 className="text-base font-semibold text-white mb-4">Top Drivers</h3>
            <TopicBarChart
              data={topics.map((t) => ({ label: t.label, share: t.share }))}
              summary={`Top topics by share of conversation.`}
              color={chartColors.primary}
            />
          </GlassPanel>

          <GlassPanel level="panel">
            <h3 className="text-base font-semibold text-white mb-4">{intelligenceBrief.title}</h3>
            <ul className="list-disc space-y-2.5 pl-5 text-sm text-text-secondary">
              {intelligenceBrief.points.map((p) => (
                <li key={p} className="leading-relaxed">
                  {p}
                </li>
              ))}
            </ul>
          </GlassPanel>
        </div>
      </div>

      {/* Contextual Right Rail */}
      <aside className="w-full lg:w-80 shrink-0 flex flex-col gap-6">
        {/* Confidence Ring */}
        <GlassPanel
          level="panel"
          className="relative overflow-hidden flex flex-col items-center justify-center p-8 text-center"
        >
          <div
            className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-brand-orange-primary/10 blur-[50px] pointer-events-none"
            aria-hidden="true"
          />
          <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-6">
            Communication Confidence
          </h2>
          <ScoreRing score={72} label="Confidence" tone="blue" />
          <p className="mt-6 text-sm font-medium text-text-secondary leading-relaxed relative z-10">
            Trending upward as core messaging resonates.
          </p>
        </GlassPanel>

        {/* Primary Action */}
        <GlassPanel
          level="panel"
          className="border-brand-orange-primary/30 bg-gradient-to-br from-brand-orange-primary/10 to-transparent relative overflow-hidden group"
        >
          <div
            className="absolute top-0 right-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-brand-orange-primary/20 blur-[40px] pointer-events-none transition-colors group-hover:bg-brand-orange-primary/30"
            aria-hidden="true"
          />
          <p className="text-xs font-bold uppercase tracking-widest text-brand-orange-primary relative z-10">
            Opportunity
          </p>
          <p className="mt-2 text-base font-medium leading-relaxed text-white relative z-10">
            {intelligenceBrief.nextAction}
          </p>
          <Link
            to="/message-lab"
            className="transition-soft mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-orange-primary px-4 py-3 text-sm font-bold text-white hover:bg-brand-orange-bright shadow-[inset_0_1px_1px_rgba(255,255,255,0.3),0_4px_15px_rgba(234,88,12,0.4)] relative z-10"
          >
            Test New Message
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </GlassPanel>

        {/* Alerts */}
        <GlassPanel level="panel" className="flex-1 min-h-[300px]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
              Alerts
            </h3>
            <Bell size={16} className="text-text-muted" aria-hidden="true" />
          </div>
          <ul className="space-y-3">
            {alerts.slice(0, 3).map((a) => (
              <li
                key={a.id}
                className="surface-card p-4 transition-soft hover:bg-surface-panel/80 rounded-xl group cursor-default"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <SeverityBadge severity={a.severity} />
                  <span className="text-[11px] font-medium text-text-muted group-hover:text-text-secondary transition-colors">
                    {a.minutesAgo} min
                  </span>
                </div>
                <p className="text-sm font-semibold text-white/90 group-hover:text-white transition-colors">
                  {a.title}
                </p>
              </li>
            ))}
          </ul>
        </GlassPanel>
      </aside>
    </div>
  );
}
