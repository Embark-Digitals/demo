import { useMemo, useState } from 'react';
import { Star, Users } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Button } from '../components/ui/Button';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { PageHeader, NoResults, StatChip, fieldClass, usePagination, Paginator } from '../components/enterprise/common';
import { RecordDrawer } from '../components/enterprise/records';
import { ExportMenu } from '../components/enterprise/ExportMenu';
import { AIInsightCard } from '../components/enterprise/AIInsightCard';
import { useDemo } from '../app/store';
import { getStakeholder, organisations, topicLabel } from '../services/enterprise/demoDataEngine';
import { PROVINCES } from '../services/enterprise/universe';
import type { SearchHit, Stakeholder } from '../types/enterprise';

const WINDOW = 400;

function Meter({ value, label }: { value: number; label: string }) {
  const color = value >= 70 ? '#16A34A' : value >= 45 ? '#EA580C' : '#DC2626';
  return (
    <div className="min-w-[90px]">
      <div className="flex items-center justify-between text-[10px] text-text-muted">
        <span>{label}</span>
        <span className="tabular-nums text-text-secondary">{value}</span>
      </div>
      <div
        role="meter"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={value}
        aria-label={`${label}: ${value} out of 100`}
        className="mt-1 h-1.5 rounded-full"
        style={{ backgroundColor: `${color}2E` }}
      >
        <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: color }} />
      </div>
    </div>
  );
}

export default function StakeholdersPage() {
  const { state, dispatch } = useDemo();
  const [stance, setStance] = useState('any');
  const [province, setProvince] = useState('any');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'influence' | 'trust' | 'risk'>('influence');
  const [watchOnly, setWatchOnly] = useState(false);
  const [compare, setCompare] = useState<string[]>([]);
  const [open, setOpen] = useState<SearchHit | null>(null);

  const stakeholders = useMemo(() => {
    const list: Stakeholder[] = [];
    for (let i = 0; i < WINDOW; i++) {
      const s = getStakeholder(i);
      if (stance !== 'any' && s.stance !== stance) continue;
      if (province !== 'any' && s.province !== province) continue;
      if (watchOnly && !state.enterprise.watchlist.includes(s.id)) continue;
      if (query && !`${s.name} ${s.role} ${s.topics.map(topicLabel).join(' ')}`.toLowerCase().includes(query.toLowerCase()))
        continue;
      list.push(s);
    }
    return list.sort((a, b) => b[sort] - a[sort]);
  }, [stance, province, query, sort, watchOnly, state.enterprise.watchlist]);

  const { page, setPage, pages, indices } = usePagination(stakeholders.length, 10);
  const pageItems = indices.map((i) => stakeholders[i]);
  const compared = compare.map((id) => getStakeholder(Number(id.slice(4))));

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Stakeholder Intelligence"
        description="Fictional stakeholder profiles with influence, trust and risk indicators, engagement guidance and relationship context. No real individuals."
        actions={
          <ExportMenu
            filename="insight360-stakeholders"
            title="Stakeholder list"
            rows={pageItems.map((s) => ({
              id: s.id,
              name: s.name,
              role: s.role,
              organisation: organisations.find((o) => o.id === s.organisationId)?.name,
              province: s.province,
              stance: s.stance,
              influence: s.influence,
              trust: s.trust,
              risk: s.risk,
            }))}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatChip label="Logical universe" value="20 500 profiles" />
        <StatChip label="Active window" value={`${WINDOW}`} />
        <StatChip label="Matching" value={String(stakeholders.length)} />
        <StatChip label="Watchlist" value={String(state.enterprise.watchlist.filter((w) => w.startsWith('stk-')).length)} />
      </div>

      <GlassPanel level="panel" className="!p-4">
        <div className="flex flex-wrap items-center gap-3">
          <Users size={16} className="text-brand-teal shrink-0" aria-hidden="true" />
          <label htmlFor="stk-search" className="sr-only">
            Search stakeholders
          </label>
          <input
            id="stk-search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(0); }}
            placeholder="Search name, role or topic…"
            className={`${fieldClass} flex-1 min-w-[180px]`}
          />
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Stance
            <select className={fieldClass} value={stance} onChange={(e) => { setStance(e.target.value); setPage(0); }}>
              {['any', 'supportive', 'neutral', 'critical'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Province
            <select className={fieldClass} value={province} onChange={(e) => { setProvince(e.target.value); setPage(0); }}>
              <option value="any">Any</option>
              {PROVINCES.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Sort by
            <select className={fieldClass} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="influence">Influence</option>
              <option value="trust">Trust</option>
              <option value="risk">Risk</option>
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={watchOnly}
              onChange={(e) => { setWatchOnly(e.target.checked); setPage(0); }}
              className="accent-[#EA580C]"
            />
            Watchlist only
          </label>
        </div>
      </GlassPanel>

      {/* Comparison strip */}
      {compared.length >= 2 && (
        <GlassPanel level="card" className="!p-5">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary">
              Comparing {compared.length} stakeholders
            </h2>
            <Button variant="ghost" className="!px-3 !py-1 !text-xs" onClick={() => setCompare([])}>
              Clear comparison
            </Button>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {compared.map((s) => (
              <div key={s.id} className="rounded-xl border border-white/5 bg-ink-900/50 p-4">
                <p className="text-[13px] font-bold text-white">{s.name}</p>
                <p className="text-xs text-text-muted">{s.role} · {s.province} · {s.stance}</p>
                <div className="mt-3 flex gap-4">
                  <Meter value={s.influence} label="Influence" />
                  <Meter value={s.trust} label="Trust" />
                  <Meter value={s.risk} label="Risk" />
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      )}

      {pageItems.length === 0 ? (
        <NoResults
          query={query}
          onClear={() => {
            setStance('any');
            setProvince('any');
            setQuery('');
            setWatchOnly(false);
          }}
        />
      ) : (
        <>
          <ul className="space-y-2.5" aria-label="Stakeholder list">
            {pageItems.map((s) => {
              const watched = state.enterprise.watchlist.includes(s.id);
              return (
                <li key={s.id}>
                  <GlassPanel level="card" className="!p-4">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <button
                        type="button"
                        onClick={() => setOpen(s)}
                        className="min-w-0 flex-1 text-left group"
                      >
                        <p className="text-[14px] font-semibold text-white/90 group-hover:text-white transition-colors">
                          {s.name}
                          <span className="ml-2 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                            {s.stance}
                          </span>
                        </p>
                        <p className="mt-0.5 text-xs text-text-secondary">
                          {s.role} · {organisations.find((o) => o.id === s.organisationId)?.name} · {s.province} ·{' '}
                          {s.topics.map(topicLabel).join(', ')}
                        </p>
                      </button>
                      <div className="flex flex-wrap items-center gap-4">
                        <Meter value={s.influence} label="Influence" />
                        <Meter value={s.trust} label="Trust" />
                        <Meter value={s.risk} label="Risk" />
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            aria-pressed={watched}
                            aria-label={watched ? `Remove ${s.name} from watchlist` : `Add ${s.name} to watchlist`}
                            onClick={() => dispatch({ type: 'toggle-watchlist', id: s.id })}
                            className={`transition-soft rounded-lg p-2 ${
                              watched ? 'text-brand-orange-primary' : 'text-text-muted hover:text-text-primary'
                            }`}
                          >
                            <Star size={16} fill={watched ? 'currentColor' : 'none'} aria-hidden="true" />
                          </button>
                          <label className="flex items-center gap-1.5 text-[11px] text-text-muted cursor-pointer">
                            <input
                              type="checkbox"
                              checked={compare.includes(s.id)}
                              onChange={(e) =>
                                setCompare((prev) =>
                                  e.target.checked ? [...prev, s.id].slice(-3) : prev.filter((id) => id !== s.id),
                                )
                              }
                              className="accent-[#EA580C]"
                            />
                            Compare
                          </label>
                        </div>
                      </div>
                    </div>
                  </GlassPanel>
                </li>
              );
            })}
          </ul>
          <Paginator page={page} pages={pages} onPage={setPage} label="Stakeholder pages" />
        </>
      )}

      <div className="max-w-md">
        <AIInsightCard
          module="stakeholder"
          topicId="application-process"
          recordName={compared[0]?.name ?? pageItems[0]?.name}
        />
      </div>

      <RecordDrawer hit={open} onClose={() => setOpen(null)} />
    </div>
  );
}
