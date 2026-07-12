/**
 * DEMO DATA ENGINE — the single deterministic source of every simulated
 * enterprise record.
 *
 * Design:
 * - The logical universe (LOGICAL_COUNTS) is *declared*, not materialised.
 * - Every record is generated on demand from (kind, index) with a seeded
 *   PRNG, so record #7 341 of 124 800 is identical on every machine and
 *   every visit. Generated records pass through a small bounded cache.
 * - Index 0 is the most recent record at the baseline instant; timestamps
 *   spread across ten years with a strong recency bias.
 * - “Live” records that appear while the simulation clock runs come from
 *   a separate seeded namespace, so the baseline never shifts underneath
 *   Reset Demo.
 */

import type {
  BroadcastMention,
  Campaign,
  EnterpriseAlert,
  EnterpriseAlertType,
  Influencer,
  Journalist,
  NewsArticle,
  Organisation,
  Publication,
  ReportRecord,
  ReportType,
  SocialPost,
  Stakeholder,
  Station,
  TranscriptSegment,
} from '../../types/enterprise';
import type { Emotion, Sentiment } from '../../types/enterprise';
import { pick, pickN, rangeInt, rngFor, weighted } from './seed';
import {
  BASELINE_MS,
  BEATS,
  FIRST_NAMES,
  HASHTAGS,
  HEADLINE_PATTERNS,
  LAST_NAMES,
  LOGICAL_COUNTS,
  ORGANISATIONS,
  PLATFORMS,
  POST_CLOSERS,
  POST_OPENERS,
  PROGRAMME_NAMES,
  PROVINCES,
  PUBLICATIONS,
  STAKEHOLDER_ROLES,
  STATIONS,
  TOPICS,
} from './universe';

const TEN_YEARS_MIN = 10 * 365 * 24 * 60;

/** Recency-biased timestamp: index 0 ≈ now, last index ≈ 10 years ago. */
function timestampFor(_kind: string, index: number, total: number, rnd: () => number): string {
  const frac = Math.pow(index / Math.max(1, total), 1.55);
  const minutesAgo = 4 + frac * TEN_YEARS_MIN + rnd() * 30;
  return new Date(BASELINE_MS - minutesAgo * 60_000).toISOString();
}

function sentimentFor(rnd: () => number, tone: number): Sentiment {
  return weighted(rnd, [
    ['positive', tone],
    ['neutral', 0.55],
    ['concerned', 1 - tone],
  ]);
}

const EMOTIONS_BY_SENTIMENT: Record<Sentiment, Emotion[]> = {
  positive: ['hopeful', 'proud', 'curious'],
  neutral: ['curious', 'hopeful', 'frustrated'],
  concerned: ['frustrated', 'anxious', 'angry'],
};

function personName(rnd: () => number): string {
  return `${pick(rnd, FIRST_NAMES)} ${pick(rnd, LAST_NAMES)}`;
}

/** Small bounded memo cache so hot lists don't regenerate every render. */
function memo<T>(fn: (i: number) => T, limit = 4000): (i: number) => T {
  const cache = new Map<number, T>();
  return (i: number) => {
    const hit = cache.get(i);
    if (hit !== undefined) return hit;
    const value = fn(i);
    if (cache.size >= limit) {
      const first = cache.keys().next().value;
      if (first !== undefined) cache.delete(first);
    }
    cache.set(i, value);
    return value;
  };
}

// ---------- Reference entities (small, fully materialised) ----------

export const publications: Publication[] = PUBLICATIONS.map((p, i) => {
  const rnd = rngFor('publication', i);
  return {
    id: `pub-${i}`,
    name: p.name,
    mediaType: p.mediaType as Publication['mediaType'],
    reach: rangeInt(rnd, 40_000, 1_400_000),
    province: pick(rnd, PROVINCES),
  };
});

export const stations: Station[] = STATIONS.map((s, i) => {
  const rnd = rngFor('station', i);
  return {
    id: `stn-${i}`,
    name: s.name,
    medium: s.medium as Station['medium'],
    audience: rangeInt(rnd, 80_000, 2_600_000),
    language: s.language,
  };
});

export const organisations: Organisation[] = ORGANISATIONS.map((o, i) => {
  const rnd = rngFor('org', i);
  return { id: `org-${i}`, name: o.name, sector: o.sector, province: pick(rnd, PROVINCES) };
});

export const topics = TOPICS;

export function topicLabel(topicId: string): string {
  return TOPICS.find((t) => t.id === topicId)?.label ?? topicId;
}

// ---------- Generated entities (indexed, on demand) ----------

export const getJournalist = memo((i: number): Journalist => {
  const rnd = rngFor('journalist', i);
  return {
    id: `jrn-${i}`,
    kind: 'journalist',
    name: personName(rnd),
    publicationId: publications[i % publications.length].id,
    beat: pick(rnd, BEATS),
    influence: rangeInt(rnd, 22, 96),
    stance: weighted(rnd, [
      ['balanced', 3],
      ['critical', 1.4],
      ['supportive', 1],
    ]),
    province: pick(rnd, PROVINCES),
  };
});

export const getInfluencer = memo((i: number): Influencer => {
  const rnd = rngFor('influencer', i);
  const name = personName(rnd);
  const followers = Math.round(Math.pow(10, 3 + rnd() * 3.2)); // 1k – ~1.6M
  return {
    id: `inf-${i}`,
    kind: 'influencer',
    name,
    handle: `@${name.split(' ')[0].toLowerCase()}_${(i * 7) % 997}`,
    platform: pick(rnd, PLATFORMS),
    followers,
    engagementRate: Math.round((0.8 + rnd() * 7.5) * 10) / 10,
    topics: pickN(rnd, TOPICS, rangeInt(rnd, 1, 3)).map((t) => t.id),
    province: pick(rnd, PROVINCES),
    language: pick(rnd, ['English', 'isiZulu', 'isiXhosa', 'Afrikaans', 'Sesotho'] as const),
    brandAlignment: rangeInt(rnd, 25, 95),
    authenticity: rangeInt(rnd, 40, 98),
    risk: weighted(rnd, [
      ['low', 5],
      ['medium', 2],
      ['high', 0.7],
    ]),
    bio: `Fictional creator focused on ${topicLabel(pick(rnd, TOPICS).id).toLowerCase()} conversations. Synthetic record for demonstration only.`,
  };
});

export const getStakeholder = memo((i: number): Stakeholder => {
  const rnd = rngFor('stakeholder', i);
  const stance = weighted(rnd, [
    ['neutral', 3],
    ['supportive', 2.2],
    ['critical', 1.6],
  ] as const);
  const role = pick(rnd, STAKEHOLDER_ROLES);
  return {
    id: `stk-${i}`,
    kind: 'stakeholder',
    name: personName(rnd),
    role,
    organisationId: organisations[i % organisations.length].id,
    province: pick(rnd, PROVINCES),
    languages: pickN(rnd, ['English', 'isiZulu', 'isiXhosa', 'Afrikaans', 'Sepedi', 'Setswana'] as const, rangeInt(rnd, 1, 2)),
    bio: `Fictional ${role.toLowerCase()} active in local programme conversations. Synthetic profile generated for demonstration.`,
    influence: rangeInt(rnd, 15, 97),
    trust: rangeInt(rnd, 30, 94),
    risk: stance === 'critical' ? rangeInt(rnd, 45, 88) : rangeInt(rnd, 8, 55),
    stance,
    topics: pickN(rnd, TOPICS, rangeInt(rnd, 1, 3)).map((t) => t.id),
    campaignIds: [`cmp-${i % LOGICAL_COUNTS.campaigns}`],
  };
});

export const getCampaign = memo((i: number): Campaign => {
  const rnd = rngFor('campaign', i);
  const topic = TOPICS[i % TOPICS.length];
  const status = weighted(rnd, [
    ['completed', 5],
    ['active', 1.6],
    ['planned', 0.8],
    ['archived', 1],
  ] as const);
  const qualifier = pick(rnd, ['Outreach', 'Awareness', 'Response', 'Information', 'Engagement'] as const);
  return {
    id: `cmp-${i}`,
    kind: 'campaign',
    name: `${topic.label} ${qualifier} ${2017 + (i % 10)}`,
    status,
    objective: pick(rnd, [
      'Raise awareness and drive applications',
      'Correct circulating misinformation calmly',
      'Reassure affected communities with practical detail',
      'Increase uptake of official channels',
      'Strengthen trust with local stakeholders',
    ] as const),
    topicId: topic.id,
    channels: pickN(rnd, ['Community radio', 'WhatsApp broadcast', 'Facebook', 'Regional press', 'SMS notice', 'Posters & print'] as const, rangeInt(rnd, 2, 4)),
    audiences: pickN(rnd, ['Graduates', 'Parents & guardians', 'Employers', 'Residents', 'Community organisers', 'Small business owners'] as const, rangeInt(rnd, 2, 3)),
    startDay: -rangeInt(rnd, 5, 3600),
    budgetIndex: rangeInt(rnd, 20, 95),
    performance: rangeInt(rnd, 34, 93),
    risk: weighted(rnd, [
      ['low', 4],
      ['medium', 2],
      ['high', 0.8],
    ]),
    summary: `Fictional ${topic.label.toLowerCase()} campaign coordinating ${qualifier.toLowerCase()} activity across provinces. Illustrative record.`,
  };
});

function makePost(namespace: string, i: number, total: number): SocialPost {
  const rnd = rngFor(namespace, i);
  const topic = weighted(
    rnd,
    TOPICS.map((t) => [t, t.id === 'jobs-skills' || t.id === 'application-process' ? 2 : 1] as [
      (typeof TOPICS)[number],
      number,
    ]),
  );
  const sentiment = sentimentFor(rnd, topic.tone);
  const isInfluencer = rnd() < 0.12;
  const authorId = isInfluencer ? `inf-${rangeInt(rnd, 0, LOGICAL_COUNTS.influencers - 1)}` : null;
  const reach = Math.round(Math.pow(10, 1.6 + rnd() * 3.4));
  return {
    id: `${namespace}-${i}`,
    kind: 'post',
    platform: pick(rnd, PLATFORMS),
    authorHandle: authorId
      ? getInfluencer(Number(authorId.slice(4))).handle
      : `@${pick(rnd, FIRST_NAMES).toLowerCase()}${rangeInt(rnd, 10, 99)}`,
    authorId,
    text: `${pick(rnd, POST_OPENERS)} ${topic.label.toLowerCase()} — ${pick(rnd, POST_CLOSERS)}`,
    hashtags: pickN(rnd, HASHTAGS, rangeInt(rnd, 1, 3)),
    topicId: topic.id,
    campaignId: rnd() < 0.4 ? `cmp-${i % LOGICAL_COUNTS.campaigns}` : null,
    province: pick(rnd, PROVINCES),
    language: weighted(rnd, [
      ['English', 4],
      ['isiZulu', 2],
      ['isiXhosa', 1.4],
      ['Afrikaans', 1.2],
      ['Sesotho', 0.8],
      ['Setswana', 0.6],
    ]),
    sentiment,
    emotion: pick(rnd, EMOTIONS_BY_SENTIMENT[sentiment]),
    reach,
    engagement: Math.round(reach * (0.01 + rnd() * 0.08)),
    comments: rangeInt(rnd, 0, 240),
    timestamp: timestampFor(namespace, i, total, rnd),
  };
}

export const getPost = memo((i: number) => makePost('post', i, LOGICAL_COUNTS.posts));

export const getArticle = memo((i: number): NewsArticle => {
  const rnd = rngFor('article', i);
  const topic = pick(rnd, TOPICS);
  const journalist = getJournalist(i % LOGICAL_COUNTS.journalists);
  const publication = publications.find((p) => p.id === journalist.publicationId)!;
  const pattern = pick(rnd, HEADLINE_PATTERNS);
  const province = pick(rnd, PROVINCES);
  const sentiment = sentimentFor(rnd, topic.tone * (journalist.stance === 'critical' ? 0.7 : 1));
  return {
    id: `art-${i}`,
    kind: 'article',
    mediaType: publication.mediaType,
    headline: pattern.replace('{topic}', topic.label.toLowerCase()).replace('{province}', province),
    summary: `Illustrative coverage examining ${topic.label.toLowerCase()} from a ${journalist.stance} angle, with reaction from fictional community voices in ${province}.`,
    publicationId: publication.id,
    journalistId: journalist.id,
    topicId: topic.id,
    campaignId: rnd() < 0.45 ? `cmp-${i % LOGICAL_COUNTS.campaigns}` : null,
    province,
    language: pick(rnd, ['English', 'Afrikaans', 'isiZulu'] as const),
    sentiment,
    framing: weighted(rnd, [
      ['factual', 3],
      ['supportive', 1.4],
      ['critical', 1.4],
      ['investigative', 0.8],
    ]),
    reach: rangeInt(rnd, 4_000, 900_000),
    quotes: [
      `“Communities want practical detail, not slogans,” says a fictional ${pick(rnd, STAKEHOLDER_ROLES).toLowerCase()}.`,
    ],
    timestamp: timestampFor('article', i, LOGICAL_COUNTS.articles, rnd),
  };
});

export const getBroadcast = memo((i: number): BroadcastMention => {
  const rnd = rngFor('broadcast', i);
  const station = stations[i % stations.length];
  const topic = pick(rnd, TOPICS);
  return {
    id: `brd-${i}`,
    kind: 'broadcast',
    medium: station.medium,
    stationId: station.id,
    programme: pick(rnd, PROGRAMME_NAMES),
    speaker: personName(rnd),
    snippet: `…the ${topic.label.toLowerCase()} discussion continues, with callers asking how the programme reaches ${pick(rnd, PROVINCES)} communities…`,
    topicId: topic.id,
    campaignId: rnd() < 0.35 ? `cmp-${i % LOGICAL_COUNTS.campaigns}` : null,
    sentiment: sentimentFor(rnd, topic.tone),
    audience: Math.round(station.audience * (0.15 + rnd() * 0.5)),
    province: pick(rnd, PROVINCES),
    language: station.language,
    timestamp: timestampFor('broadcast', i, LOGICAL_COUNTS.broadcasts, rnd),
    durationSec: rangeInt(rnd, 40, 480),
  };
});

const ALERT_TYPES: [EnterpriseAlertType, number][] = [
  ['mention-spike', 2.5],
  ['sentiment-spike', 2],
  ['keyword-spike', 1.6],
  ['breaking-news', 1.2],
  ['broadcast-mention', 1.2],
  ['influencer-activity', 1],
  ['stakeholder-activity', 1],
  ['reputation-movement', 0.9],
  ['risk-escalation', 0.8],
  ['geographic-spike', 0.8],
  ['unsupported-claim', 0.7],
  ['crisis-signal', 0.4],
];

const ALERT_TITLES: Record<EnterpriseAlertType, string> = {
  'sentiment-spike': 'Sentiment moving sharply on {topic}',
  'mention-spike': 'Mention volume spike detected on {topic}',
  'risk-escalation': 'Risk escalation flagged for {topic}',
  'breaking-news': 'Breaking coverage published on {topic}',
  'broadcast-mention': 'Broadcast segment discussing {topic}',
  'influencer-activity': 'High-reach creator posting about {topic}',
  'stakeholder-activity': 'Key stakeholder speaking on {topic}',
  'crisis-signal': 'Crisis indicator pattern forming around {topic}',
  'unsupported-claim': 'Unsupported claim circulating about {topic}',
  'reputation-movement': 'Reputation index movement linked to {topic}',
  'keyword-spike': 'Keyword spike detected within {topic}',
  'geographic-spike': 'Regional conversation spike on {topic}',
};

export const getAlert = memo((i: number): EnterpriseAlert => {
  const rnd = rngFor('ent-alert', i);
  const type = weighted(rnd, ALERT_TYPES);
  const topic = pick(rnd, TOPICS);
  const severity = weighted(rnd, [
    ['watch', 3],
    ['info', 2],
    ['risk', 1.6],
    ['critical', 0.4],
  ] as const);
  // Evidence links to deterministic nearby records of the relevant kinds.
  const evidenceIds =
    type === 'breaking-news'
      ? [`art-${i % 400}`, `art-${(i + 7) % 400}`]
      : type === 'broadcast-mention'
        ? [`brd-${i % 300}`, `post-${i % 900}`]
        : [`post-${i % 900}`, `post-${(i + 13) % 900}`, `art-${i % 400}`];
  return {
    id: `alr-${i}`,
    kind: 'alert',
    type,
    severity,
    title: ALERT_TITLES[type].replace('{topic}', topic.label.toLowerCase()),
    detail: `Deterministic demo signal: monitored ${topic.label.toLowerCase()} activity crossed its illustrative threshold. Open the evidence records to see exactly which simulated items triggered it.`,
    topicId: topic.id,
    campaignId: rnd() < 0.5 ? `cmp-${i % LOGICAL_COUNTS.campaigns}` : null,
    evidenceIds,
    timestamp: timestampFor('ent-alert', i, LOGICAL_COUNTS.alerts, rnd),
  };
});

const REPORT_TYPES: ReportType[] = [
  'executive-intelligence',
  'campaign-performance',
  'media-coverage',
  'social-listening',
  'stakeholder',
  'influencer',
  'focus-group',
  'risk',
  'crisis',
  'reputation',
  'broadcast',
  'weekly-trend',
  'monthly-strategic-review',
];

export function reportTypeLabel(t: ReportType): string {
  return t
    .split('-')
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}

export const getReport = memo((i: number): ReportRecord => {
  const rnd = rngFor('report', i);
  const type = REPORT_TYPES[i % REPORT_TYPES.length];
  const ts = timestampFor('report', i, LOGICAL_COUNTS.reports, rnd);
  return {
    id: `rpt-${i}`,
    kind: 'report',
    type,
    title: `${reportTypeLabel(type)} — ${new Date(ts).toLocaleDateString('en-ZA', { month: 'short', year: 'numeric' })}`,
    createdAt: ts,
    periodLabel: pick(rnd, ['Last 7 days', 'Last 30 days', 'Quarter to date', 'Custom period'] as const),
    campaignId: rnd() < 0.6 ? `cmp-${i % LOGICAL_COUNTS.campaigns}` : null,
    favourite: false,
    archived: false,
    schedule: weighted(rnd, [
      ['none', 4],
      ['weekly', 1.5],
      ['monthly', 1],
      ['daily', 0.4],
    ] as const),
    supportingIds: [`post-${i % 900}`, `art-${i % 400}`, `brd-${i % 300}`],
  };
});

/** Live feed items that appear while the simulation clock runs. */
export function getLivePost(k: number, simMinutes: number): SocialPost {
  const base = makePost('live-post', k, 600);
  return {
    ...base,
    timestamp: new Date(BASELINE_MS + (simMinutes - k * 2) * 60_000).toISOString(),
  };
}

/** Deterministic rolling transcript for a broadcast mention. */
export function getTranscript(broadcastIndex: number): TranscriptSegment[] {
  const rnd = rngFor('transcript', broadcastIndex);
  const b = getBroadcast(broadcastIndex);
  const speakers = [b.speaker, 'Host', personName(rnd), 'Caller'];
  const lines = [
    `Welcome back — we are talking about ${topicLabel(b.topicId).toLowerCase()} this ${b.medium === 'radio' ? 'morning' : 'evening'}.`,
    'Our lines are open, and the studio inbox is already busy.',
    `The question many are asking is simple: where do people actually go to apply?`,
    'A caller from the previous segment raised the documents issue again.',
    `Officials say support desks are available in every province.`,
    'Let us take another call on this topic.',
    'That is an important point about connectivity costs in rural districts.',
    'We will return to the programme details after the break.',
    'To recap: the deadline, the portal, and the walk-in centres.',
    'Thank you to our fictional panel for keeping this practical.',
  ];
  return lines.map((text, idx) => ({
    id: `${b.id}-seg-${idx}`,
    atSec: idx * Math.max(20, Math.floor(b.durationSec / lines.length)),
    speaker: speakers[idx % speakers.length],
    text,
    sentiment: idx % 4 === 3 ? 'concerned' : idx % 3 === 0 ? 'positive' : 'neutral',
    keywords: pickN(rnd, ['deadline', 'portal', 'documents', 'helpline', 'province', 'support'] as const, 2),
  }));
}

/** Resolve any record id (e.g. from alert evidence) to its record. */
export function resolveRecord(
  id: string,
):
  | SocialPost
  | NewsArticle
  | BroadcastMention
  | Stakeholder
  | Influencer
  | Journalist
  | Campaign
  | EnterpriseAlert
  | ReportRecord
  | null {
  const [prefix, num] = [id.slice(0, id.indexOf('-')), Number(id.slice(id.indexOf('-') + 1))];
  if (Number.isNaN(num)) return null;
  switch (prefix) {
    case 'post':
      return getPost(num);
    case 'art':
      return getArticle(num);
    case 'brd':
      return getBroadcast(num);
    case 'stk':
      return getStakeholder(num);
    case 'inf':
      return getInfluencer(num);
    case 'jrn':
      return getJournalist(num);
    case 'cmp':
      return getCampaign(num);
    case 'alr':
      return getAlert(num);
    case 'rpt':
      return getReport(num);
    default:
      return null;
  }
}
