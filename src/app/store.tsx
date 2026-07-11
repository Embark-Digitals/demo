/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type {
  ApprovalStage,
  AuditEvent,
  MessageAnalysis,
  MessageDraft,
} from '../types/domain';
import { defaultScenario, getScenario } from '../data/scenarios';
import { governanceService, recommendationService } from '../services/mock';

const STORAGE_KEY = 'insight360-demo-state-v1';

export interface DemoState {
  draft: MessageDraft;
  analysis: MessageAnalysis | null;
  /** Context-adjusted score of the previous run, for improvement deltas. */
  previousScore: number | null;
  /** Incremented on every run so the UI can react to re-analysis. */
  analysisRun: number;
  appliedRewrite: boolean;
  stage: ApprovalStage;
  audit: AuditEvent[];
  simulatedDays: number;
  tourStep: number | null; // null = tour off
}

export function initialDraft(scenarioId = defaultScenario.id): MessageDraft {
  const scenario = getScenario(scenarioId);
  return {
    text: scenario.draftText,
    objective: scenario.objective,
    channels: scenario.channels.slice(0, 2),
    audiences: scenario.audiences.slice(0, 2),
    region: scenario.region,
    language: 'English',
    riskTolerance: 'balanced',
    scenarioId: scenario.id,
  };
}

function auditEvent(actor: string, action: string, detail: string): AuditEvent {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    actor,
    action,
    detail,
  };
}

export const initialState: DemoState = {
  draft: initialDraft(),
  analysis: null,
  previousScore: null,
  analysisRun: 0,
  appliedRewrite: false,
  stage: 'draft',
  audit: [
    auditEvent(
      'System',
      'Workspace initialised',
      'Lefokisi Demo Workspace loaded with illustrative data.',
    ),
  ],
  simulatedDays: 0,
  tourStep: null,
};

export type DemoAction =
  | { type: 'set-draft'; patch: Partial<MessageDraft> }
  | { type: 'load-scenario'; scenarioId: string }
  | { type: 'run-analysis' }
  | { type: 'apply-recommendation' }
  | { type: 'advance-stage'; stage: ApprovalStage; note?: string }
  | { type: 'simulate-day' }
  | { type: 'tour'; step: number | null }
  | { type: 'reset' };

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'set-draft':
      return { ...state, draft: { ...state.draft, ...action.patch } };

    case 'load-scenario': {
      return {
        ...state,
        draft: initialDraft(action.scenarioId),
        analysis: null,
        appliedRewrite: false,
        stage: 'draft',
        audit: [
          ...state.audit,
          auditEvent(
            'Communications Analyst',
            'Scenario loaded',
            `Scenario preset "${getScenario(action.scenarioId).name}" loaded into the Message Lab.`,
          ),
        ],
      };
    }

    case 'run-analysis': {
      const analysis = recommendationService.analyse(state.draft);
      return {
        ...state,
        analysis,
        previousScore: state.analysis?.contextAdjustedScore ?? null,
        analysisRun: state.analysisRun + 1,
        stage: state.stage === 'draft' ? 'analysis-complete' : state.stage,
        audit: [
          ...state.audit,
          auditEvent(
            'Analysis engine (demo heuristic)',
            'Message analysed',
            `Predicted reception ${analysis.predictedScore}/100, context-adjusted ${analysis.contextAdjustedScore}/100 (${analysis.confidence} confidence).`,
          ),
        ],
      };
    }

    case 'apply-recommendation': {
      if (!state.analysis) return state;
      return {
        ...state,
        draft: { ...state.draft, text: state.analysis.recommendedRewrite },
        appliedRewrite: true,
        stage: state.stage === 'analysis-complete' ? 'revision-required' : state.stage,
        audit: [
          ...state.audit,
          auditEvent(
            'Communications Analyst',
            'Recommendation applied',
            'Recommended rewrite loaded into the draft for retesting.',
          ),
        ],
      };
    }

    case 'advance-stage': {
      const allowed = governanceService.nextStages(state.stage, state.analysis);
      if (!allowed.includes(action.stage)) return state;
      return {
        ...state,
        stage: action.stage,
        audit: [
          ...state.audit,
          auditEvent(
            action.stage === 'approved-simulated'
              ? 'Communications Manager (human reviewer)'
              : 'Communications Analyst',
            `Stage changed to ${governanceService.stageLabel(action.stage)}`,
            action.note ??
              'Status advanced through the human approval workflow. No real publication occurs in this demo.',
          ),
        ],
      };
    }

    case 'simulate-day': {
      if (state.simulatedDays >= 4) return state;
      return {
        ...state,
        simulatedDays: state.simulatedDays + 1,
        audit: [
          ...state.audit,
          auditEvent(
            'Monitoring simulation',
            'Simulated day advanced',
            `Illustrative listening data advanced to day +${state.simulatedDays + 1}.`,
          ),
        ],
      };
    }

    case 'tour':
      return { ...state, tourStep: action.step };

    case 'reset':
      return {
        ...initialState,
        audit: [
          auditEvent('System', 'Demo reset', 'All demo state restored to its initial values.'),
        ],
      };
  }
}

interface DemoContextValue {
  state: DemoState;
  dispatch: React.Dispatch<DemoAction>;
}

const DemoContext = createContext<DemoContextValue | null>(null);

function loadPersisted(): DemoState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return initialState;
    const parsed = JSON.parse(raw) as Partial<DemoState>;
    return {
      ...initialState,
      ...parsed,
      draft: { ...initialState.draft, ...(parsed.draft ?? {}) },
      tourStep: null, // never resume mid-tour
    };
  } catch {
    return initialState;
  }
}

export function DemoStateProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, undefined, loadPersisted);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage unavailable (private mode) — demo still works in memory.
    }
  }, [state]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoContextValue {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used within DemoStateProvider');
  return ctx;
}
