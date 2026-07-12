import { useMemo, useState } from 'react';
import { Star, UserRound } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { PageHeader, NoResults, StatChip, fieldClass, usePagination, Paginator } from '../components/enterprise/common';
import { RecordDrawer } from '../components/enterprise/records';
import { ExportMenu } from '../components/enterprise/ExportMenu';
import { AIInsightCard } from '../components/enterprise/AIInsightCard';
import { useDemo } from '../app/store';
import { getInfluencer, topicLabel } from '../services/enterprise/demoDataEngine';
import { PLATFORMS } from '../services/enterprise/universe';
import type { Influencer, SearchHit } from '../types/enterprise';

const WINDOW = 350;

export default function InfluencersPage() {
  const { state, dispatch } = useDemo();
  const [platform, setPlatform] = useState('any');
  const [risk, setRisk] = useState('any');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<'followers' | 'engagementRate' | 'brandAlignment'>('followers');
  const [open, setOpen] = useState<SearchHit | null>(null);

  const influencers = useMemo(() => {
    const list: Influencer[] = [];
    for (let i = 0; i < WINDOW; i++) {
      const f = getInfluencer(i);
      if (platform !== 'any' && f.platform !== platform) continue;
      if (risk !== 'any' && f.risk !== risk) continue;
      if (query && !`${f.name} ${f.handle} ${f.topics.map(topicLabel).join(' ')}`.toLowerCase().includes(query.toLowerCase()))
        continue;
      list.push(f);
    }
    return list.sort((a, b) => b[sort] - a[sort]);
  }, [platform, risk, query, sort]);

  const { page, setPage, pages, indices } = usePagination(influencers.length, 12);
  const pageItems = indices.map((i) => influencers[i]);

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Influencer Intelligence"
        description="Fictional creator records with audience, engagement, authenticity and brand-alignment indicators. These are analytical profiles — synthetic research personas never post publicly, and no virtual influencer publishes anything in this demo."
        actions={
          <ExportMenu
            filename="insight360-influencers"
            title="Influencer list"
            rows={pageItems.map((f) => ({
              id: f.id,
              name: f.name,
              handle: f.handle,
              platform: f.platform,
              followers: f.followers,
              engagementRate: f.engagementRate,
              brandAlignment: f.brandAlignment,
              authenticity: f.authenticity,
              risk: f.risk,
            }))}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatChip label="Logical universe" value="5 200 creators" />
        <StatChip label="Matching" value={String(influencers.length)} />
      </div>

      <GlassPanel level="panel" className="!p-4">
        <div className="flex flex-wrap items-center gap-3">
          <UserRound size={16} className="text-brand-purple shrink-0" aria-hidden="true" />
          <label htmlFor="inf-search" className="sr-only">
            Search influencers
          </label>
          <input
            id="inf-search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(0); }}
            placeholder="Search name, handle or topic…"
            className={`${fieldClass} flex-1 min-w-[180px]`}
          />
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Platform
            <select className={fieldClass} value={platform} onChange={(e) => { setPlatform(e.target.value); setPage(0); }}>
              <option value="any">Any</option>
              {PLATFORMS.map((p) => (
                <option key={p}>{p}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Risk
            <select className={fieldClass} value={risk} onChange={(e) => { setRisk(e.target.value); setPage(0); }}>
              {['any', 'low', 'medium', 'high'].map((r) => (
                <option key={r}>{r}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Sort by
            <select className={fieldClass} value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}>
              <option value="followers">Audience size</option>
              <option value="engagementRate">Engagement rate</option>
              <option value="brandAlignment">Brand alignment</option>
            </select>
          </label>
        </div>
      </GlassPanel>

      {pageItems.length === 0 ? (
        <NoResults
          query={query}
          onClear={() => {
            setPlatform('any');
            setRisk('any');
            setQuery('');
          }}
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {pageItems.map((f) => {
              const watched = state.enterprise.watchlist.includes(f.id);
              return (
                <GlassPanel key={f.id} level="card" className="!p-5">
                  <div className="flex items-start justify-between gap-3">
                    <button type="button" onClick={() => setOpen(f)} className="min-w-0 text-left group">
                      <p className="text-[14px] font-bold text-white/90 group-hover:text-white transition-colors truncate">
                        {f.name}
                      </p>
                      <p className="text-xs text-brand-teal">{f.handle} · {f.platform}</p>
                    </button>
                    <button
                      type="button"
                      aria-pressed={watched}
                      aria-label={watched ? `Remove ${f.name} from watchlist` : `Add ${f.name} to watchlist`}
                      onClick={() => dispatch({ type: 'toggle-watchlist', id: f.id })}
                      className={`transition-soft rounded-lg p-1.5 ${watched ? 'text-brand-orange-primary' : 'text-text-muted hover:text-text-primary'}`}
                    >
                      <Star size={15} fill={watched ? 'currentColor' : 'none'} aria-hidden="true" />
                    </button>
                  </div>
                  <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
                    <div>
                      <dt className="text-text-muted">Audience</dt>
                      <dd className="font-semibold text-text-primary tabular-nums">
                        {Intl.NumberFormat('en-ZA', { notation: 'compact' }).format(f.followers)}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">Engagement</dt>
                      <dd className="font-semibold text-text-primary tabular-nums">{f.engagementRate}%</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">Brand alignment</dt>
                      <dd className="font-semibold text-text-primary tabular-nums">{f.brandAlignment}/100</dd>
                    </div>
                    <div>
                      <dt className="text-text-muted">Authenticity</dt>
                      <dd className="font-semibold text-text-primary tabular-nums">{f.authenticity}/100</dd>
                    </div>
                  </dl>
                  <p className="mt-3 text-xs text-text-secondary line-clamp-2">{f.bio}</p>
                  <p className="mt-2 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
                    {f.topics.map(topicLabel).join(' · ')} · risk {f.risk}
                  </p>
                </GlassPanel>
              );
            })}
          </div>
          <Paginator page={page} pages={pages} onPage={setPage} label="Influencer pages" />
        </>
      )}

      <div className="max-w-md">
        <AIInsightCard module="influencer" topicId="jobs-skills" recordName={pageItems[0]?.name} />
      </div>

      <RecordDrawer hit={open} onClose={() => setOpen(null)} />
    </div>
  );
}
