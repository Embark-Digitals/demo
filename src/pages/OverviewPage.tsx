import { ArrowRight, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GlassPanel } from '../components/ui/GlassPanel';
import { SectionHeading } from '../components/ui/SectionHeading';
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
  const regions = intelligenceService.getRegions();

  return (
    <div className="space-y-6">
      <SectionHeading
        level={1}
        kicker="Intelligence Pulse"
        title="What the conversation is telling us"
        description="A live-styled executive view of sentiment, topics and risks across monitored public conversations."
        actions={
          <Link
            to="/message-lab"
            className="transition-soft inline-flex items-center gap-2 rounded-full border border-brand-blue/30 bg-brand-blue/15 px-6 py-3 text-sm font-semibold text-brand-blue shadow-[0_0_15px_rgba(56,189,248,0.15)] hover:bg-brand-blue/25 hover:border-brand-blue/50"
          >
            Test a new message
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        }
      />
      <DemoDisclaimer />

      {/* Primary Executive Row */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Sentiment trend (Primary Visual) */}
        <GlassPanel level="panel" className="xl:col-span-2">
          <SectionHeading
            title="Sentiment Trajectory"
            description="Positive, neutral and concerned share of conversation over time."
          />
          <div className="mt-4">
            <TrendChart
              data={series}
              xKey="day"
              unit="%"
              summary={`Sentiment trend over ${series.length} days: positive sentiment moved from ${series[0].positive}% to ${latest.positive}%, concerned sentiment from ${series[0].concerned}% to ${latest.concerned}%.`}
              series={[
                { key: 'positive', label: 'Positive', color: chartColors.positive },
                { key: 'neutral', label: 'Neutral', color: chartColors.neutral },
                { key: 'concerned', label: 'Concerned', color: chartColors.concerned },
              ]}
            />
          </div>
        </GlassPanel>

        {/* Confidence score (Significant Circular Indicator) & Top Alert */}
        <div className="flex flex-col gap-6 xl:col-span-1">
          <GlassPanel level="panel" className="flex flex-1 flex-col relative overflow-hidden">
            {/* Soft background glow for confidence */}
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-brand-teal/10 blur-3xl" aria-hidden="true" />
            
            <SectionHeading
              title="Communication Confidence"
              description="Composite of clarity, trust and consistency signals."
            />
            <div className="flex flex-1 flex-col items-center justify-center gap-4 py-4 relative z-10">
              <ScoreRing score={72} label="Confidence" tone="blue" />
              <p className="max-w-xs text-center text-sm font-medium text-text-secondary">
                Trending upward as application questions receive clearer answers.
              </p>
            </div>
          </GlassPanel>
        </div>
      </div>

      {/* Supporting Metric Strip */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
        {metrics.map((m) => (
          <MetricCard key={m.id} metric={m} />
        ))}
      </div>

      {/* Secondary Analysis Row */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Topics */}
        <GlassPanel level="panel">
          <SectionHeading title="Top Drivers" description="What is driving the conversation." />
          <TopicBarChart
            data={topics.map((t) => ({ label: t.label, share: t.share }))}
            summary={`Top topics by share of conversation, led by ${topics[0].label} at ${topics[0].share}%.`}
          />
        </GlassPanel>

        {/* Intelligence brief */}
        <GlassPanel level="panel" className="xl:col-span-2">
          <SectionHeading title={intelligenceBrief.title} description={intelligenceBrief.period} />
          
          <div className="grid gap-6 sm:grid-cols-2 mt-4">
            <ul className="list-disc space-y-3 pl-5 text-sm text-text-secondary">
              {intelligenceBrief.points.map((p) => (
                <li key={p} className="leading-relaxed">{p}</li>
              ))}
            </ul>
            
            <div className="flex flex-col justify-center rounded-2xl border border-brand-amber/20 bg-brand-amber/5 p-6 relative overflow-hidden">
              <div className="absolute right-0 top-0 h-32 w-32 -translate-y-1/2 translate-x-1/2 rounded-full bg-brand-amber/10 blur-2xl" aria-hidden="true" />
              <p className="text-xs font-bold uppercase tracking-widest text-brand-amber relative z-10">
                Recommended Action
              </p>
              <p className="mt-3 text-base font-medium leading-relaxed text-white relative z-10">
                {intelligenceBrief.nextAction}
              </p>
              <Link
                to="/message-lab"
                className="transition-soft mt-6 inline-flex w-fit items-center gap-2 rounded-xl bg-brand-amber/15 px-4 py-2 text-sm font-semibold text-brand-amber hover:bg-brand-amber/25 relative z-10"
              >
                Draft and test message
                <ArrowRight size={15} aria-hidden="true" />
              </Link>
            </div>
          </div>
        </GlassPanel>
      </div>

      {/* Tertiary Row: Alerts and Geo */}
      <div className="grid gap-6 xl:grid-cols-2">
        <GlassPanel level="panel">
          <SectionHeading
            title="Geographic distribution"
            description="Where conversations originate."
          />
          <TopicBarChart
            data={regions.map((r) => ({ label: r.region, share: r.share }))}
            summary={`Geographic distribution of conversation, led by ${regions[0].region} at ${regions[0].share}%.`}
            color={chartColors.series[1]}
          />
        </GlassPanel>

        <GlassPanel level="panel">
          <SectionHeading
            title="Alerts & notifications"
            description="Early warnings on risks, trends and opportunities."
            actions={<Bell size={18} className="text-text-muted" aria-hidden="true" />}
          />
          <ul className="space-y-4 mt-2">
            {alerts.map((a) => (
              <li key={a.id} className="surface-card p-5 transition-soft hover:bg-surface-panel">
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <SeverityBadge severity={a.severity} />
                  <span className="text-xs font-medium text-text-muted">{a.minutesAgo} min ago</span>
                </div>
                <p className="text-sm font-semibold text-white">{a.title}</p>
                <p className="mt-1 text-sm leading-relaxed text-text-secondary">{a.detail}</p>
              </li>
            ))}
          </ul>
        </GlassPanel>
      </div>
    </div>
  );
}
