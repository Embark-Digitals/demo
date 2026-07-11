import { ArrowRight, Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import { GlassPanel } from '../components/ui/GlassPanel';
import { SectionHeading } from '../components/ui/SectionHeading';
import { MetricCard } from '../components/ui/MetricCard';
import { SeverityBadge } from '../components/ui/badges';
import { ScoreRing } from '../components/ui/ScoreRing';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { SentimentDonut } from '../components/charts/SentimentDonut';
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
    <div className="space-y-4">
      <SectionHeading
        level={1}
        kicker="Intelligence Pulse"
        title="What the conversation is telling us"
        description="A live-styled executive view of sentiment, topics and risks across monitored public conversations."
        actions={
          <Link
            to="/message-lab"
            className="transition-soft inline-flex items-center gap-2 rounded-full border border-brand-blue/40 bg-brand-blue px-5 py-2.5 text-sm font-medium text-white shadow-glow hover:bg-brand-blue/85"
          >
            Test a new message
            <ArrowRight size={15} aria-hidden="true" />
          </Link>
        }
      />
      <DemoDisclaimer />

      {/* KPI tiles */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {metrics.map((m) => (
          <MetricCard key={m.id} metric={m} />
        ))}
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {/* Sentiment */}
        <GlassPanel className="xl:col-span-1">
          <SectionHeading title="Overall sentiment" description="Share of tracked conversation by tone." />
          <SentimentDonut
            positive={latest.positive}
            neutral={latest.neutral}
            concerned={latest.concerned}
          />
        </GlassPanel>

        {/* Sentiment trend */}
        <GlassPanel className="xl:col-span-2">
          <SectionHeading
            title="Sentiment over time"
            description="Positive, neutral and concerned share of conversation, by day."
          />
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
        </GlassPanel>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        {/* Topics */}
        <GlassPanel>
          <SectionHeading title="Top topics" description="What is driving the conversation." />
          <TopicBarChart
            data={topics.map((t) => ({ label: t.label, share: t.share }))}
            summary={`Top topics by share of conversation, led by ${topics[0].label} at ${topics[0].share}%.`}
          />
        </GlassPanel>

        {/* Geography */}
        <GlassPanel>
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

        {/* Confidence score */}
        <GlassPanel className="flex flex-col">
          <SectionHeading
            title="Communication confidence"
            description="Composite of clarity, trust and consistency signals from recent messages."
          />
          <div className="flex flex-1 flex-col items-center justify-center gap-3 py-2">
            <ScoreRing score={72} label="Confidence" tone="blue" />
            <p className="max-w-xs text-center text-xs text-text-muted">
              Trending upward as application-process questions receive clearer answers.
            </p>
          </div>
        </GlassPanel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        {/* Alerts */}
        <GlassPanel>
          <SectionHeading
            title="Alerts & notifications"
            description="Early warnings on risks, trends and opportunities."
            actions={<Bell size={16} className="text-text-muted" aria-hidden="true" />}
          />
          <ul className="space-y-3">
            {alerts.map((a) => (
              <li key={a.id} className="rounded-2xl border border-white/10 bg-white/4 p-4">
                <div className="mb-1.5 flex flex-wrap items-center justify-between gap-2">
                  <SeverityBadge severity={a.severity} />
                  <span className="text-xs text-text-muted">{a.minutesAgo} min ago</span>
                </div>
                <p className="text-sm font-medium">{a.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">{a.detail}</p>
              </li>
            ))}
          </ul>
        </GlassPanel>

        {/* Intelligence brief */}
        <GlassPanel>
          <SectionHeading title={intelligenceBrief.title} description={intelligenceBrief.period} />
          <ul className="list-disc space-y-2 pl-5 text-sm text-text-secondary">
            {intelligenceBrief.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
          <div className="mt-4 rounded-2xl border border-brand-teal/25 bg-brand-teal/10 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-teal">
              Recommended next action
            </p>
            <p className="mt-1 text-sm">{intelligenceBrief.nextAction}</p>
            <Link
              to="/message-lab"
              className="transition-soft mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-brand-teal hover:underline"
            >
              Draft and test the message
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}
