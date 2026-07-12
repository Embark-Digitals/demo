import { useMemo, useState } from 'react';
import { Hash, MessagesSquare } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { TrendChart } from '../components/charts/TrendChart';
import { TopicBarChart } from '../components/charts/TopicBarChart';
import { chartColors } from '../components/charts/chartTheme';
import { PageHeader, NoResults, StatChip, fieldClass, usePagination, Paginator } from '../components/enterprise/common';
import { RecordDrawer, RecordRow } from '../components/enterprise/records';
import { ExportMenu } from '../components/enterprise/ExportMenu';
import { AIInsightCard } from '../components/enterprise/AIInsightCard';
import { useDemo } from '../app/store';
import { getLivePost, getPost, topicLabel, topics } from '../services/enterprise/demoDataEngine';
import { mentionsByDay, platformMix, sentimentByDay, geoDistribution } from '../services/enterprise/aggregates';
import { HASHTAGS, PROVINCES } from '../services/enterprise/universe';
import type { SearchHit, SocialPost } from '../types/enterprise';

const FEED_WINDOW = 400;

export default function ListeningPage() {
  const { state } = useDemo();
  const simMinutes = state.enterprise.clock.simMinutes;
  const [topic, setTopic] = useState('all');
  const [province, setProvince] = useState('any');
  const [sentiment, setSentiment] = useState('any');
  const [open, setOpen] = useState<SearchHit | null>(null);

  // Live items appear as the clock runs; baseline feed stays deterministic.
  const liveCount = Math.min(40, Math.floor(simMinutes / 6));
  const feed: SocialPost[] = useMemo(() => {
    const live = Array.from({ length: liveCount }, (_, k) => getLivePost(liveCount - 1 - k, simMinutes));
    const base = Array.from({ length: FEED_WINDOW }, (_, i) => getPost(i));
    return [...live, ...base].filter(
      (p) =>
        (topic === 'all' || p.topicId === topic) &&
        (province === 'any' || p.province === province) &&
        (sentiment === 'any' || p.sentiment === sentiment),
    );
  }, [liveCount, simMinutes, topic, province, sentiment]);

  const { page, setPage, pages, indices } = usePagination(feed.length, 12);
  const pageItems = indices.map((i) => feed[i]);

  const sentimentSeries = useMemo(() => sentimentByDay(14, simMinutes), [simMinutes]);
  const mentionSeries = useMemo(() => mentionsByDay(14, simMinutes), [simMinutes]);

  const trendingTags = useMemo(
    () =>
      HASHTAGS.slice(0, 6).map((tag, i) => ({
        tag,
        count: 340 - i * 42 + Math.floor(simMinutes / 10),
      })),
    [simMinutes],
  );

  const clearFilters = () => {
    setTopic('all');
    setProvince('any');
    setSentiment('any');
    setPage(0);
  };

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Social Listening"
        description="Simulated public conversation across platforms: live mentions, trends, demographics and emerging issues."
        actions={
          <ExportMenu
            filename="insight360-social-feed"
            title="Social listening feed"
            rows={pageItems.map((p) => ({
              id: p.id,
              platform: p.platform,
              author: p.authorHandle,
              text: p.text,
              sentiment: p.sentiment,
              province: p.province,
              reach: p.reach,
              timestamp: p.timestamp,
            }))}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-2" aria-live="polite">
        <StatChip label="Logical universe" value="124 800 posts" />
        <StatChip label="Feed window" value={`${FEED_WINDOW} recent`} />
        <StatChip label="Live since baseline" value={String(liveCount)} />
        <StatChip label="Matching" value={String(feed.length)} />
      </div>

      <div className="flex flex-col xl:flex-row gap-6">
        {/* Feed */}
        <div className="flex-1 min-w-0 flex flex-col gap-4">
          <GlassPanel level="panel" className="!p-4">
            <div className="flex flex-wrap items-center gap-3">
              <MessagesSquare size={16} className="text-brand-teal shrink-0" aria-hidden="true" />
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
                Province
                <select className={fieldClass} value={province} onChange={(e) => { setProvince(e.target.value); setPage(0); }}>
                  <option value="any">Any</option>
                  {PROVINCES.map((p) => (
                    <option key={p}>{p}</option>
                  ))}
                </select>
              </label>
              <label className="flex items-center gap-2 text-xs text-text-muted">
                Sentiment
                <select className={fieldClass} value={sentiment} onChange={(e) => { setSentiment(e.target.value); setPage(0); }}>
                  {['any', 'positive', 'neutral', 'concerned'].map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
              </label>
            </div>
          </GlassPanel>

          {pageItems.length === 0 ? (
            <NoResults query="" onClear={clearFilters} />
          ) : (
            <>
              <ul className="space-y-2.5" aria-label="Live mention feed">
                {pageItems.map((p) => (
                  <RecordRow key={p.id} hit={p} onOpen={setOpen} />
                ))}
              </ul>
              <Paginator page={page} pages={pages} onPage={setPage} label="Feed pages" />
            </>
          )}
        </div>

        {/* Analytics rail */}
        <aside className="w-full xl:w-96 shrink-0 flex flex-col gap-4">
          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Sentiment movement (14 days)
            </h2>
            <TrendChart
              data={sentimentSeries}
              xKey="label"
              unit="%"
              height={180}
              summary={`Sentiment movement over 14 days: positive now ${sentimentSeries[13].positive}%, concerned ${sentimentSeries[13].concerned}%.`}
              series={[
                { key: 'positive', label: 'Positive', color: chartColors.primary },
                { key: 'concerned', label: 'Concerned', color: chartColors.secondary },
              ]}
            />
          </GlassPanel>

          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Mention volume (14 days)
            </h2>
            <TrendChart
              data={mentionSeries}
              xKey="label"
              height={160}
              summary={`Mention volume over 14 days, latest ${mentionSeries[13].value} mentions.`}
              series={[{ key: 'value', label: 'Mentions', color: chartColors.primary }]}
            />
          </GlassPanel>

          <GlassPanel level="panel" className="!p-5">
            <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              <Hash size={13} aria-hidden="true" />
              Trending hashtags
            </h2>
            <ul className="space-y-2">
              {trendingTags.map((t) => (
                <li key={t.tag} className="flex items-center justify-between text-[13px]">
                  <span className="text-brand-teal font-medium">{t.tag}</span>
                  <span className="tabular-nums text-text-secondary">{Intl.NumberFormat('en-ZA').format(t.count)}</span>
                </li>
              ))}
            </ul>
          </GlassPanel>

          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Platform mix
            </h2>
            <TopicBarChart
              data={platformMix().map((p) => ({ label: p.label, share: p.value }))}
              summary={`Platform mix led by ${platformMix()[0].label} at ${platformMix()[0].value}%.`}
              height={170}
              color={chartColors.secondary}
            />
          </GlassPanel>

          <GlassPanel level="panel" className="!p-5">
            <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
              Geographic distribution
            </h2>
            <TopicBarChart
              data={geoDistribution().slice(0, 6).map((g) => ({ label: g.label, share: g.value }))}
              summary={`Conversation origin led by ${geoDistribution()[0].label}.`}
              height={170}
              color={chartColors.primary}
            />
          </GlassPanel>

          <AIInsightCard module="listening" topicId={topic === 'all' ? 'application-process' : topic} />
        </aside>
      </div>

      <RecordDrawer hit={open} onClose={() => setOpen(null)} />
      <p className="text-[11px] text-text-muted">
        Emerging issues in this simulation: {topics.filter((t) => t.tone < 0.4).map((t) => topicLabel(t.id)).join(', ')}.
        Live items are generated by the simulation clock and clear on Reset Demo.
      </p>
    </div>
  );
}
