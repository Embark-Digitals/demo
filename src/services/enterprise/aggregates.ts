/**
 * AnalyticsAggregationService — precomputed, deterministic aggregate
 * series. Aggregates are *functions of time*, not scans over the logical
 * record universe, so a ten-year chart costs 120 points, never 124 800
 * record reads. The simulation clock nudges only the most recent point.
 */

import { mulberry32, hashString, BASE_SEED } from './seed';
import { BASELINE_MS } from './universe';
import { topics } from './demoDataEngine';

function noise(metric: string, index: number): number {
  return mulberry32(BASE_SEED ^ hashString(metric) ^ Math.imul(index + 11, 0x85ebca6b))();
}

export interface SeriesPoint {
  label: string;
  value: number;
}

export interface SentimentDayPoint {
  label: string;
  positive: number;
  neutral: number;
  concerned: number;
}

function dayLabel(daysAgo: number): string {
  return new Date(BASELINE_MS - daysAgo * 86_400_000).toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'short',
  });
}

function monthLabel(monthsAgo: number): string {
  const d = new Date(BASELINE_MS);
  d.setMonth(d.getMonth() - monthsAgo);
  return d.toLocaleDateString('en-ZA', { month: 'short', year: '2-digit' });
}

/** Daily mention volume with weekly rhythm, slow growth and a live nudge. */
export function mentionsByDay(days: number, simMinutes = 0): SeriesPoint[] {
  const out: SeriesPoint[] = [];
  for (let d = days - 1; d >= 0; d--) {
    const weekly = 1 + 0.18 * Math.sin(((days - d) % 7) * (Math.PI / 3.5));
    const growth = 1 + (days - d) * 0.004;
    let value = Math.round(2400 * weekly * growth + noise('mentions', d) * 600);
    if (d === 0) value += Math.round(simMinutes * 0.9);
    out.push({ label: dayLabel(d), value });
  }
  return out;
}

export function sentimentByDay(days: number, simMinutes = 0): SentimentDayPoint[] {
  const out: SentimentDayPoint[] = [];
  for (let d = days - 1; d >= 0; d--) {
    const drift = Math.min(12, (days - d) * 0.25); // slow improvement
    let positive = Math.round(44 + drift + noise('sent-pos', d) * 6);
    const concerned = Math.max(8, Math.round(24 - drift * 0.6 + noise('sent-neg', d) * 5));
    if (d === 0) positive = Math.min(72, positive + Math.floor(simMinutes / 45));
    out.push({
      label: dayLabel(d),
      positive,
      concerned,
      neutral: Math.max(0, 100 - positive - concerned),
    });
  }
  return out;
}

export function shareOfVoiceByDay(days: number): SeriesPoint[] {
  const out: SeriesPoint[] = [];
  for (let d = days - 1; d >= 0; d--) {
    out.push({
      label: dayLabel(d),
      value: Math.round(33 + (days - d) * 0.12 + noise('sov', d) * 4),
    });
  }
  return out;
}

/** Monthly reputation index over up to ten years (120 points). */
export function reputationByMonth(months: number): SeriesPoint[] {
  const out: SeriesPoint[] = [];
  for (let m = months - 1; m >= 0; m--) {
    const cycle = 6 * Math.sin((months - m) / 7);
    const recovery = Math.min(14, Math.max(0, (36 - m) * 0.5)); // improvement in recent 3 years
    out.push({
      label: monthLabel(m),
      value: Math.round(Math.min(92, Math.max(38, 58 + cycle + recovery + noise('rep', m) * 6))),
    });
  }
  return out;
}

export function platformMix(): SeriesPoint[] {
  return [
    { label: 'X (Twitter)', value: 27 },
    { label: 'Facebook', value: 24 },
    { label: 'WhatsApp', value: 17 },
    { label: 'TikTok', value: 14 },
    { label: 'Instagram', value: 10 },
    { label: 'YouTube', value: 8 },
  ];
}

export function geoDistribution(): SeriesPoint[] {
  return [
    { label: 'Gauteng', value: 28 },
    { label: 'KwaZulu-Natal', value: 19 },
    { label: 'Western Cape', value: 15 },
    { label: 'Eastern Cape', value: 12 },
    { label: 'Limpopo', value: 8 },
    { label: 'Mpumalanga', value: 6 },
    { label: 'North West', value: 5 },
    { label: 'Free State', value: 4 },
    { label: 'Northern Cape', value: 3 },
  ];
}

export function topicDistribution(): SeriesPoint[] {
  return topics.map((t, i) => ({
    label: t.label,
    value: Math.round(6 + (10 - i) * 2.4 + noise('topic-share', i) * 3),
  }));
}

/** Per-campaign daily performance index. */
export function campaignSeries(campaignId: string, days: number): SeriesPoint[] {
  const seed = hashString(campaignId);
  const out: SeriesPoint[] = [];
  for (let d = days - 1; d >= 0; d--) {
    const rnd = mulberry32(BASE_SEED ^ seed ^ Math.imul(d + 3, 0xc2b2ae35))();
    out.push({
      label: dayLabel(d),
      value: Math.round(40 + ((seed >>> 8) % 30) + (days - d) * 0.35 + rnd * 10),
    });
  }
  return out;
}

/** Executive KPI block with deterministic period-over-period deltas. */
export interface ExecutiveKpi {
  id: string;
  label: string;
  value: string;
  delta: string;
  up: boolean;
  upIsGood: boolean;
  drillCategory: 'posts' | 'articles' | 'broadcasts' | 'alerts' | 'stakeholders';
}

export function executiveKpis(simMinutes = 0): ExecutiveKpi[] {
  const liveBump = Math.floor(simMinutes / 30);
  return [
    {
      id: 'reputation',
      label: 'Reputation index',
      value: `${72 + Math.min(4, Math.floor(simMinutes / 120))} / 100`,
      delta: '+3 vs last month',
      up: true,
      upIsGood: true,
      drillCategory: 'articles',
    },
    {
      id: 'sentiment',
      label: 'Net public sentiment',
      value: `+${31 + Math.min(6, liveBump)}`,
      delta: '+5 pts vs last period',
      up: true,
      upIsGood: true,
      drillCategory: 'posts',
    },
    {
      id: 'media-tone',
      label: 'Media tone (30d)',
      value: '61% factual-positive',
      delta: '+4 pts',
      up: true,
      upIsGood: true,
      drillCategory: 'articles',
    },
    {
      id: 'stakeholder-confidence',
      label: 'Stakeholder confidence',
      value: '68 / 100',
      delta: '+2',
      up: true,
      upIsGood: true,
      drillCategory: 'stakeholders',
    },
    {
      id: 'risk',
      label: 'Open risk signals',
      value: String(7 + (liveBump % 3)),
      delta: '-2 vs last week',
      up: false,
      upIsGood: false,
      drillCategory: 'alerts',
    },
    {
      id: 'broadcast-reach',
      label: 'Broadcast reach (7d)',
      value: '4.1M',
      delta: '+9%',
      up: true,
      upIsGood: true,
      drillCategory: 'broadcasts',
    },
  ];
}
