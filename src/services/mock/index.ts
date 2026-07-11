import type {
  GovernanceService,
  IntelligenceService,
  PersonaService,
  RecommendationService,
} from '../contracts';
import type { ApprovalStage, MessageAnalysis } from '../../types/domain';
import {
  alerts,
  baseSentimentSeries,
  calibrationBase,
  channelMix,
  extensionDays,
  overviewMetrics,
  regions,
  topics,
} from '../../data/intelligence';
import { personas } from '../../data/personas';
import { scenarios } from '../../data/scenarios';
import { analyseMessage } from '../../utils/analysis';

export const intelligenceService: IntelligenceService = {
  getOverviewMetrics: () => overviewMetrics,
  getSentimentSeries: (extraDays) => [
    ...baseSentimentSeries,
    ...extensionDays.slice(0, Math.max(0, Math.min(extraDays, extensionDays.length))),
  ],
  getTopics: () => topics,
  getAlerts: () => alerts,
  getRegions: () => regions,
  getChannelMix: () => channelMix,
  getCalibration: (analysis: MessageAnalysis | null) => {
    if (!analysis) return calibrationBase;
    // Anchor the illustrative "observed" values to the actual predicted
    // dimensions so the comparison stays coherent with the user's message.
    const byId = new Map(analysis.dimensions.map((d) => [d.label, d.score]));
    return calibrationBase.map((row) => ({
      ...row,
      predicted:
        row.dimension === 'Overall reception'
          ? analysis.contextAdjustedScore
          : (byId.get(row.dimension) ?? row.predicted),
      observed:
        row.dimension === 'Overall reception'
          ? Math.max(20, analysis.contextAdjustedScore - 4)
          : Math.max(20, (byId.get(row.dimension) ?? row.predicted) + (row.observed - row.predicted)),
    }));
  },
  maxSimulatedDays: extensionDays.length,
};

export const personaService: PersonaService = {
  getPersonas: () => personas,
};

export const recommendationService: RecommendationService = {
  analyse: analyseMessage,
  getScenarios: () => scenarios,
};

const STAGE_LABELS: Record<ApprovalStage, string> = {
  draft: 'Draft',
  'analysis-complete': 'Analysis Complete',
  'revision-required': 'Revision Required',
  'ready-for-review': 'Ready for Review',
  'approved-simulated': 'Approved for Simulated Publication',
};

export const governanceService: GovernanceService = {
  stageOrder: [
    'draft',
    'analysis-complete',
    'revision-required',
    'ready-for-review',
    'approved-simulated',
  ],
  stageLabel: (stage) => STAGE_LABELS[stage],
  nextStages: (stage, analysis) => {
    switch (stage) {
      case 'draft':
        return analysis ? ['analysis-complete'] : [];
      case 'analysis-complete':
        return analysis && analysis.recommendationStatus === 'approve-and-proceed'
          ? ['ready-for-review', 'revision-required']
          : ['revision-required', 'ready-for-review'];
      case 'revision-required':
        return ['ready-for-review'];
      case 'ready-for-review':
        return ['approved-simulated', 'revision-required'];
      case 'approved-simulated':
        return [];
    }
  },
};
