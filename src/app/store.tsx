/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useEffect, useMemo, useReducer } from 'react';
import type {
  ApprovalStage,
  AuditEvent,
  MessageAnalysis,
  MessageDraft,
} from '../types/domain';
import type {
  AlertWorkflowState,
  Campaign,
  ClockSpeed,
  ClockState,
  ReportRecord,
  SavedSearch,
} from '../types/enterprise';
import type { AssistantMessage } from '../types/assistant';
import { defaultScenario, getScenario } from '../data/scenarios';
import { governanceService, recommendationService } from '../services/mock';

/** Simulated minutes advanced per real second, by clock speed. */
export const CLOCK_SPEED_MINUTES: Record<ClockSpeed, number> = {
  paused: 0,
  realistic: 1,
  x5: 5,
  x20: 20,
  presentation: 60,
};

export interface EnterpriseSettings {
  appearance: 'dark' | 'light' | 'system';
  notificationsEnabled: boolean;
  notificationRule: 'all' | 'risk-only' | 'digest';
  exportFormat: 'csv' | 'json' | 'print';
  reducedMotionOverride: boolean;
}

export interface EnterpriseState {
  clock: ClockState;
  savedSearches: SavedSearch[];
  searchHistory: string[];
  /** Workflow state per alert id; unlisted alerts are 'new'. */
  alertStates: Record<string, AlertWorkflowState>;
  watchlist: string[];
  userCampaigns: Campaign[];
  archivedCampaignIds: string[];
  userReports: ReportRecord[];
  /** favourite/archived/schedule/title overrides for seeded reports */
  reportOverrides: Record<string, Partial<ReportRecord>>;
  /** Executive dashboard widget order (ids); hidden = absent. */
  dashboardWidgets: string[];
  /** Conversational Intelligence assistant transcript (cleared on Reset Demo). */
  assistant: AssistantMessage[];
  presentationMode: boolean;
  settings: EnterpriseSettings;
}

export const DEFAULT_DASHBOARD_WIDGETS = [
  'kpis',
  'reputation',
  'sentiment',
  'mentions',
  'topics',
  'geo',
  'briefing',
] as const;

export const initialEnterpriseState: EnterpriseState = {
  clock: { running: false, speed: 'realistic', simMinutes: 0 },
  savedSearches: [],
  searchHistory: [],
  alertStates: {},
  watchlist: [],
  userCampaigns: [],
  archivedCampaignIds: [],
  userReports: [],
  reportOverrides: {},
  dashboardWidgets: [...DEFAULT_DASHBOARD_WIDGETS],
  assistant: [],
  presentationMode: false,
  settings: {
    appearance: 'dark',
    notificationsEnabled: true,
    notificationRule: 'all',
    exportFormat: 'csv',
    reducedMotionOverride: false,
  },
};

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
  enterprise: EnterpriseState;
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
  enterprise: initialEnterpriseState,
};

export type DemoAction =
  | { type: 'set-draft'; patch: Partial<MessageDraft> }
  | { type: 'load-scenario'; scenarioId: string }
  | { type: 'run-analysis' }
  | { type: 'apply-recommendation' }
  | { type: 'advance-stage'; stage: ApprovalStage; note?: string }
  | { type: 'simulate-day' }
  | { type: 'tour'; step: number | null }
  | { type: 'reset' }
  // --- Enterprise simulation actions ---
  | { type: 'clock-set'; patch: Partial<ClockState> }
  | { type: 'clock-tick'; minutes: number }
  | { type: 'save-search'; name: string; query: string; categories: string[] }
  | { type: 'delete-saved-search'; id: string }
  | { type: 'record-search'; query: string }
  | { type: 'alert-state'; id: string; state: AlertWorkflowState }
  | { type: 'toggle-watchlist'; id: string }
  | { type: 'create-campaign'; campaign: Campaign; note?: string }
  | { type: 'set-campaign-archived'; id: string; archived: boolean }
  | { type: 'create-report'; report: ReportRecord }
  | { type: 'report-override'; id: string; patch: Partial<ReportRecord> }
  | { type: 'dashboard-widgets'; widgets: string[] }
  | { type: 'assistant-turn'; user: AssistantMessage; reply: AssistantMessage }
  | { type: 'assistant-clear' }
  | { type: 'presentation-mode'; on: boolean }
  | { type: 'update-settings'; patch: Partial<EnterpriseSettings> };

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

    case 'clock-set': {
      const clock = { ...state.enterprise.clock, ...action.patch };
      const speedChanged =
        action.patch.speed !== undefined && action.patch.speed !== state.enterprise.clock.speed;
      return {
        ...state,
        enterprise: { ...state.enterprise, clock },
        audit: speedChanged
          ? [
              ...state.audit,
              auditEvent(
                'Simulation clock',
                'Simulation speed changed',
                `Clock set to "${clock.speed}"${clock.running ? ' (running)' : ' (paused)'}.`,
              ),
            ]
          : state.audit,
      };
    }

    case 'clock-tick': {
      if (!state.enterprise.clock.running) return state;
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          clock: {
            ...state.enterprise.clock,
            simMinutes: state.enterprise.clock.simMinutes + action.minutes,
          },
        },
      };
    }

    case 'save-search': {
      const saved: SavedSearch = {
        id: `ss-${Date.now()}-${state.enterprise.savedSearches.length}`,
        name: action.name,
        query: action.query,
        categories: action.categories,
        createdAt: new Date().toISOString(),
      };
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          savedSearches: [saved, ...state.enterprise.savedSearches].slice(0, 25),
        },
        audit: [
          ...state.audit,
          auditEvent('Communications Analyst', 'Search saved', `Saved search "${action.name}".`),
        ],
      };
    }

    case 'delete-saved-search':
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          savedSearches: state.enterprise.savedSearches.filter((s) => s.id !== action.id),
        },
      };

    case 'record-search': {
      const q = action.query.trim();
      if (!q) return state;
      const history = [q, ...state.enterprise.searchHistory.filter((h) => h !== q)].slice(0, 12);
      return { ...state, enterprise: { ...state.enterprise, searchHistory: history } };
    }

    case 'alert-state':
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          alertStates: { ...state.enterprise.alertStates, [action.id]: action.state },
        },
        audit: [
          ...state.audit,
          auditEvent(
            'Communications Analyst',
            `Alert ${action.state}`,
            `Alert ${action.id} moved to "${action.state}".`,
          ),
        ],
      };

    case 'toggle-watchlist': {
      const on = state.enterprise.watchlist.includes(action.id);
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          watchlist: on
            ? state.enterprise.watchlist.filter((w) => w !== action.id)
            : [...state.enterprise.watchlist, action.id],
        },
      };
    }

    case 'create-campaign':
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          userCampaigns: [action.campaign, ...state.enterprise.userCampaigns],
        },
        audit: [
          ...state.audit,
          auditEvent(
            'Communications Analyst',
            action.note ?? 'Campaign created',
            `Campaign "${action.campaign.name}" added to the workspace.`,
          ),
        ],
      };

    case 'set-campaign-archived': {
      const isUser = state.enterprise.userCampaigns.some((c) => c.id === action.id);
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          userCampaigns: isUser
            ? state.enterprise.userCampaigns.map((c) =>
                c.id === action.id ? { ...c, status: action.archived ? 'archived' : 'active' } : c,
              )
            : state.enterprise.userCampaigns,
          archivedCampaignIds: isUser
            ? state.enterprise.archivedCampaignIds
            : action.archived
              ? [...new Set([...state.enterprise.archivedCampaignIds, action.id])]
              : state.enterprise.archivedCampaignIds.filter((id) => id !== action.id),
        },
        audit: [
          ...state.audit,
          auditEvent(
            'Communications Analyst',
            action.archived ? 'Campaign archived' : 'Campaign restored',
            `Campaign ${action.id} ${action.archived ? 'archived' : 'restored'}.`,
          ),
        ],
      };
    }

    case 'create-report':
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          userReports: [action.report, ...state.enterprise.userReports],
        },
        audit: [
          ...state.audit,
          auditEvent(
            'Communications Analyst',
            'Report generated',
            `Report "${action.report.title}" created from current workspace data.`,
          ),
        ],
      };

    case 'report-override':
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          userReports: state.enterprise.userReports.map((r) =>
            r.id === action.id ? { ...r, ...action.patch } : r,
          ),
          reportOverrides: {
            ...state.enterprise.reportOverrides,
            [action.id]: { ...state.enterprise.reportOverrides[action.id], ...action.patch },
          },
        },
      };

    case 'dashboard-widgets':
      return {
        ...state,
        enterprise: { ...state.enterprise, dashboardWidgets: action.widgets },
        audit: [
          ...state.audit,
          auditEvent('Communications Analyst', 'Dashboard customised', 'Executive dashboard layout updated.'),
        ],
      };

    case 'assistant-turn': {
      const q = action.user.text[0] ?? '';
      const label = q.length > 80 ? `${q.slice(0, 80)}…` : q;
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          assistant: [...state.enterprise.assistant, action.user, action.reply],
        },
        audit: [
          ...state.audit,
          auditEvent(
            'Communications Analyst',
            'Assistant consulted',
            `Asked the intelligence assistant: "${label}".`,
          ),
        ],
      };
    }

    case 'assistant-clear':
      return {
        ...state,
        enterprise: { ...state.enterprise, assistant: [] },
        audit: [
          ...state.audit,
          auditEvent('Communications Analyst', 'Assistant cleared', 'Assistant conversation cleared.'),
        ],
      };

    case 'presentation-mode':
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          presentationMode: action.on,
          clock: action.on
            ? { running: true, speed: 'presentation', simMinutes: state.enterprise.clock.simMinutes }
            : { ...state.enterprise.clock, speed: 'realistic' },
        },
        audit: [
          ...state.audit,
          auditEvent(
            'Communications Analyst',
            action.on ? 'Presentation mode started' : 'Presentation mode ended',
            action.on
              ? 'Stable seeded scenario active with accelerated simulation updates.'
              : 'Returned to normal exploration.',
          ),
        ],
      };

    case 'update-settings':
      return {
        ...state,
        enterprise: {
          ...state.enterprise,
          settings: { ...state.enterprise.settings, ...action.patch },
        },
        audit: [
          ...state.audit,
          auditEvent(
            'Communications Analyst',
            'Settings changed',
            `Updated: ${Object.keys(action.patch).join(', ')}.`,
          ),
        ],
      };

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
      enterprise: {
        ...initialEnterpriseState,
        ...(parsed.enterprise ?? {}),
        clock: {
          ...initialEnterpriseState.clock,
          ...(parsed.enterprise?.clock ?? {}),
          running: false, // never resume a running clock on load
        },
        settings: {
          ...initialEnterpriseState.settings,
          ...(parsed.enterprise?.settings ?? {}),
        },
        assistant: parsed.enterprise?.assistant ?? [],
        presentationMode: false,
      },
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

  // Single app-wide simulation ticker: one interval, no per-widget timers.
  const { running, speed } = state.enterprise.clock;
  useEffect(() => {
    if (!running || speed === 'paused') return;
    const id = window.setInterval(() => {
      dispatch({ type: 'clock-tick', minutes: CLOCK_SPEED_MINUTES[speed] });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, speed]);

  const value = useMemo(() => ({ state, dispatch }), [state]);
  return <DemoContext.Provider value={value}>{children}</DemoContext.Provider>;
}

export function useDemo(): DemoContextValue {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error('useDemo must be used within DemoStateProvider');
  return ctx;
}
