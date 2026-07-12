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
    <div className="flex flex-col gap-6">
      <DemoDisclaimer />

      <div className="flex flex-col md:flex-row items-start md:items-end justify-between gap-4">
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">Monitoring & Intelligence</h1>
          <p className="text-sm text-text-secondary mt-1">
            Live trends, emerging topics and the observed response used by the learning loop.
          </p>
          <p
            className="text-[11px] font-semibold uppercase tracking-wider text-text-muted mt-3"
            aria-live="polite"
          >
            Timeline: 7 base days
            {state.simulatedDays > 0 ? ` + ${state.simulatedDays} simulated` : ''}
            {messageOut
              ? ' — approved message in circulation.'
              : ' — approve message in Governance first.'}
          </p>
        </div>
        <Button
          variant={canSimulate ? 'primary' : 'secondary'}
          onClick={() => dispatch({ type: 'simulate-day' })}
          disabled={!canSimulate}
          icon={<CalendarPlus size={15} aria-hidden="true" />}
          className="py-2.5 px-5 text-[13px]"
        >
          {canSimulate ? 'Simulate next day' : 'Simulation complete'}
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassPanel level="panel" className="!p-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            Sentiment Trend
          </h2>
          <div className="h-[240px]">
            <TrendChart
              data={series}
              xKey="day"
              unit="%"
              summary={`Sentiment trend across ${series.length} days.`}
              series={[
                { key: 'positive', label: 'Positive', color: chartColors.primary },
                { key: 'concerned', label: 'Concerned', color: chartColors.secondary },
              ]}
            />
          </div>
        </GlassPanel>

        <GlassPanel level="panel" className="!p-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            Mention Volume
          </h2>
          <div className="h-[240px]">
            <TrendChart
              data={series}
              xKey="day"
              summary={`Mention volume across ${series.length} days.`}
              series={[{ key: 'mentions', label: 'Mentions', color: chartColors.series[0] }]}
            />
          </div>
        </GlassPanel>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <GlassPanel level="panel" className="!p-5 flex flex-col">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            Share of Voice
          </h2>
          <div className="flex-1 min-h-[180px]">
            <TrendChart
              data={series}
              xKey="day"
              unit="%"
              yDomain={[0, 60]}
              summary={`Share of voice across ${series.length} days.`}
              series={[
                { key: 'shareOfVoice', label: 'Share of voice', color: chartColors.series[1] },
              ]}
            />
          </div>
        </GlassPanel>

        <GlassPanel level="panel" className="!p-5 flex flex-col">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            Emerging Topics
          </h2>
          <div className="flex-1 min-h-[140px]">
            <TopicBarChart
              data={topics
                .filter((t) => t.emerging)
                .map((t) => ({ label: t.label, share: t.share }))}
              summary="Emerging topics"
              height={140}
              color={chartColors.primary}
            />
          </div>
          <ul className="mt-4 space-y-2 text-[11px] font-medium text-text-muted">
            {topics
              .filter((t) => t.emerging)
              .map((t) => (
                <li key={t.id} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-brand-orange-primary/50"></span>
                  <span className="text-white">{t.label}</span> —{' '}
                  <span className="capitalize">{t.sentiment}</span>
                </li>
              ))}
          </ul>
        </GlassPanel>

        <GlassPanel level="panel" className="!p-5 flex flex-col">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            Channel Mix
          </h2>
          <div className="flex-1 min-h-[180px]">
            <TopicBarChart
              data={channels.map((c) => ({ label: c.channel, share: c.share }))}
              summary="Channel mix"
              height={180}
              color={chartColors.series[3]}
            />
          </div>
        </GlassPanel>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <GlassPanel level="panel" className="!p-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            Geographic Distribution
          </h2>
          <div className="min-h-[180px]">
            <TopicBarChart
              data={regions.map((r) => ({ label: r.region, share: r.share }))}
              summary="Geographic distribution"
              color={chartColors.series[2]}
            />
          </div>
        </GlassPanel>

        <GlassPanel level="panel" className="!p-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            System Alerts
          </h2>
          <ul className="space-y-3">
            {alerts.slice(0, 3).map((a) => (
              <li
                key={a.id}
                className="rounded-xl border border-white/5 bg-ink-900/50 p-4 transition-soft hover:bg-ink-900"
              >
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <SeverityBadge severity={a.severity} />
                  <span className="text-[11px] font-medium text-text-muted">
                    {a.minutesAgo} min
                  </span>
                </div>
                <p className="text-[13px] font-semibold text-white">{a.title}</p>
              </li>
            ))}
          </ul>
        </GlassPanel>
      </div>

      {/* Predicted vs observed */}
      <GlassPanel level="panel" className="!p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-orange-primary/5 rounded-full blur-[60px] pointer-events-none" />
        <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-2 relative z-10">
          Learning Loop
        </h2>
        <h3 className="text-base font-bold text-white mb-6 relative z-10">
          Predicted vs. Observed Response
        </h3>

        <div className="bg-ink-950/50 rounded-2xl p-5 border border-white/5 relative z-10">
          <div style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={calibration}
                margin={{ top: 8, right: 12, bottom: 0, left: -14 }}
                barSize={12}
                barGap={4}
              >
                <CartesianGrid stroke={chartColors.grid} vertical={false} />
                <XAxis
                  dataKey="dimension"
                  tickLine={false}
                  axisLine={{ stroke: chartColors.grid }}
                  interval={0}
                  tick={{ fontSize: 11, fill: '#94A3B8' }}
                />
                <YAxis
                  tickLine={false}
                  axisLine={false}
                  domain={[0, 100]}
                  tick={{ fill: '#94A3B8', fontSize: 11 }}
                />
                <Tooltip
                  contentStyle={tooltipStyle}
                  labelStyle={tooltipLabelStyle}
                  cursor={{ fill: 'rgba(255,255,255,0.02)' }}
                />
                <Legend wrapperStyle={{ fontSize: 11, paddingTop: '16px' }} />
                <Bar
                  dataKey="predicted"
                  name="Predicted"
                  fill={chartColors.series[0]}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
                <Bar
                  dataKey="observed"
                  name="Observed"
                  fill={chartColors.series[1]}
                  radius={[4, 4, 0, 0]}
                  isAnimationActive={false}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mt-6 space-y-3 relative z-10">
          {calibration.map((row) => (
            <div
              key={row.dimension}
              className="flex gap-4 rounded-xl border border-white/5 bg-white/5 p-4 transition-soft hover:bg-white/10"
            >
              <GitCompareArrows
                size={18}
                className="shrink-0 text-brand-teal mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-[13px] font-semibold text-white">
                  {row.dimension}: predicted {row.predicted}, observed {row.observed}
                  <span
                    className={`ml-2 text-[12px] font-bold ${
                      row.observed >= row.predicted
                        ? 'text-brand-green'
                        : 'text-brand-orange-primary'
                    }`}
                  >
                    ({row.observed >= row.predicted ? '+' : ''}
                    {row.observed - row.predicted})
                  </span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                  {row.varianceNote}
                </p>
              </div>
            </div>
          ))}
          <p className="text-[11px] font-semibold uppercase tracking-wider text-text-muted mt-4">
            Variance between prediction and outcome tunes segment weights and context adjustments.
          </p>
        </div>
      </GlassPanel>
    </div>
  );
}
