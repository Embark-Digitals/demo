import type {
  Alert,
  ApprovalStage,
  CalibrationComparison,
  ChannelSlice,
  IntelligenceMetric,
  MessageAnalysis,
  MessageDraft,
  Persona,
  RegionSlice,
  Scenario,
  SentimentPoint,
  Topic,
} from '../../types/domain';

/**
 * Service contracts. The demo ships mock implementations
 * (services/mock); a production build would swap these for
 * API-backed implementations without touching the UI.
 */

export interface IntelligenceService {
  getOverviewMetrics(): IntelligenceMetric[];
  /** Sentiment/mention series, extended by `extraDays` simulated days (0–4). */
  getSentimentSeries(extraDays: number): SentimentPoint[];
  getTopics(): Topic[];
  getAlerts(): Alert[];
  getRegions(): RegionSlice[];
  getChannelMix(): ChannelSlice[];
  getCalibration(analysis: MessageAnalysis | null): CalibrationComparison[];
  maxSimulatedDays: number;
}

export interface PersonaService {
  getPersonas(): Persona[];
}

export interface RecommendationService {
  analyse(draft: MessageDraft): MessageAnalysis;
  getScenarios(): Scenario[];
}

export interface GovernanceService {
  stageLabel(stage: ApprovalStage): string;
  /** Stages reachable from the current one, in demo order. */
  nextStages(stage: ApprovalStage, analysis: MessageAnalysis | null): ApprovalStage[];
  stageOrder: ApprovalStage[];
}
