import { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { BookmarkPlus, History, Search as SearchIcon, Trash2 } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Button } from '../components/ui/Button';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { PageHeader, NoResults, StatChip, fieldClass } from '../components/enterprise/common';
import { RecordDrawer, RecordRow, kindLabel } from '../components/enterprise/records';
import { ExportMenu } from '../components/enterprise/ExportMenu';
import { useDemo } from '../app/store';
import { ALL_CATEGORIES, search, suggestions } from '../services/enterprise/searchIndex';
import { LOGICAL_COUNTS, PROVINCES } from '../services/enterprise/universe';
import type { SearchCategory, SearchFilters, SearchHit } from '../types/enterprise';
import { hitTitle, hitMeta } from '../components/enterprise/records';

const CATEGORY_LABELS: Record<SearchCategory, string> = {
  posts: 'Social posts',
  articles: 'News',
  broadcasts: 'Broadcasts',
  stakeholders: 'Stakeholders',
  influencers: 'Influencers',
  journalists: 'Journalists',
  campaigns: 'Campaigns',
  alerts: 'Alerts',
  reports: 'Reports',
};

export default function SearchPage() {
  const { state, dispatch } = useDemo();
  // Other modules (e.g. alert watch rules) can open a query via router state.
  const incoming = (useLocation().state as { query?: string } | null)?.query;
  const [query, setQuery] = useState(incoming ?? 'application process');
  const [submitted, setSubmitted] = useState(incoming ?? 'application process');
  const [categories, setCategories] = useState<SearchCategory[]>([]);
  const [sentiment, setSentiment] = useState('any');
  const [province, setProvince] = useState('any');
  const [days, setDays] = useState(0);
  const [sort, setSort] = useState<'relevance' | 'newest' | 'reach'>('relevance');
  const [open, setOpen] = useState<SearchHit | null>(null);

  const filters: SearchFilters = useMemo(
    () => ({
      categories,
      sentiment: sentiment as SearchFilters['sentiment'],
      province,
      days,
      sort,
    }),
    [categories, sentiment, province, days, sort],
  );
  const result = useMemo(() => search(submitted, filters), [submitted, filters]);

  const runSearch = (q: string) => {
    setSubmitted(q);
    setQuery(q);
    dispatch({ type: 'record-search', query: q });
  };

  const clearAll = () => {
    setCategories([]);
    setSentiment('any');
    setProvince('any');
    setDays(0);
    runSearch('');
  };

  const toggleCategory = (c: SearchCategory) =>
    setCategories((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));

  const exportRows = result.hits.map((h) => ({
    id: h.id,
    kind: kindLabel(h.kind),
    title: hitTitle(h).slice(0, 140),
    meta: hitMeta(h),
  }));

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Enterprise Search Centre"
        description="Boolean search across the full simulated intelligence universe: conversations, media, broadcasts, people, campaigns, alerts and reports."
        actions={
          <ExportMenu filename="insight360-search-results" title="Search results" rows={exportRows} />
        }
      />

      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          {/* Query bar */}
          <GlassPanel level="panel" className="!p-4">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runSearch(query);
              }}
              className="flex flex-wrap items-center gap-3"
            >
              <label htmlFor="global-search" className="sr-only">
                Search query
              </label>
              <div className="relative flex-1 min-w-[220px]">
                <SearchIcon
                  size={15}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted"
                  aria-hidden="true"
                />
                <input
                  id="global-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder='e.g. "application process" AND Gauteng NOT rumour'
                  className={`${fieldClass} w-full pl-9`}
                />
              </div>
              <Button variant="primary" type="submit" onClick={() => runSearch(query)}>
                Search
              </Button>
              <Button
                variant="ghost"
                onClick={() => {
                  const name = submitted.trim() ? submitted.slice(0, 40) : 'All records';
                  dispatch({ type: 'save-search', name, query: submitted, categories });
                }}
                icon={<BookmarkPlus size={14} aria-hidden="true" />}
              >
                Save search
              </Button>
            </form>

            {/* Suggestions */}
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                Try:
              </span>
              {suggestions(query === submitted ? '' : query).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => runSearch(s)}
                  className="transition-soft rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-text-secondary hover:bg-white/10 hover:text-text-primary"
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Filters */}
            <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-white/5 pt-4">
              <label className="flex items-center gap-2 text-xs text-text-muted">
                Sentiment
                <select className={fieldClass} value={sentiment} onChange={(e) => setSentiment(e.target.value)}>
                  {['any', 'positive', 'neutral', 'concerned'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs text-text-muted">
                Province
                <select className={fieldClass} value={province} onChange={(e) => setProvince(e.target.value)}>
                  <option value="any">any</option>
                  {PROVINCES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs text-text-muted">
                Date range
                <select className={fieldClass} value={days} onChange={(e) => setDays(Number(e.target.value))}>
                  <option value={0}>All history (10y)</option>
                  <option value={7}>Last 7 days</option>
                  <option value={30}>Last 30 days</option>
                  <option value={365}>Last year</option>
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs text-text-muted">
                Sort
                <select
                  className={fieldClass}
                  value={sort}
                  onChange={(e) => setSort(e.target.value as typeof sort)}
                >
                  <option value="relevance">Relevance</option>
                  <option value="newest">Newest</option>
                  <option value="reach">Reach</option>
                </select>
              </label>
            </div>

            {/* Category facets */}
            <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Record categories">
              {ALL_CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={categories.includes(c)}
                  onClick={() => toggleCategory(c)}
                  className={`transition-soft rounded-full border px-3 py-1 text-xs font-medium ${
                    categories.includes(c)
                      ? 'border-brand-orange-primary/50 bg-brand-orange-ambient text-text-primary'
                      : 'border-white/10 bg-white/5 text-text-secondary hover:bg-white/10'
                  }`}
                >
                  {CATEGORY_LABELS[c]}
                </button>
              ))}
            </div>
          </GlassPanel>

          {/* Result stats */}
          <div className="flex flex-wrap items-center gap-2" aria-live="polite">
            <StatChip label="Matches (est.)" value={Intl.NumberFormat('en-ZA').format(result.total)} />
            <StatChip label="Shown" value={String(result.hits.length)} />
            <StatChip label="Window scanned" value={Intl.NumberFormat('en-ZA').format(result.scannedWindow)} />
            <StatChip label="Universe" value={`${Intl.NumberFormat('en-ZA').format(LOGICAL_COUNTS.posts + LOGICAL_COUNTS.articles + LOGICAL_COUNTS.broadcasts)}+ records`} />
            <StatChip label="Took" value={`${result.tookMs} ms`} />
          </div>

          {/* Results */}
          {result.hits.length === 0 ? (
            <NoResults
              query={submitted}
              onClear={clearAll}
              suggestions={suggestions('')}
              onSuggestion={runSearch}
            />
          ) : (
            <ul className="space-y-2.5">
              {result.hits.map((h) => (
                <RecordRow key={h.id} hit={h} onOpen={setOpen} />
              ))}
            </ul>
          )}
        </div>

        {/* Right rail: facets, saved searches, history */}
        <aside className="w-full xl:w-72 shrink-0 flex flex-col gap-4">
          <GlassPanel level="card" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-3">
              Result facets
            </h2>
            {result.facets.length === 0 ? (
              <p className="text-xs text-text-muted">No facets for an empty result.</p>
            ) : (
              <ul className="space-y-2">
                {result.facets.map((f) => (
                  <li key={f.label} className="flex items-center justify-between text-[13px]">
                    <span className="text-text-secondary capitalize">{f.label}</span>
                    <span className="font-semibold tabular-nums">{f.count}</span>
                  </li>
                ))}
              </ul>
            )}
          </GlassPanel>

          <GlassPanel level="card" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-3">
              Saved searches
            </h2>
            {state.enterprise.savedSearches.length === 0 ? (
              <p className="text-xs text-text-muted">
                Save a query to reuse it here and in alert rules.
              </p>
            ) : (
              <ul className="space-y-2">
                {state.enterprise.savedSearches.slice(0, 6).map((s) => (
                  <li key={s.id} className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => runSearch(s.query)}
                      className="transition-soft flex-1 truncate rounded-lg px-2 py-1.5 text-left text-[13px] text-text-secondary hover:bg-white/5 hover:text-text-primary"
                    >
                      {s.name}
                    </button>
                    <button
                      type="button"
                      aria-label={`Delete saved search ${s.name}`}
                      onClick={() => dispatch({ type: 'delete-saved-search', id: s.id })}
                      className="transition-soft rounded p-1 text-text-muted hover:text-brand-red"
                    >
                      <Trash2 size={13} aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </GlassPanel>

          <GlassPanel level="card" className="!p-5">
            <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-3">
              <History size={13} aria-hidden="true" />
              Recent searches
            </h2>
            {state.enterprise.searchHistory.length === 0 ? (
              <p className="text-xs text-text-muted">Your session search history appears here.</p>
            ) : (
              <ul className="space-y-1">
                {state.enterprise.searchHistory.slice(0, 8).map((h) => (
                  <li key={h}>
                    <button
                      type="button"
                      onClick={() => runSearch(h)}
                      className="transition-soft w-full truncate rounded-lg px-2 py-1.5 text-left text-[13px] text-text-secondary hover:bg-white/5 hover:text-text-primary"
                    >
                      {h}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </GlassPanel>
        </aside>
      </div>

      <RecordDrawer hit={open} onClose={() => setOpen(null)} />
    </div>
  );
}
