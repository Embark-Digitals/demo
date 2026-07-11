import { CalendarPlus, GitCompareArrows } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { GlassPanel } from '../components/ui/GlassPanel';
import { SectionHeading } from '../components/ui/SectionHeading';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { Button } from '../components/ui/Button';
import { SeverityBadge } from '../components/ui/badges';
import { TrendChart } from '../components/charts/TrendChart';
import { TopicBarChart } from '../components/charts/TopicBarChart';
import { chartColors, tooltipLabelStyle, tooltipStyle } from '../components/charts/chartTheme';
import { intelligenceService } from '../services/mock';
import { useDemo } from '../app/store';

export function MonitoringPage() {
  const { state, dispatch } = useDemo();
  const series = intelligenceService.getSentimentSeries(state.simulatedDays);
  const topics = intelligenceService.getTopics();
  const alerts = intelligenceService.getAlerts();
  const regions = intelligenceService.getRegions();
  const channels = intelligenceService.getChannelMix();
  const calibration = intelligenceService.getCalibration(state.analysis);
  const canSimulate = state.simulatedDays < intelligenceService.maxSimulatedDays;
  const messageOut = state.stage === 'approved-simulated';

  return (
    <div className="space-y-4">
      <SectionHeading
        level={1}
        kicker="Monitoring"
        title="The conversation after the message"
        description="A live-intelligence simulation: trends, emerging topics and the illustrative observed response used by the learning loop."
        actions={
          <Button
            variant="primary"
            onClick={() => dispatch({ type: 'simulate-day' })}
            disabled={!canSimulate}
            icon={<CalendarPlus size={14} aria-hidden="true" />}
          >
            {canSimulate ? 'Simulate next day' : 'Simulation complete'}
          </Button>
        }
      />
      <DemoDisclaimer />

      <p className="text-xs text-text-muted" aria-live="polite">
        Timeline: 7 base days{state.simulatedDays > 0 ? ` + ${state.simulatedDays} simulated` : ''}
        {messageOut
          ? ' — the approved message is in simulated circulation.'
          : ' — approve the message in Governance to frame the post-message view.'}
      </p>

      <div className="grid gap-4 xl:grid-cols-2">
        <GlassPanel>
          <SectionHeading title="Sentiment trend" description="Tone of conversation by day." />
          <TrendChart
            data={series}
            xKey="day"
            unit="%"
            summary={`Sentiment trend across ${series.length} days: positive from ${series[0].positive}% to ${series[series.length - 1].positive}%.`}
            series={[
              { key: 'positive', label: 'Positive', color: chartColors.positive },
              { key: 'neutral', label: 'Neutral', color: chartColors.neutral },
              { key: 'concerned', label: 'Concerned', color: chartColors.concerned },
            ]}
          />
        </GlassPanel>

        <GlassPanel>
          <SectionHeading
            title="Mention volume"
            description="Total tracked mentions per day across monitored channels."
          />
          <TrendChart
            data={series}
            xKey="day"
            summary={`Mention volume across ${series.length} days, from ${series[0].mentions} to ${series[series.length - 1].mentions} mentions.`}
            series={[{ key: 'mentions', label: 'Mentions', color: chartColors.series[0] }]}
          />
        </GlassPanel>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <GlassPanel>
          <SectionHeading title="Share of voice" description="Programme share of the topic conversation." />
          <TrendChart
            data={series}
            xKey="day"
            unit="%"
            yDomain={[0, 60]}
            summary={`Share of voice across ${series.length} days, from ${series[0].shareOfVoice}% to ${series[series.length - 1].shareOfVoice}%.`}
            series={[{ key: 'shareOfVoice', label: 'Share of voice', color: chartColors.series[1] }]}
          />
        </GlassPanel>

        <GlassPanel>
          <SectionHeading title="Emerging topics" description="Topics gaining conversation share." />
          <TopicBarChart
            data={topics.filter((t) => t.emerging).map((t) => ({ label: t.label, share: t.share }))}
            summary="Emerging topics: application process and data & connectivity costs."
            height={140}
            color={chartColors.series[2]}
          />
          <ul className="mt-2 space-y-1 text-xs text-text-muted">
            {topics
              .filter((t) => t.emerging)
              .map((t) => (
                <li key={t.id}>
                  <span className="font-medium text-text-secondary">{t.label}</span> — sentiment{' '}
                  {t.sentiment}.
                </li>
              ))}
          </ul>
        </GlassPanel>

        <GlassPanel>
          <SectionHeading title="Channel mix" description="Where the conversation happens." />
          <TopicBarChart
            data={channels.map((c) => ({ label: c.channel, share: c.share }))}
            summary={`Channel mix led by ${channels[0].channel} at ${channels[0].share}%.`}
            height={180}
            color={chartColors.series[3]}
          />
        </GlassPanel>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <GlassPanel>
          <SectionHeading title="Geographic distribution" description="Conversation origin by province." />
          <TopicBarChart
            data={regions.map((r) => ({ label: r.region, share: r.share }))}
            summary={`Geographic conversation distribution led by ${regions[0].region} at ${regions[0].share}%.`}
            color={chartColors.series[1]}
          />
        </GlassPanel>

        <GlassPanel>
          <SectionHeading title="Alerts" description="Signals worth acting on." />
          <ul className="space-y-3">
            {alerts.slice(0, 3).map((a) => (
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
      </div>

      {/* Predicted vs observed */}
      <GlassPanel>
        <SectionHeading
          kicker="Learning loop"
          title="Predicted versus illustrative observed response"
          description="The demo compares the stress-test prediction with an authored, illustrative observed response. In production this variance would come from measured outcomes and feed model calibration."
        />
        <figure
          role="img"
          aria-label={`Predicted versus observed comparison across ${calibration.length} dimensions. Largest gap: ${
            calibration.reduce((a, b) =>
              Math.abs(a.predicted - a.observed) > Math.abs(b.predicted - b.observed) ? a : b,
            ).dimension
          }.`}
        >
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={calibration}
                margin={{ top: 8, right: 12, bottom: 0, left: -14 }}
                barSize={16}
                barGap={2}
              >
                <CartesianGrid stroke={chartColors.grid} vertical={false} />
                <XAxis
                  dataKey="dimension"
                  tickLine={false}
                  axisLine={{ stroke: chartColors.grid }}
                  interval={0}
                  tick={{ fontSize: 11 }}
                />
                <YAxis tickLine={false} axisLine={false} domain={[0, 100]} />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelStyle={tooltipLabelStyle}
                  cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                />
                <Legend wrapperStyle={{ fontSize: 12 }} />
                <Bar
                  dataKey="predicted"
                  name="Predicted"
                  fill={chartColors.series[0]}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="observed"
                  name="Observed (illustrative)"
                  fill={chartColors.series[1]}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </figure>

        <div className="mt-4 space-y-3">
          {calibration.map((row) => (
            <div key={row.dimension} className="flex gap-3 rounded-2xl border border-white/10 bg-white/4 p-4">
              <GitCompareArrows size={16} className="mt-0.5 shrink-0 text-brand-teal" aria-hidden="true" />
              <div>
                <p className="text-sm font-medium">
                  {row.dimension}: predicted {row.predicted}, observed {row.observed}
                  <span
                    className={`ml-2 text-xs font-semibold ${
                      row.observed >= row.predicted ? 'text-brand-green' : 'text-brand-amber'
                    }`}
                  >
                    ({row.observed >= row.predicted ? '+' : ''}
                    {row.observed - row.predicted})
                  </span>
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">{row.varianceNote}</p>
              </div>
            </div>
          ))}
          <p className="text-xs text-text-muted">
            Variance between prediction and outcome is the raw material of the continuous learning
            loop: it tunes segment weights, context adjustments and future recommendations.
          </p>
        </div>
      </GlassPanel>
    </div>
  );
}
