import { useMemo, useState } from 'react';
import { Newspaper } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { TrendChart } from '../components/charts/TrendChart';
import { TopicBarChart } from '../components/charts/TopicBarChart';
import { chartColors } from '../components/charts/chartTheme';
import { PageHeader, NoResults, StatChip, fieldClass, usePagination, Paginator } from '../components/enterprise/common';
import { RecordDrawer, RecordRow } from '../components/enterprise/records';
import { ExportMenu } from '../components/enterprise/ExportMenu';
import { AIInsightCard } from '../components/enterprise/AIInsightCard';
import { getArticle, getJournalist, publications, topics } from '../services/enterprise/demoDataEngine';
import { mentionsByDay, shareOfVoiceByDay } from '../services/enterprise/aggregates';
import type { MediaType, NewsArticle, SearchHit } from '../types/enterprise';

const COVERAGE_WINDOW = 320;

const MEDIA_TYPES: (MediaType | 'all')[] = ['all', 'online-news', 'print', 'editorial', 'television', 'radio', 'podcast'];

export default function MediaPage() {
  const [mediaType, setMediaType] = useState<MediaType | 'all'>('all');
  const [topic, setTopic] = useState('all');
  const [framing, setFraming] = useState('any');
  const [open, setOpen] = useState<SearchHit | null>(null);

  const coverage: NewsArticle[] = useMemo(
    () =>
      Array.from({ length: COVERAGE_WINDOW }, (_, i) => getArticle(i)).filter(
        (a) =>
          (mediaType === 'all' || a.mediaType === mediaType) &&
          (topic === 'all' || a.topicId === topic) &&
          (framing === 'any' || a.framing === framing),
      ),
    [mediaType, topic, framing],
  );

  const { page, setPage, pages, indices } = usePagination(coverage.length, 12);
  const pageItems = indices.map((i) => coverage[i]);

  const topJournalists = useMemo(() => {
    const seen = new Map<string, { name: string; outlet: string; influence: number; count: number }>();
    for (const a of Array.from({ length: 200 }, (_, i) => getArticle(i))) {
      const j = getJournalist(Number(a.journalistId.slice(4)));
      const entry = seen.get(j.id) ?? {
        name: j.name,
        outlet: publications.find((p) => p.id === j.publicationId)?.name ?? '',
        influence: j.influence,
        count: 0,
      };
      entry.count++;
      seen.set(j.id, entry);
    }
    return [...seen.values()].sort((a, b) => b.influence - a.influence).slice(0, 6);
  }, []);

  const volume = useMemo(() => mentionsByDay(14).map((p) => ({ ...p, value: Math.round(p.value * 0.14) })), []);
  const sov = useMemo(() => shareOfVoiceByDay(14), []);

  const clearFilters = () => {
    setMediaType('all');
    setTopic('all');
    setFraming('any');
    setPage(0);
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Media Monitoring"
        description="Simulated press, online, editorial and broadcast coverage with journalist and publication intelligence."
        actions={
          <ExportMenu
            filename="insight360-media-coverage"
            title="Media coverage"
            rows={pageItems.map((a) => ({
              id: a.id,
              headline: a.headline,
              publication: publications.find((p) => p.id === a.publicationId)?.name,
              mediaType: a.mediaType,
              framing: a.framing,
              sentiment: a.sentiment,
              reach: a.reach,
              timestamp: a.timestamp,
            }))}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatChip label="Logical universe" value="26 300 articles" />
        <StatChip label="Coverage window" value={`${COVERAGE_WINDOW} recent`} />
        <StatChip label="Matching" value={String(coverage.length)} />
      </div>

      <div className="flex flex-col xl:flex-row gap-6">
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          <GlassPanel level="panel" className="!p-4">
            <div className="flex flex-wrap items-center gap-3">
              <Newspaper size={16} className="text-brand-teal shrink-0" aria-hidden="true" />
              <label className="flex items-center gap-2 text-xs text-text-muted">
                Media type
                <select
                  className={fieldClass}
                  value={mediaType}
                  onChange={(e) => { setMediaType(e.target.value as MediaType | 'all'); setPage(0); }}
                >
                  {MEDIA_TYPES.map((m) => (
                    <option key={m} value={m}>
                      {m === 'all' ? 'All types' : m.replace('-', ' ')}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs text-text-muted">
                Topic
                <select className={fieldClass} value={topic} onChange={(e) => { setTopic(e.target.value); setPage(0); }}>
                  <option value="all">All topics</option>
                  {topics.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs text-text-muted">
                Framing
                <select className={fieldClass} value={framing} onChange={(e) => { setFraming(e.target.value); setPage(0); }}>
                  {['any', 'factual', 'supportive', 'critical', 'investigative'].map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </label>
            </div>
          </GlassPanel>

          {pageItems.length === 0 ? (
            <NoResults query="" onClear={clearFilters} />
          ) : (
            <>
              <ul className="space-y-2.5" aria-label="Coverage feed">
                {pageItems.map((a) => (
                  <RecordRow key={a.id} hit={a} onOpen={setOpen} />
                ))}
              </ul>
              <Paginator page={page} pages={pages} onPage={setPage} label="Coverage pages" />
            </>
          )}
        </div>

        <aside className="w-full xl:w-96 shrink-0 flex flex-col gap-4">
          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Coverage volume (14 days)
            </h2>
            <TrendChart
              data={volume}
              xKey="label"
              height={160}
              summary={`Coverage volume over 14 days, latest ${volume[13].value} items.`}
              series={[{ key: 'value', label: 'Items', color: chartColors.primary }]}
            />
          </GlassPanel>

          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Share of voice (14 days)
            </h2>
            <TrendChart
              data={sov}
              xKey="label"
              unit="%"
              height={160}
              summary={`Share of voice over 14 days, now ${sov[13].value}%.`}
              series={[{ key: 'value', label: 'Share of voice', color: chartColors.secondary }]}
            />
          </GlassPanel>

          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Most influential journalists (fictional)
            </h2>
            <ul className="space-y-2.5">
              {topJournalists.map((j) => (
                <li key={j.name} className="flex items-center justify-between gap-3 text-[13px]">
                  <div className="min-w-0">
                    <p className="font-medium text-white/90 truncate">{j.name}</p>
                    <p className="text-xs text-text-muted truncate">{j.outlet}</p>
                  </div>
                  <span className="shrink-0 tabular-nums text-text-secondary">{j.influence}/100</span>
                </li>
              ))}
            </ul>
          </GlassPanel>

          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Publication reach
            </h2>
            <TopicBarChart
              data={publications.slice(0, 6).map((p) => ({
                label: p.name,
                share: Math.round(p.reach / 20_000),
              }))}
              summary="Relative reach of the top fictional publications."
              height={180}
              color={chartColors.primary}
            />
          </GlassPanel>

          <AIInsightCard module="media" topicId={topic === 'all' ? 'service-delivery' : topic} />
        </aside>
      </div>

      <RecordDrawer hit={open} onClose={() => setOpen(null)} />
    </div>
  );
}
