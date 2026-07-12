import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, Sparkles, CheckCircle2 } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { Button } from '../components/ui/Button';
import { ProgressStepper } from '../components/ui/ProgressStepper';
import { EvidenceDrawer } from '../components/ui/EvidenceDrawer';
import { useDemo } from '../app/store';
import { recommendationService } from '../services/mock';
import { getScenario } from '../data/scenarios';
import type { Objective, RiskTolerance } from '../types/domain';

const ANALYSIS_STAGES = [
  'Reading message',
  'Matching stakeholder segments',
  'Applying listening context',
  'Stress-testing reactions',
  'Detecting risks',
  'Preparing recommendations',
];

const OBJECTIVES: { value: Objective; label: string }[] = [
  { value: 'inform', label: 'Inform the public' },
  { value: 'invite-applications', label: 'Invite applications' },
  { value: 'reassure', label: 'Reassure and reduce concern' },
  { value: 'correct-misinformation', label: 'Correct misinformation' },
];

const CHANNELS = [
  'Community radio',
  'WhatsApp broadcast',
  'Facebook',
  'Regional press',
  'SMS notice',
  'Posters & print',
];

const AUDIENCES = [
  'Graduates',
  'Parents & guardians',
  'Employers',
  'Educators',
  'Residents',
  'Community organisers',
  'Local businesses',
  'Commuters',
  'Small business owners',
];

const REGIONS = [
  'National',
  'Provincial',
  'Eastern Cape',
  'Free State',
  'Gauteng',
  'KwaZulu-Natal',
  'Limpopo',
  'Mpumalanga',
  'North West',
  'Northern Cape',
  'Western Cape',
];

const LANGUAGES = ['English', 'isiZulu', 'isiXhosa', 'Afrikaans', 'Sesotho', 'Sepedi', 'Setswana'];

const RISK_TOLERANCES: { value: RiskTolerance; label: string }[] = [
  { value: 'cautious', label: 'Cautious' },
  { value: 'balanced', label: 'Balanced' },
  { value: 'assertive', label: 'Assertive' },
];

const selectClass =
  'w-full rounded-xl border border-white/10 bg-ink-900/50 px-3 py-2.5 text-sm text-text-primary focus:border-brand-orange-primary/50 focus:ring-1 focus:ring-brand-orange-primary/50 outline-none transition-soft shadow-inner [&>option]:bg-ink-900';

export function MessageLabPage() {
  const { state, dispatch } = useDemo();
  const navigate = useNavigate();
  const [runningStage, setRunningStage] = useState<number | null>(null);
  const timers = useRef<number[]>([]);
  const scenario = getScenario(state.draft.scenarioId);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const running = runningStage !== null;

  const runAnalysis = () => {
    if (running) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const stepMs = reducedMotion ? 0 : 420;

    ANALYSIS_STAGES.forEach((_, i) => {
      timers.current.push(window.setTimeout(() => setRunningStage(i), i * stepMs));
    });
    timers.current.push(
      window.setTimeout(
        () => {
          dispatch({ type: 'run-analysis' });
          setRunningStage(null);
          navigate('/decision-brief');
        },
        ANALYSIS_STAGES.length * stepMs + (reducedMotion ? 0 : 260),
      ),
    );
  };

  const toggleMulti = (key: 'channels' | 'audiences', value: string) => {
    const current = state.draft[key];
    dispatch({
      type: 'set-draft',
      patch: {
        [key]: current.includes(value) ? current.filter((v) => v !== value) : [...current, value],
      },
    });
  };

  return (
    <div className="flex flex-col xl:flex-row gap-6">
      {/* Primary Drafting Canvas (Left) */}
      <div className="flex-1 flex flex-col gap-6 min-w-0">
        <DemoDisclaimer />

        <GlassPanel level="panel" className="flex-1 flex flex-col">
          <div className="mb-6 flex items-start justify-between">
            <div>
              <h1 className="text-lg font-bold text-white tracking-tight">Message Lab</h1>
              <p className="text-sm text-text-secondary mt-1 max-w-xl">
                Draft a communication, choose audiences, and stress-test it against the synthetic
                stakeholder panel.
              </p>
            </div>

            {/* Scenario presets inline */}
            <div
              className="flex flex-wrap gap-2 justify-end max-w-[300px]"
              role="group"
              aria-label="Scenario presets"
            >
              {recommendationService.getScenarios().map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => dispatch({ type: 'load-scenario', scenarioId: s.id })}
                  aria-pressed={state.draft.scenarioId === s.id}
                  className={`transition-soft rounded-lg border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider shadow-sm ${
                    state.draft.scenarioId === s.id
                      ? 'border-brand-orange-primary/40 bg-brand-orange-ambient text-brand-orange-primary'
                      : 'border-white/10 bg-surface-card text-text-secondary hover:bg-white/10 hover:text-text-primary'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mb-6 p-4 rounded-xl bg-brand-teal/5 border border-brand-teal/20 flex gap-3 items-start">
            <div className="w-6 h-6 rounded-full bg-brand-teal/20 flex items-center justify-center shrink-0">
              <CheckCircle2 size={14} className="text-brand-teal" />
            </div>
            <p className="text-sm text-text-primary leading-relaxed">{scenario.summary}</p>
          </div>

          <div className="flex-1 flex flex-col">
            <label htmlFor="message-text" className="sr-only">
              Message draft
            </label>
            <textarea
              id="message-text"
              value={state.draft.text}
              onChange={(e) => dispatch({ type: 'set-draft', patch: { text: e.target.value } })}
              className="flex-1 min-h-[300px] w-full resize-y rounded-2xl border border-white/10 bg-ink-900/40 p-6 text-[15px] leading-relaxed text-text-primary placeholder:text-text-muted focus:border-brand-orange-primary/50 focus:ring-1 focus:ring-brand-orange-primary/50 outline-none transition-soft shadow-inner font-sans"
              placeholder="Write the public communication you want to test…"
            />
            <div className="mt-3 flex items-center justify-between">
              <p
                className="text-[11px] font-semibold uppercase tracking-wider text-text-muted"
                aria-live="polite"
              >
                {state.draft.text.length} characters
              </p>
              {state.appliedRewrite && !running && (
                <p className="flex items-center gap-1.5 text-[11px] font-semibold text-brand-teal uppercase tracking-wider">
                  <Sparkles size={14} aria-hidden="true" />
                  Recommended rewrite applied
                </p>
              )}
            </div>
          </div>

          {/* Configuration Parameters */}
          <div className="mt-6 pt-6 border-t border-white/5 grid gap-5 sm:grid-cols-4">
            <div>
              <label
                htmlFor="objective"
                className="mb-1.5 block text-xs font-semibold text-text-secondary uppercase tracking-wider"
              >
                Objective
              </label>
              <select
                id="objective"
                className={selectClass}
                value={state.draft.objective}
                onChange={(e) =>
                  dispatch({ type: 'set-draft', patch: { objective: e.target.value as Objective } })
                }
              >
                {OBJECTIVES.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="risk-tolerance"
                className="mb-1.5 block text-xs font-semibold text-text-secondary uppercase tracking-wider"
              >
                Tone / Risk
              </label>
              <select
                id="risk-tolerance"
                className={selectClass}
                value={state.draft.riskTolerance}
                onChange={(e) =>
                  dispatch({
                    type: 'set-draft',
                    patch: { riskTolerance: e.target.value as RiskTolerance },
                  })
                }
              >
                {RISK_TOLERANCES.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="region"
                className="mb-1.5 block text-xs font-semibold text-text-secondary uppercase tracking-wider"
              >
                Region
              </label>
              <select
                id="region"
                aria-label="Province or region"
                className={selectClass}
                value={state.draft.region}
                onChange={(e) => dispatch({ type: 'set-draft', patch: { region: e.target.value } })}
              >
                {REGIONS.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="language"
                className="mb-1.5 block text-xs font-semibold text-text-secondary uppercase tracking-wider"
              >
                Language
              </label>
              <select
                id="language"
                aria-label="Primary language"
                className={selectClass}
                value={state.draft.language}
                onChange={(e) =>
                  dispatch({ type: 'set-draft', patch: { language: e.target.value } })
                }
              >
                {LANGUAGES.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </div>
          </div>
        </GlassPanel>
      </div>

      {/* Contextual Right Rail */}
      <aside className="w-full xl:w-[380px] shrink-0 flex flex-col gap-6">
        {/* Audience & Channels */}
        <GlassPanel level="panel" className="flex flex-col gap-8">
          <fieldset>
            <legend className="mb-3 text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
              Target Audiences
            </legend>
            <div className="flex flex-wrap gap-2">
              {AUDIENCES.map((a) => (
                <label
                  key={a}
                  className={`transition-soft cursor-pointer rounded-lg border px-3 py-1.5 text-[11px] font-semibold shadow-sm ${state.draft.audiences.includes(a) ? 'border-brand-teal/40 bg-brand-teal/15 text-brand-teal' : 'border-white/10 bg-surface-card text-text-secondary hover:bg-white/10 hover:text-text-primary'}`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={state.draft.audiences.includes(a)}
                    onChange={() => toggleMulti('audiences', a)}
                  />
                  {a}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="mb-3 text-[11px] font-semibold text-text-secondary uppercase tracking-wider">
              Distribution Channels
            </legend>
            <div className="flex flex-wrap gap-2">
              {CHANNELS.map((c) => (
                <label
                  key={c}
                  className={`transition-soft cursor-pointer rounded-lg border px-3 py-1.5 text-[11px] font-semibold shadow-sm ${state.draft.channels.includes(c) ? 'border-brand-purple/40 bg-brand-purple/15 text-brand-purple' : 'border-white/10 bg-surface-card text-text-secondary hover:bg-white/10 hover:text-text-primary'}`}
                >
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={state.draft.channels.includes(c)}
                    onChange={() => toggleMulti('channels', c)}
                  />
                  {c}
                </label>
              ))}
            </div>
          </fieldset>
        </GlassPanel>

        {/* Analysis Status & Action */}
        <GlassPanel
          level="panel"
          aria-live="polite"
          className="flex-1 min-h-[300px] flex flex-col relative overflow-hidden border-brand-orange-primary/20"
        >
          <div
            className="absolute top-0 right-0 w-48 h-48 bg-brand-orange-primary/5 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <div className="mb-6">
            <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-2">
              {running ? 'Analysing message...' : 'Analysis Pipeline'}
            </h3>
            <p className="text-sm text-text-muted">
              {running
                ? 'Deterministic demo rules are being applied.'
                : 'Ready to stress-test your communication.'}
            </p>
          </div>

          <div className="flex-1 mt-2">
            <ProgressStepper
              steps={ANALYSIS_STAGES}
              current={runningStage ?? (state.analysis ? ANALYSIS_STAGES.length : -1)}
              label="Analysis stages"
            />
          </div>

          <div className="mt-8 pt-6 border-t border-white/5 relative z-10">
            <Button
              variant="primary"
              onClick={runAnalysis}
              disabled={running || state.draft.text.trim().length === 0}
              icon={<FlaskConical size={16} aria-hidden="true" />}
              className="w-full py-3.5 text-sm"
            >
              {running ? 'Analysing…' : 'Run Analysis'}
            </Button>
          </div>
        </GlassPanel>

        <EvidenceDrawer signals={state.analysis?.signals} contextNote={scenario.contextNote} />
      </aside>
    </div>
  );
}
