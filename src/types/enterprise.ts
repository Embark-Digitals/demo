/**
 * Enterprise Simulation Layer — typed domain models.
 *
 * These extend (never replace) the baseline domain in ./domain.ts.
 * Every record is generated deterministically from a fixed seed by the
 * Demo Data Engine; nothing here represents a real person, organisation,
 * publication or measurement.
 */

export type Platform = 'X (Twitter)' | 'Facebook' | 'Instagram' | 'TikTok' | 'YouTube' | 'WhatsApp';
export type MediaType = 'online-news' | 'print' | 'television' | 'radio' | 'podcast' | 'editorial';
export type Sentiment = 'positive' | 'neutral' | 'concerned';
export type Emotion = 'hopeful' | 'proud' | 'curious' | 'frustrated' | 'anxious' | 'angry';
export type RiskBand = 'low' | 'medium' | 'high';

export interface SocialPost {
  id: string;
  kind: 'post';
  platform: Platform;
  authorHandle: string;
  authorId: string | null; // influencer id when authored by a tracked influencer
  text: string;
  hashtags: string[];
  topicId: string;
  campaignId: string | null;
  province: string;
  language: string;
  sentiment: Sentiment;
  emotion: Emotion;
  reach: number;
  engagement: number;
  comments: number;
  timestamp: string; // ISO
}

export interface NewsArticle {
  id: string;
  kind: 'article';
  mediaType: MediaType;
  headline: string;
  summary: string;
  publicationId: string;
  journalistId: string;
  topicId: string;
  campaignId: string | null;
  province: string;
  language: string;
  sentiment: Sentiment;
  framing: 'supportive' | 'critical' | 'factual' | 'investigative';
  reach: number;
  quotes: string[];
  timestamp: string;
}

export interface BroadcastMention {
  id: string;
  kind: 'broadcast';
  medium: 'television' | 'radio';
  stationId: string;
  programme: string;
  speaker: string;
  snippet: string;
  topicId: string;
  campaignId: string | null;
  sentiment: Sentiment;
  audience: number;
  province: string;
  language: string;
  timestamp: string;
  durationSec: number;
}

export interface TranscriptSegment {
  id: string;
  atSec: number;
  speaker: string;
  text: string;
  sentiment: Sentiment;
  keywords: string[];
}

export interface Stakeholder {
  id: string;
  kind: 'stakeholder';
  name: string;
  role: string;
  organisationId: string;
  province: string;
  languages: string[];
  bio: string;
  influence: number; // 0-100
  trust: number;
  risk: number;
  stance: 'supportive' | 'neutral' | 'critical';
  topics: string[];
  campaignIds: string[];
}

export interface Influencer {
  id: string;
  kind: 'influencer';
  handle: string;
  name: string;
  platform: Platform;
  followers: number;
  engagementRate: number; // percent
  topics: string[];
  province: string;
  language: string;
  brandAlignment: number; // 0-100
  authenticity: number; // 0-100
  risk: RiskBand;
  bio: string;
}

export interface Journalist {
  id: string;
  kind: 'journalist';
  name: string;
  publicationId: string;
  beat: string;
  influence: number;
  stance: 'supportive' | 'balanced' | 'critical';
  province: string;
}

export interface Publication {
  id: string;
  name: string;
  mediaType: MediaType;
  reach: number;
  province: string;
}

export interface Station {
  id: string;
  name: string;
  medium: 'television' | 'radio';
  audience: number;
  language: string;
}

export interface Organisation {
  id: string;
  name: string;
  sector: string;
  province: string;
}

export type CampaignStatus = 'active' | 'planned' | 'completed' | 'archived';

export interface Campaign {
  id: string;
  kind: 'campaign';
  name: string;
  status: CampaignStatus;
  objective: string;
  topicId: string;
  channels: string[];
  audiences: string[];
  startDay: number; // sim-days relative to baseline
  budgetIndex: number; // 0-100 illustrative
  performance: number; // 0-100
  risk: RiskBand;
  summary: string;
  /** true when created/duplicated by the user during the session */
  userCreated?: boolean;
}

export type EnterpriseAlertType =
  | 'sentiment-spike'
  | 'mention-spike'
  | 'risk-escalation'
  | 'breaking-news'
  | 'broadcast-mention'
  | 'influencer-activity'
  | 'stakeholder-activity'
  | 'crisis-signal'
  | 'unsupported-claim'
  | 'reputation-movement'
  | 'keyword-spike'
  | 'geographic-spike';

export type AlertWorkflowState = 'new' | 'acknowledged' | 'escalated' | 'resolved' | 'snoozed';

export interface EnterpriseAlert {
  id: string;
  kind: 'alert';
  type: EnterpriseAlertType;
  severity: 'info' | 'watch' | 'risk' | 'critical';
  title: string;
  detail: string;
  topicId: string;
  campaignId: string | null;
  /** ids of the records that caused the alert (evidence linkage) */
  evidenceIds: string[];
  timestamp: string;
}

export type ReportType =
  | 'executive-intelligence'
  | 'campaign-performance'
  | 'media-coverage'
  | 'social-listening'
  | 'stakeholder'
  | 'influencer'
  | 'focus-group'
  | 'risk'
  | 'crisis'
  | 'reputation'
  | 'broadcast'
  | 'weekly-trend'
  | 'monthly-strategic-review';

export interface ReportRecord {
  id: string;
  kind: 'report';
  type: ReportType;
  title: string;
  createdAt: string;
  periodLabel: string;
  campaignId: string | null;
  favourite: boolean;
  archived: boolean;
  schedule: 'none' | 'daily' | 'weekly' | 'monthly';
  /** ids of records included as supporting evidence */
  supportingIds: string[];
}

export interface SavedSearch {
  id: string;
  name: string;
  query: string;
  categories: string[];
  createdAt: string;
}

export interface AIInsight {
  title: string;
  body: string[];
  confidence: 'low' | 'moderate' | 'high';
  evidenceCoverage: 'thin' | 'partial' | 'good';
  assumptions: string[];
  relatedIds: string[];
  humanReview: 'not-required' | 'recommended' | 'required';
}

/** Simulation clock */
export type ClockSpeed = 'paused' | 'realistic' | 'x5' | 'x20' | 'presentation';

export interface ClockState {
  running: boolean;
  speed: ClockSpeed;
  /** simulated minutes elapsed since baseline */
  simMinutes: number;
}

export type SearchCategory =
  | 'posts'
  | 'articles'
  | 'broadcasts'
  | 'stakeholders'
  | 'influencers'
  | 'journalists'
  | 'campaigns'
  | 'alerts'
  | 'reports';

export interface SearchFilters {
  categories: SearchCategory[];
  sentiment?: Sentiment | 'any';
  province?: string | 'any';
  platform?: Platform | 'any';
  days?: number; // lookback window in days; 0 = all history
  sort?: 'relevance' | 'newest' | 'reach';
}

export type SearchHit =
  | SocialPost
  | NewsArticle
  | BroadcastMention
  | Stakeholder
  | Influencer
  | Journalist
  | Campaign
  | EnterpriseAlert
  | ReportRecord;

export interface SearchResult {
  hits: SearchHit[];
  total: number;
  facets: { label: string; count: number }[];
  tookMs: number;
  scannedWindow: number;
}
