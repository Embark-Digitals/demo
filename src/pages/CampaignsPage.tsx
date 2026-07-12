import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Archive, ArchiveRestore, Copy, FlaskConical, Megaphone, Plus } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Button } from '../components/ui/Button';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { PageHeader, NoResults, StatChip, fieldClass, usePagination, Paginator } from '../components/enterprise/common';
import { TrendChart } from '../components/charts/TrendChart';
import { chartColors } from '../components/charts/chartTheme';
import { ExportMenu } from '../components/enterprise/ExportMenu';
import { AIInsightCard } from '../components/enterprise/AIInsightCard';
import { useDemo } from '../app/store';
import { getCampaign, topicLabel, topics } from '../services/enterprise/demoDataEngine';
import { campaignSeries } from '../services/enterprise/aggregates';
import type { Campaign } from '../types/enterprise';

const WINDOW = 120;

const STATUS_STYLES: Record<Campaign['status'], string> = {
  active: 'border-brand-green/30 bg-brand-green/10 text-brand-green',
  planned: 'border-brand-teal/30 bg-brand-teal/10 text-brand-teal',
  completed: 'border-white/15 bg-white/5 text-text-secondary',
  archived: 'border-white/10 bg-white/5 text-text-muted',
};

export default function CampaignsPage() {
  const { state, dispatch } = useDemo();
  const navigate = useNavigate();
  const [status, setStatus] = useState('any');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const campaigns = useMemo(() => {
    const seeded = Array.from({ length: WINDOW }, (_, i) => {
      const c = getCampaign(i);
      return state.enterprise.archivedCampaignIds.includes(c.id)
        ? { ...c, status: 'archived' as const }
        : c;
    });
    return [...state.enterprise.userCampaigns, ...seeded].filter((c) => {
      if (status !== 'any' && c.status !== status) return false;
      if (query && !`${c.name} ${c.objective} ${topicLabel(c.topicId)}`.toLowerCase().includes(query.toLowerCase()))
        return false;
      return true;
    });
  }, [status, query, state.enterprise.userCampaigns, state.enterprise.archivedCampaignIds]);

  const { page, setPage, pages, indices } = usePagination(campaigns.length, 9);
  const pageItems = indices.map((i) => campaigns[i]);
  const selected = campaigns.find((c) => c.id === selectedId) ?? null;
  const series = useMemo(
    () => (selected ? campaignSeries(selected.id, 21) : []),
    [selected],
  );

  const createCampaign = () => {
    const scenarioTopic = topics[0];
    const campaign: Campaign = {
      id: `cmp-user-${Date.now()}`,
      kind: 'campaign',
      name: `New ${scenarioTopic.label} Campaign`,
      status: 'planned',
      objective: 'Raise awareness and drive applications',
      topicId: scenarioTopic.id,
      channels: ['Community radio', 'WhatsApp broadcast'],
      audiences: ['Graduates', 'Parents & guardians'],
      startDay: 0,
      budgetIndex: 50,
      performance: 50,
      risk: 'low',
      summary: 'User-created demo campaign. Connect it to the Message Lab to test its first message.',
      userCreated: true,
    };
    dispatch({ type: 'create-campaign', campaign });
    setSelectedId(campaign.id);
  };

  const duplicate = (c: Campaign) => {
    const copy: Campaign = {
      ...c,
      id: `cmp-user-${Date.now()}`,
      name: `${c.name} (copy)`,
      status: 'planned',
      userCreated: true,
    };
    dispatch({ type: 'create-campaign', campaign: copy, note: 'Campaign duplicated' });
    setSelectedId(copy.id);
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Campaign Centre"
        description="Every campaign connects the same simulated records across listening, media, stakeholders, message testing and reports."
        actions={
          <>
            <ExportMenu
              filename="insight360-campaigns"
              title="Campaign list"
              rows={pageItems.map((c) => ({
                id: c.id,
                name: c.name,
                status: c.status,
                topic: topicLabel(c.topicId),
                performance: c.performance,
                risk: c.risk,
                channels: c.channels.join(' | '),
              }))}
            />
            <Button variant="primary" onClick={createCampaign} icon={<Plus size={14} aria-hidden="true" />}>
              Create campaign
            </Button>
          </>
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatChip label="Logical universe" value="520 campaigns" />
        <StatChip label="Workspace window" value={`${WINDOW + state.enterprise.userCampaigns.length}`} />
        <StatChip label="Matching" value={String(campaigns.length)} />
      </div>

      <GlassPanel level="panel" className="!p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Megaphone size={16} className="text-brand-orange-primary shrink-0" aria-hidden="true" />
          <label htmlFor="cmp-search" className="sr-only">
            Search campaigns
          </label>
          <input
            id="cmp-search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(0); }}
            placeholder="Search campaigns…"
            className={`${fieldClass} flex-1 min-w-[180px]`}
          />
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Status
            <select className={fieldClass} value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }}>
              {['any', 'active', 'planned', 'completed', 'archived'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
      </GlassPanel>

      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          {pageItems.length === 0 ? (
            <NoResults query={query} onClear={() => { setStatus('any'); setQuery(''); }} />
          ) : (
            <>
              <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                {pageItems.map((c) => (
                  <GlassPanel key={c.id} level="card" className={`!p-5 ${selectedId === c.id ? 'border-brand-orange-primary/40' : ''}`}>
                    <button type="button" onClick={() => setSelectedId(c.id)} className="w-full text-left group">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`inline-flex rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${STATUS_STYLES[c.status]}`}>
                          {c.status}
                        </span>
                        <span className="text-[11px] tabular-nums text-text-muted">perf {c.performance}/100</span>
                      </div>
                      <p className="mt-2 text-[14px] font-bold text-white/90 group-hover:text-white transition-colors line-clamp-2">
                        {c.name}
                        {c.userCreated && <span className="ml-2 text-[10px] font-bold text-brand-teal">yours</span>}
                      </p>
                      <p className="mt-1 text-xs text-text-secondary line-clamp-2">{c.objective}</p>
                      <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                        {topicLabel(c.topicId)} · risk {c.risk}
                      </p>
                    </button>
                    <div className="mt-3 flex flex-wrap gap-1.5 border-t border-white/5 pt-3">
                      <Button variant="ghost" className="!px-2.5 !py-1 !text-[11px]" onClick={() => duplicate(c)} icon={<Copy size={11} aria-hidden="true" />}>
                        Duplicate
                      </Button>
                      {c.status !== 'archived' ? (
                        <Button variant="ghost" className="!px-2.5 !py-1 !text-[11px]" onClick={() => dispatch({ type: 'set-campaign-archived', id: c.id, archived: true })} icon={<Archive size={11} aria-hidden="true" />}>
                          Archive
                        </Button>
                      ) : (
                        <Button variant="ghost" className="!px-2.5 !py-1 !text-[11px]" onClick={() => dispatch({ type: 'set-campaign-archived', id: c.id, archived: false })} icon={<ArchiveRestore size={11} aria-hidden="true" />}>
                          Restore
                        </Button>
                      )}
                    </div>
                  </GlassPanel>
                ))}
              </div>
              <Paginator page={page} pages={pages} onPage={setPage} label="Campaign pages" />
            </>
          )}
        </div>

        {/* Detail rail */}
        <aside className="w-full xl:w-96 shrink-0 flex flex-col gap-4">
          {selected ? (
            <>
              <GlassPanel level="panel" className="!p-5">
                <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary">
                  Campaign detail
                </h2>
                <p className="mt-2 text-[15px] font-bold text-white">{selected.name}</p>
                <p className="mt-1 text-xs text-text-secondary">{selected.summary}</p>
                <dl className="mt-4 space-y-2 text-xs">
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">Objective</dt>
                    <dd className="text-right text-text-secondary">{selected.objective}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">Channels</dt>
                    <dd className="text-right text-text-secondary">{selected.channels.join(', ')}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">Audiences</dt>
                    <dd className="text-right text-text-secondary">{selected.audiences.join(', ')}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-text-muted">Budget index</dt>
                    <dd className="tabular-nums text-text-secondary">{selected.budgetIndex}/100</dd>
                  </div>
                </dl>
                <div className="mt-4 border-t border-white/5 pt-4">
                  <h3 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-3">
                    Performance (21 days)
                  </h3>
                  <TrendChart
                    data={series}
                    xKey="label"
                    height={140}
                    summary={`Campaign performance over 21 days, latest ${series[series.length - 1]?.value ?? 0}.`}
                    series={[{ key: 'value', label: 'Performance', color: chartColors.primary }]}
                  />
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button
                    variant="primary"
                    onClick={() => navigate('/message-lab')}
                    icon={<FlaskConical size={14} aria-hidden="true" />}
                  >
                    Test a message
                  </Button>
                  <Button variant="ghost" onClick={() => navigate('/reports')}>
                    View reports
                  </Button>
                </div>
              </GlassPanel>
              <AIInsightCard module="campaign" topicId={selected.topicId} campaignId={selected.id} />
            </>
          ) : (
            <GlassPanel level="card" className="!p-5">
              <p className="text-sm text-text-secondary">
                Select a campaign to see its detail, performance trend and connected intelligence.
              </p>
            </GlassPanel>
          )}
        </aside>
      </div>
    </div>
  );
}
