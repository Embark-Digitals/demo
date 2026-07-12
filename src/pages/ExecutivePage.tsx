import { useMemo, useState } from 'react';
import { ArrowDownRight, ArrowUpRight, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Button } from '../components/ui/Button';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { PageHeader, StatChip, fieldClass } from '../components/enterprise/common';
import { TrendChart } from '../components/charts/TrendChart';
import { TopicBarChart } from '../components/charts/TopicBarChart';
import { chartColors } from '../components/charts/chartTheme';
import { RecordDrawer, RecordRow } from '../components/enterprise/records';
import { AIInsightCard } from '../components/enterprise/AIInsightCard';
import { ExportMenu } from '../components/enterprise/ExportMenu';
import { useDemo, DEFAULT_DASHBOARD_WIDGETS } from '../app/store';
import {
  executiveKpis,
  geoDistribution,
  mentionsByDay,
  reputationByMonth,
  sentimentByDay,
  topicDistribution,
} from '../services/enterprise/aggregates';
import { getAlert, getArticle, getBroadcast, getPost, getStakeholder } from '../services/enterprise/demoDataEngine';
import type { SearchHit } from '../types/enterprise';

const PERIODS = [
  { label: 'Last 30 days', days: 30 },
  { label: 'Last 90 days', days: 90 },
  { label: 'Last 12 months', months: 12 },
  { label: 'Ten-year view', months: 120 },
];

const WIDGET_LABELS: Record<string, string> = {
  kpis: 'Executive KPIs',
  reputation: 'Reputation trend',
  sentiment: 'Public sentiment',
  mentions: 'Conversation volume',
  topics: 'Priority issues',
  geo: 'Geographic heat',
  briefing: 'Live executive briefing',
};

export default function ExecutivePage() {
  const { state, dispatch } = useDemo();
  const simMinutes = state.enterprise.clock.simMinutes;
  const [periodIdx, setPeriodIdx] = useState(0);
  const [drill, setDrill] = useState<{ label: string; category: string; count: number } | null>(null);
  const [open, setOpen] = useState<SearchHit | null>(null);
  const [customising, setCustomising] = useState(false);

  const period = PERIODS[periodIdx];
  const widgets = state.enterprise.dashboardWidgets;
  const kpis = useMemo(() => executiveKpis(simMinutes), [simMinutes]);

  const reputation = useMemo(() => reputationByMonth(period.months ?? 3), [period]);
  const sentiment = useMemo(
    () => sentimentByDay(Math.min(period.days ?? 30, 90), simMinutes),
    [period, simMinutes],
  );
  const mentions = useMemo(
    () => mentionsByDay(Math.min(period.days ?? 30, 90), simMinutes),
    [period, simMinutes],
  );

  const DRILL_GENERATORS: Record<string, (i: number) => SearchHit> = {
    posts: getPost,
    articles: getArticle,
    broadcasts: getBroadcast,
    alerts: getAlert,
    stakeholders: getStakeholder,
  };

  const drillInto = (category: string, label: string) => setDrill({ label, category, count: 6 });

  const drillHits: SearchHit[] = drill
    ? Array.from({ length: drill.count }, (_, i) => (DRILL_GENERATORS[drill.category] ?? getPost)(i))
    : [];

  const toggleWidget = (id: string) => {
    dispatch({
      type: 'dashboard-widgets',
      widgets: widgets.includes(id) ? widgets.filter((w) => w !== id) : [...widgets, id],
    });
  };

  const show = (id: string) => widgets.includes(id);

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Executive Centre"
        description="Organisation-level intelligence: reputation, tone, risk and campaign performance — every figure drills into the simulated records behind it."
        actions={
          <>
            <label className="flex items-center gap-2 text-xs text-text-muted">
              Period
              <select
                className={fieldClass}
                value={periodIdx}
                onChange={(e) => setPeriodIdx(Number(e.target.value))}
              >
                {PERIODS.map((p, i) => (
                  <option key={p.label} value={i}>
                    {p.label}
                  </option>
                ))}
              </select>
            </label>
            <ExportMenu
              filename="insight360-executive-kpis"
              title="Executive KPI summary"
              rows={kpis.map((k) => ({ kpi: k.label, value: k.value, delta: k.delta }))}
            />
            <Button variant="ghost" onClick={() => setCustomising((c) => !c)}>
              {customising ? 'Done customising' : 'Customise dashboard'}
            </Button>
          </>
        }
      />

      {customising && (
        <GlassPanel level="card" className="!p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-widest text-text-secondary">
              Widgets
            </span>
            {Object.entries(WIDGET_LABELS).map(([id, label]) => (
              <button
                key={id}
                type="button"
                aria-pressed={show(id)}
                onClick={() => toggleWidget(id)}
                className={`transition-soft inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
                  show(id)
                    ? 'border-brand-teal/40 bg-brand-teal/10 text-brand-teal'
                    : 'border-white/10 bg-white/5 text-text-muted hover:text-text-secondary'
                }`}
              >
                {show(id) ? <Eye size={11} aria-hidden="true" /> : <EyeOff size={11} aria-hidden="true" />}
                {label}
              </button>
            ))}
            <Button
              variant="ghost"
              className="!px-3 !py-1 !text-xs"
              onClick={() => dispatch({ type: 'dashboard-widgets', widgets: [...DEFAULT_DASHBOARD_WIDGETS] })}
              icon={<RotateCcw size={11} aria-hidden="true" />}
            >
              Reset layout
            </Button>
            <span className="text-[11px] text-text-muted">Layout persists locally.</span>
          </div>
        </GlassPanel>
      )}

      {/* KPI strip */}
      {show('kpis') && (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {kpis.map((k) => (
            <button
              key={k.id}
              type="button"
              onClick={() => drillInto(k.drillCategory, k.label)}
              className="text-left surface-card rounded-2xl p-5 transition-soft hover:border-white/15 border border-white/5 group"
            >
              <p className="text-[11px] font-bold uppercase tracking-widest text-text-muted">{k.label}</p>
              <p className="mt-2 text-2xl font-bold text-white tabular-nums">{k.value}</p>
              <p
                className={`mt-1 flex items-center gap-1.5 text-xs font-medium ${
                  k.up === k.upIsGood ? 'text-brand-green' : 'text-brand-red'
                }`}
              >
                {k.up ? (
                  <ArrowUpRight size={13} aria-hidden="true" />
                ) : (
                  <ArrowDownRight size={13} aria-hidden="true" />
                )}
                {k.delta}
              </p>
              <p className="mt-2 text-[11px] text-text-muted opacity-0 group-hover:opacity-100 transition-opacity">
                Select to open supporting records
              </p>
            </button>
          ))}
        </div>
      )}

      {/* Drill-down */}
      {drill && (
        <GlassPanel level="card" className="!p-5">
          <div className="flex items-center justify-between gap-3 mb-3">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary">
              Supporting records — {drill.label}
            </h2>
            <Button variant="ghost" className="!px-3 !py-1 !text-xs" onClick={() => setDrill(null)}>
              Close
            </Button>
          </div>
          <ul className="grid gap-2.5 md:grid-cols-2">
            {drillHits.map((h) => (
              <RecordRow key={h.id} hit={h} onOpen={setOpen} />
            ))}
          </ul>
          {drill.count < 24 && (
            <div className="mt-3 flex justify-center">
              <Button
                variant="ghost"
                className="!px-4 !py-1.5 !text-xs"
                onClick={() => setDrill({ ...drill, count: Math.min(24, drill.count + 6) })}
              >
                Show more supporting records
              </Button>
            </div>
          )}
        </GlassPanel>
      )}

      <div className="grid gap-6 xl:grid-cols-2">
        {show('reputation') && (
          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Reputation index — {period.label.toLowerCase()}
            </h2>
            <TrendChart
              data={reputation}
              xKey="label"
              height={200}
              yDomain={[30, 100]}
              summary={`Reputation index over ${reputation.length} months, now ${reputation[reputation.length - 1].value}.`}
              series={[{ key: 'value', label: 'Reputation', color: chartColors.primary }]}
            />
          </GlassPanel>
        )}

        {show('sentiment') && (
          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Public sentiment
            </h2>
            <TrendChart
              data={sentiment}
              xKey="label"
              unit="%"
              height={200}
              summary={`Sentiment: positive now ${sentiment[sentiment.length - 1].positive}%.`}
              series={[
                { key: 'positive', label: 'Positive', color: chartColors.primary },
                { key: 'concerned', label: 'Concerned', color: chartColors.secondary },
              ]}
            />
          </GlassPanel>
        )}

        {show('mentions') && (
          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Conversation volume
            </h2>
            <TrendChart
              data={mentions}
              xKey="label"
              height={200}
              summary={`Mentions per day, latest ${mentions[mentions.length - 1].value}.`}
              series={[{ key: 'value', label: 'Mentions', color: chartColors.primary }]}
            />
          </GlassPanel>
        )}

        {show('topics') && (
          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Priority issues
            </h2>
            <TopicBarChart
              data={topicDistribution().slice(0, 7).map((t) => ({ label: t.label, share: t.value }))}
              summary={`Priority issues led by ${topicDistribution()[0].label}.`}
              height={220}
              color={chartColors.primary}
            />
          </GlassPanel>
        )}

        {show('geo') && (
          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Geographic heat
            </h2>
            <TopicBarChart
              data={geoDistribution().map((g) => ({ label: g.label, share: g.value }))}
              summary={`Conversation concentration led by ${geoDistribution()[0].label}.`}
              height={240}
              color={chartColors.secondary}
            />
          </GlassPanel>
        )}

        {show('briefing') && (
          <AIInsightCard module="executive" topicId="application-process" />
        )}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <StatChip label="History depth" value="10 years" />
        <StatChip label="Sim time offset" value={`${Math.floor(simMinutes / 60)}h ${simMinutes % 60}m`} />
      </div>

      <RecordDrawer hit={open} onClose={() => setOpen(null)} />
    </div>
  );
}
