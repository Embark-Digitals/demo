/**
 * Assistant intent router + response generator.
 *
 * Chat-first surface over the existing deterministic engines. A lightweight
 * keyword router maps a natural-language question to an intent, then the answer
 * is assembled from the same synthetic engines the dashboards use
 * (`generateInsight`, aggregates, topic mix) and given an inline tool-card plus
 * a deep link to the full module. Fully deterministic; no model is called.
 */

import type {
  AssistantCard,
  AssistantConfidence,
  AssistantMessage,
} from '../../types/assistant';
import { generateInsight, type InsightContext } from './aiInsight';
import { executiveKpis, sentimentByDay, topicDistribution } from './aggregates';
import { topics } from './demoDataEngine';

export type AssistantIntent =
  | 'listening'
  | 'media'
  | 'broadcast'
  | 'executive'
  | 'stakeholder'
  | 'influencer'
  | 'campaign'
  | 'report'
  | 'alert'
  | 'search'
  | 'message'
  | 'general';

export interface AssistantReply {
  intent: AssistantIntent;
  text: string[];
  card?: AssistantCard;
  route?: { to: string; label: string };
  confidence: AssistantConfidence;
}

/** Starter prompts shown on the empty state and after each answer. */
export const ASSISTANT_SUGGESTIONS = [
  'What are people saying about us this week?',
  'Give me an executive reputation brief',
  "Scan today's media coverage",
  'Where is reputation risk rising?',
  'Draft a response to the funding questions',
  'Compare share of conversation by topic',
] as const;

// First matching rule wins; order encodes priority.
const RULES: { intent: AssistantIntent; re: RegExp }[] = [
  { intent: 'executive', re: /\b(executive|reputation|brief|board|kpi|overview|health|dashboard|summar)/i },
  { intent: 'report', re: /\b(report|export|pdf|board pack|download)/i },
  { intent: 'media', re: /\b(media|press|coverage|news|article|journalist|headline|outlet)/i },
  { intent: 'broadcast', re: /\b(broadcast|radio|\btv\b|television|talk\s?show|on air|transcript)/i },
  { intent: 'alert', re: /\b(alert|risk|crisis|protest|escalat|threat|spike|warning)/i },
  { intent: 'stakeholder', re: /\b(stakeholder|partner|official|department|council|minister|regulator)/i },
  { intent: 'influencer', re: /\b(influencer|creator|amplif|reach)/i },
  { intent: 'campaign', re: /\b(campaign)/i },
  { intent: 'search', re: /\b(search|find|look ?up|filter|query)/i },
  { intent: 'message', re: /\b(draft|write|respond|reply|message|statement|test|rewrite|post)/i },
  {
    intent: 'listening',
    re: /\b(saying|sentiment|social|listen|mention|conversation|public|talking|feel|opinion)/i,
  },
];

export function routeQuery(query: string): AssistantIntent {
  for (const r of RULES) if (r.re.test(query)) return r.intent;
  return 'general';
}

/** Match a monitored topic named in the query, else fall back to the first topic. */
function detectTopicId(query: string): string {
  const q = query.toLowerCase();
  const match = topics.find((t) => q.includes(t.label.toLowerCase()));
  return match?.id ?? topics[0].id;
}

function sentimentCard(simMinutes: number): AssistantCard {
  const s = sentimentByDay(14, simMinutes);
  const latest = s[s.length - 1];
  return {
    kind: 'sentiment',
    title: 'Sentiment movement (14 days)',
    series: s.map((p) => ({ label: p.label, positive: p.positive, concerned: p.concerned })),
    caption: `Positive now ${latest.positive}%, concerned ${latest.concerned}% across the simulated feed.`,
  };
}

function kpiCard(simMinutes: number): AssistantCard {
  const kpis = executiveKpis(simMinutes)
    .slice(0, 4)
    .map((k) => ({ label: k.label, value: k.value, delta: k.delta, up: k.up }));
  return { kind: 'kpi', title: 'Executive indicators', kpis };
}

function topicsCard(): AssistantCard {
  const d = topicDistribution().slice(0, 6);
  return {
    kind: 'topics',
    title: 'Share of conversation by topic',
    data: d.map((t) => ({ label: t.label, share: t.value })),
    caption: `Led by ${d[0].label} at ${d[0].value}% of the simulated conversation.`,
  };
}

const ROUTES: Record<string, { to: string; label: string }> = {
  listening: { to: '/listening', label: 'Open Social Listening' },
  media: { to: '/media', label: 'Open Media Monitoring' },
  broadcast: { to: '/broadcast', label: 'Open Broadcast Monitor' },
  executive: { to: '/executive', label: 'Open Executive Centre' },
  stakeholder: { to: '/stakeholders', label: 'Open Stakeholders' },
  influencer: { to: '/influencers', label: 'Open Influencers' },
  campaign: { to: '/campaigns', label: 'Open Campaign Centre' },
  report: { to: '/reports', label: 'Open Reports Centre' },
  alert: { to: '/alerts', label: 'Open Alerts' },
  search: { to: '/search', label: 'Open Search Centre' },
  message: { to: '/message-lab', label: 'Open Message Lab' },
  general: { to: '/overview', label: 'Open Intelligence Pulse' },
};

const INSIGHT_MODULE: Record<string, InsightContext['module']> = {
  listening: 'listening',
  media: 'media',
  broadcast: 'broadcast',
  executive: 'executive',
  stakeholder: 'stakeholder',
  influencer: 'influencer',
  campaign: 'campaign',
  report: 'report',
  alert: 'alert',
};

/** Deterministically answer a question against the simulated universe. */
export function respond(query: string, simMinutes: number): AssistantReply {
  const intent = routeQuery(query);
  const topicId = detectTopicId(query);

  if (intent === 'search') {
    return {
      intent,
      confidence: 'moderate',
      route: ROUTES.search,
      text: [
        'I can search the simulated intelligence universe (~190,000 records) for that.',
        'Open the Search Centre to run boolean and phrase queries with facets and filters, then save the search as a live watch rule with a running match count.',
      ],
    };
  }

  if (intent === 'message') {
    return {
      intent,
      confidence: 'moderate',
      route: ROUTES.message,
      text: [
        'Drafting and pressure-testing a public message happens in the Message Lab.',
        'It scores the draft on seven dimensions using transparent demo heuristics, proposes a rewrite, and routes it through the human approval workflow — nothing is ever published automatically.',
      ],
    };
  }

  if (intent === 'general') {
    const insight = generateInsight({ module: 'executive', topicId, simMinutes });
    return {
      intent,
      confidence: insight.confidence,
      route: ROUTES.general,
      card: kpiCard(simMinutes),
      text: ["Here's the current read across the simulated intelligence picture.", ...insight.body.slice(0, 2)],
    };
  }

  const insight = generateInsight({ module: INSIGHT_MODULE[intent], topicId, simMinutes });
  let card: AssistantCard | undefined;
  if (intent === 'executive' || intent === 'report') card = kpiCard(simMinutes);
  else if (intent === 'media' || intent === 'alert') card = topicsCard();
  else if (intent === 'listening' || intent === 'broadcast') card = sentimentCard(simMinutes);

  return {
    intent,
    confidence: insight.confidence,
    route: ROUTES[intent],
    card,
    text: insight.body,
  };
}

let seq = 0;

/** Build a user + assistant message pair for one turn. */
export function buildTurn(
  query: string,
  simMinutes: number,
): { user: AssistantMessage; reply: AssistantMessage } {
  const r = respond(query, simMinutes);
  const createdAt = new Date().toISOString();
  const stamp = `${Date.now()}-${(seq += 1)}`;
  return {
    user: { id: `asst-u-${stamp}`, role: 'user', text: [query.trim()], createdAt },
    reply: {
      id: `asst-a-${stamp}`,
      role: 'assistant',
      text: r.text,
      card: r.card,
      route: r.route,
      confidence: r.confidence,
      createdAt,
    },
  };
}
