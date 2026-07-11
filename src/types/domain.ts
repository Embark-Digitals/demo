/**
 * Insight 360 — typed domain models.
 *
 * Everything in this demo is illustrative. Values are produced by
 * deterministic local rules (see utils/analysis.ts) and hand-authored
 * mock datasets (see data/), never by live measurement.
 */

// ---------- Intelligence / listening ----------

export type Trend = 'up' | 'down' | 'flat';

export interface IntelligenceMetric {
  id: string;
  label: string;
  value: string;
  delta: string;
  trend: Trend;
  /** Whether an upward move is good news (affects delta colouring). */
  upIsGood: boolean;
  description: string;
}

export interface SentimentPoint {
  day: string;
  positive: number;
  neutral: number;
  concerned: number;
  mentions: number;
  shareOfVoice: number;
}

export interface Topic {
  id: string;
  label: string;
  share: number;
  sentiment: 'positive' | 'mixed' | 'concerned';
  emerging?: boolean;
}

export type AlertSeverity = 'info' | 'opportunity' | 'watch' | 'risk';

export interface Alert {
  id: string;
  severity: AlertSeverity;
  title: string;
  detail: string;
  minutesAgo: number;
}

export interface RegionSlice {
  region: string;
  share: number;
}

export interface ChannelSlice {
  channel: string;
  share: number;
}

// ---------- Message testing ----------

export type Objective = 'inform' | 'invite-applications' | 'reassure' | 'correct-misinformation';
export type RiskTolerance = 'cautious' | 'balanced' | 'assertive';

export interface MessageDraft {
  text: string;
  objective: Objective;
  channels: string[];
  audiences: string[];
  region: string;
  language: string;
  riskTolerance: RiskTolerance;
  scenarioId: string;
}

export interface ScoreDimension {
  id: 'clarity' | 'trust' | 'relevance' | 'inclusivity' | 'emotion' | 'shareability' | 'risk';
  label: string;
  score: number; // 0–100. For "risk", higher = more risk.
  note: string;
}

export interface Recommendation {
  id: string;
  title: string;
  detail: string;
  kind: 'quick-win' | 'trade-off' | 'risk';
}

export interface MessageAnalysis {
  /** Predicted reception score, 0–100, before context adjustment. */
  predictedScore: number;
  /** Score after applying listening-context adjustment. */
  contextAdjustedScore: number;
  confidence: 'low' | 'moderate' | 'high';
  recommendationStatus: 'approve-and-proceed' | 'refine-and-improve' | 'rethink-and-reframe';
  dimensions: ScoreDimension[];
  summary: string;
  quickWins: Recommendation[];
  tradeOffs: Recommendation[];
  risks: Recommendation[];
  positiveAudiences: string[];
  revisionAudiences: string[];
  recommendedChannels: string[];
  recommendedTiming: string;
  recommendedRewrite: string;
  /** Feature flags detected by the heuristic — surfaced in the evidence drawer. */
  signals: AnalysisSignal[];
  personaReactions: PersonaReaction[];
}

export interface AnalysisSignal {
  id: string;
  label: string;
  present: boolean;
  effect: 'positive' | 'negative';
  weight: number;
}

// ---------- Personas ----------

export type ReceptionStatus = 'positive' | 'neutral' | 'concerned';

export interface Persona {
  id: string;
  name: string;
  segment: string;
  province: string;
  language: string;
  age: number;
  bio: string;
  /** Colour token index used by the abstract avatar. */
  hue: number;
  /** Feature sensitivities: which analysis signals this persona cares about most. */
  caresAbout: string[];
}

export interface PersonaReaction {
  personaId: string;
  status: ReceptionStatus;
  confidence: 'low' | 'moderate' | 'high';
  riskLevel: 'low' | 'medium' | 'high';
  reaction: string;
  objection: string;
  improvement: string;
}

// ---------- Governance ----------

export type ApprovalStage =
  | 'draft'
  | 'analysis-complete'
  | 'revision-required'
  | 'ready-for-review'
  | 'approved-simulated';

export interface ApprovalRecord {
  stage: ApprovalStage;
  label: string;
  role: string;
  note: string;
}

export interface AuditEvent {
  id: string;
  timestamp: string;
  actor: string;
  action: string;
  detail: string;
}

// ---------- Learning loop ----------

export interface CalibrationComparison {
  dimension: string;
  predicted: number;
  observed: number;
  varianceNote: string;
}

// ---------- Scenario presets ----------

export interface Scenario {
  id: string;
  name: string;
  summary: string;
  draftText: string;
  improvedText: string;
  objective: Objective;
  audiences: string[];
  channels: string[];
  region: string;
  /** Listening-context modifier applied to the predicted score (±). */
  contextModifier: number;
  contextNote: string;
}
