/**
 * SearchIndexService — client-side enterprise search.
 *
 * Strategy (documented in SEARCH_ARCHITECTURE.md): the logical universe
 * is too large to scan in a browser, so search operates over a "hot
 * window" of the most recent N records per category (HOT_WINDOW). The
 * window is generated deterministically on demand and results are cached
 * per query string. Totals are extrapolated from window density so the
 * UI can honestly say "≈ 2 300 of 124 800 logical records match".
 */

import type {
  SearchCategory,
  SearchFilters,
  SearchHit,
  SearchResult,
} from '../../types/enterprise';
import { HOT_WINDOW, LOGICAL_COUNTS, BASELINE_MS } from './universe';
import {
  getAlert,
  getArticle,
  getBroadcast,
  getCampaign,
  getInfluencer,
  getJournalist,
  getPost,
  getReport,
  getStakeholder,
  topicLabel,
} from './demoDataEngine';

export const ALL_CATEGORIES: SearchCategory[] = [
  'posts',
  'articles',
  'broadcasts',
  'stakeholders',
  'influencers',
  'journalists',
  'campaigns',
  'alerts',
  'reports',
];

interface ParsedQuery {
  must: string[];
  should: string[];
  not: string[];
  phrases: string[];
}

/** Parse: quoted phrases, AND / OR / NOT (case-insensitive), bare terms = AND. */
export function parseQuery(raw: string): ParsedQuery {
  const phrases: string[] = [];
  const withoutPhrases = raw.replace(/"([^"]+)"/g, (_, p: string) => {
    phrases.push(p.toLowerCase().trim());
    return ' ';
  });
  const tokens = withoutPhrases.split(/\s+/).filter(Boolean);
  const must: string[] = [];
  const should: string[] = [];
  const not: string[] = [];
  let mode: 'and' | 'or' | 'not' = 'and';
  for (const token of tokens) {
    const upper = token.toUpperCase();
    if (upper === 'AND') {
      mode = 'and';
      continue;
    }
    if (upper === 'OR') {
      mode = 'or';
      continue;
    }
    if (upper === 'NOT' || token === '-') {
      mode = 'not';
      continue;
    }
    const term = token.toLowerCase().replace(/^-/, token.startsWith('-') ? '' : '');
    const bucket = token.startsWith('-') ? not : mode === 'or' ? should : mode === 'not' ? not : must;
    bucket.push(term);
    mode = 'and';
  }
  return { must, should, not, phrases };
}

function searchableText(hit: SearchHit): string {
  switch (hit.kind) {
    case 'post':
      return `${hit.text} ${hit.hashtags.join(' ')} ${hit.authorHandle} ${hit.platform} ${hit.province} ${topicLabel(hit.topicId)}`;
    case 'article':
      return `${hit.headline} ${hit.summary} ${hit.province} ${topicLabel(hit.topicId)} ${hit.framing}`;
    case 'broadcast':
      return `${hit.snippet} ${hit.programme} ${hit.speaker} ${hit.province} ${topicLabel(hit.topicId)}`;
    case 'stakeholder':
      return `${hit.name} ${hit.role} ${hit.bio} ${hit.province} ${hit.stance} ${hit.topics.map(topicLabel).join(' ')}`;
    case 'influencer':
      return `${hit.name} ${hit.handle} ${hit.bio} ${hit.platform} ${hit.province} ${hit.topics.map(topicLabel).join(' ')}`;
    case 'journalist':
      return `${hit.name} ${hit.beat} ${hit.stance} ${hit.province}`;
    case 'campaign':
      return `${hit.name} ${hit.objective} ${hit.summary} ${hit.status} ${topicLabel(hit.topicId)}`;
    case 'alert':
      return `${hit.title} ${hit.detail} ${hit.type} ${topicLabel(hit.topicId)}`;
    case 'report':
      return `${hit.title} ${hit.type} ${hit.periodLabel}`;
  }
}

function hitTimestamp(hit: SearchHit): number {
  if ('timestamp' in hit) return Date.parse(hit.timestamp);
  if (hit.kind === 'report') return Date.parse(hit.createdAt);
  return BASELINE_MS; // profile entities are treated as current
}

function hitReach(hit: SearchHit): number {
  if ('reach' in hit) return hit.reach;
  if (hit.kind === 'broadcast') return hit.audience;
  if (hit.kind === 'influencer') return hit.followers;
  if (hit.kind === 'stakeholder' || hit.kind === 'journalist') return hit.influence * 1000;
  return 0;
}

function matches(text: string, q: ParsedQuery): number {
  let score = 0;
  for (const phrase of q.phrases) {
    if (!text.includes(phrase)) return 0;
    score += 4;
  }
  for (const term of q.must) {
    if (!text.includes(term)) return 0;
    score += 2;
  }
  if (q.should.length > 0) {
    const hits = q.should.filter((t) => text.includes(t)).length;
    if (hits === 0 && q.must.length === 0 && q.phrases.length === 0) return 0;
    score += hits;
  }
  for (const term of q.not) {
    if (text.includes(term)) return 0;
  }
  return Math.max(score, 1);
}

const GENERATORS: Record<SearchCategory, { get: (i: number) => SearchHit; window: number; logical: number }> = {
  posts: { get: getPost, window: HOT_WINDOW.posts, logical: LOGICAL_COUNTS.posts },
  articles: { get: getArticle, window: HOT_WINDOW.articles, logical: LOGICAL_COUNTS.articles },
  broadcasts: { get: getBroadcast, window: HOT_WINDOW.broadcasts, logical: LOGICAL_COUNTS.broadcasts },
  stakeholders: { get: getStakeholder, window: HOT_WINDOW.stakeholders, logical: LOGICAL_COUNTS.stakeholders },
  influencers: { get: getInfluencer, window: HOT_WINDOW.influencers, logical: LOGICAL_COUNTS.influencers },
  journalists: { get: getJournalist, window: HOT_WINDOW.journalists, logical: LOGICAL_COUNTS.journalists },
  campaigns: { get: getCampaign, window: HOT_WINDOW.campaigns, logical: LOGICAL_COUNTS.campaigns },
  alerts: { get: getAlert, window: HOT_WINDOW.alerts, logical: LOGICAL_COUNTS.alerts },
  reports: { get: getReport, window: HOT_WINDOW.reports, logical: LOGICAL_COUNTS.reports },
};

const resultCache = new Map<string, SearchResult>();

export function clearSearchCache(): void {
  resultCache.clear();
}

export function search(rawQuery: string, filters: SearchFilters, limit = 60): SearchResult {
  const cacheKey = JSON.stringify([rawQuery, filters, limit]);
  const cached = resultCache.get(cacheKey);
  if (cached) return cached;

  const started = performance.now();
  const q = parseQuery(rawQuery);
  const categories = filters.categories.length > 0 ? filters.categories : ALL_CATEGORIES;
  const cutoff = filters.days && filters.days > 0 ? BASELINE_MS - filters.days * 86_400_000 : 0;

  const scored: { hit: SearchHit; score: number }[] = [];
  let scanned = 0;
  let windowMatches = 0;
  let extrapolatedTotal = 0;

  for (const cat of categories) {
    const { get, window, logical } = GENERATORS[cat];
    let catMatches = 0;
    for (let i = 0; i < window; i++) {
      scanned++;
      const hit = get(i);
      if (cutoff && hitTimestamp(hit) < cutoff) continue;
      if (filters.sentiment && filters.sentiment !== 'any' && 'sentiment' in hit && hit.sentiment !== filters.sentiment)
        continue;
      if (filters.province && filters.province !== 'any' && 'province' in hit && hit.province !== filters.province)
        continue;
      if (filters.platform && filters.platform !== 'any' && 'platform' in hit && hit.platform !== filters.platform)
        continue;
      const score = rawQuery.trim() ? matches(searchableText(hit).toLowerCase(), q) : 1;
      if (score > 0) {
        catMatches++;
        scored.push({ hit, score });
      }
    }
    windowMatches += catMatches;
    // Honest extrapolation: density in the hot window projected to the logical universe.
    extrapolatedTotal += Math.round((catMatches / window) * logical);
  }

  const sort = filters.sort ?? 'relevance';
  scored.sort((a, b) => {
    if (sort === 'newest') return hitTimestamp(b.hit) - hitTimestamp(a.hit);
    if (sort === 'reach') return hitReach(b.hit) - hitReach(a.hit);
    return b.score - a.score || hitTimestamp(b.hit) - hitTimestamp(a.hit);
  });

  const facetCounts = new Map<string, number>();
  for (const { hit } of scored) {
    const key = hit.kind;
    facetCounts.set(key, (facetCounts.get(key) ?? 0) + 1);
  }

  const result: SearchResult = {
    hits: scored.slice(0, limit).map((s) => s.hit),
    total: Math.max(windowMatches, extrapolatedTotal),
    facets: [...facetCounts.entries()]
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => b.count - a.count),
    tookMs: Math.round(performance.now() - started),
    scannedWindow: scanned,
  };

  if (resultCache.size > 40) resultCache.clear();
  resultCache.set(cacheKey, result);
  return result;
}

/** Predictive suggestions from the shared taxonomy. */
export function suggestions(prefix: string): string[] {
  const pool = [
    'application process',
    'application process AND Gauteng',
    'deadline documents',
    '"invitation-only" NOT verified',
    'connectivity costs OR data prices',
    'community safety',
    'skills programme misinformation',
    'graduate placement employers',
    'service delivery queues',
    'small business support',
  ];
  const p = prefix.toLowerCase().trim();
  if (!p) return pool.slice(0, 5);
  return pool.filter((s) => s.includes(p)).slice(0, 5);
}
