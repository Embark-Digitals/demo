import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, Sparkles } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { SectionHeading } from '../components/ui/SectionHeading';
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
  'w-full rounded-xl border border-white/10 bg-surface-card px-4 py-3 text-sm text-text-primary focus:border-brand-amber/50 focus:ring-1 focus:ring-brand-amber/50 outline-none transition-soft shadow-inner [&>option]:bg-slate-800';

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
        [key]: current.includes(value)
          ? current.filter((v) => v !== value)
          : [...current, value],
      },
    });
  };

  return (
    <div className="space-y-6 pb-12">
      <SectionHeading
        level={1}
        kicker="Message Lab"
        title="Test the message before the public does"
        description="Draft a communication, choose its audiences and stress-test it against the synthetic stakeholder panel."
      />
      <DemoDisclaimer />

      <div className="grid gap-6 xl:grid-cols-3">
        <GlassPanel level="panel" className="xl:col-span-2">
          {/* Scenario presets */}
          <div className="mb-6">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-text-muted">
              Scenario presets
            </p>
            <div className="flex flex-wrap gap-3" role="group" aria-label="Scenario presets">
              {recommendationService.getScenarios().map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => dispatch({ type: 'load-scenario', scenarioId: s.id })}
                  aria-pressed={state.draft.scenarioId === s.id}
                  className={`transition-soft rounded-full border px-5 py-2 text-xs font-medium shadow-sm ${
                    state.draft.scenarioId === s.id
                      ? 'border-brand-amber/40 bg-brand-amber/15 text-brand-amber shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
                      : 'border-white/10 bg-surface-card text-text-secondary hover:bg-white/10 hover:text-text-primary'
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
            <p className="mt-3 text-sm text-text-secondary leading-relaxed">{scenario.summary}</p>
          </div>

          {/* Message */}
          <div className="mt-8">
            <label htmlFor="message-text" className="mb-2 block text-sm font-semibold tracking-wide">
              Message draft
            </label>
            <textarea
              id="message-text"
              value={state.draft.text}
              onChange={(e) => dispatch({ type: 'set-draft', patch: { text: e.target.value } })}
              rows={7}
              className="w-full resize-y rounded-2xl border border-white/10 bg-surface-card p-5 text-sm leading-relaxed text-text-primary placeholder:text-text-muted focus:border-brand-amber/50 focus:ring-1 focus:ring-brand-amber/50 outline-none transition-soft shadow-inner"
              placeholder="Write the public communication you want to test…"
            />
            <p className="mt-2 text-right text-xs font-medium tabular-nums text-text-muted" aria-live="polite">
              {state.draft.text.length} characters
            </p>
          </div>

          {/* Configuration grid */}
          <div className="mt-6 grid gap-5 sm:grid-cols-2 bg-surface-shell/50 p-6 rounded-2xl border border-white/5">
            <div>
              <label htmlFor="objective" className="mb-2 block text-sm font-semibold tracking-wide">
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
              <label htmlFor="risk-tolerance" className="mb-2 block text-sm font-semibold tracking-wide">
                Risk tolerance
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
              <label htmlFor="region" className="mb-2 block text-sm font-semibold tracking-wide">
                Province or region
              </label>
              <select
                id="region"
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
              <label htmlFor="language" className="mb-2 block text-sm font-semibold tracking-wide">
                Primary language
              </label>
              <select
                id="language"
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

          {/* Multi-selects */}
          <fieldset className="mt-8">
            <legend className="mb-3 text-sm font-semibold tracking-wide">Target Audiences</legend>
            <div className="flex flex-wrap gap-2.5">
              {AUDIENCES.map((a) => (
                <label
                  key={a}
                  className={`transition-soft cursor-pointer rounded-xl border px-4 py-2 text-xs font-medium shadow-sm ${
                    state.draft.audiences.includes(a)
                      ? 'border-brand-teal/40 bg-brand-teal/15 text-brand-teal shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
                      : 'border-white/10 bg-surface-card text-text-secondary hover:bg-white/10 hover:text-text-primary'
                  }`}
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

          <fieldset className="mt-6 mb-2">
            <legend className="mb-3 text-sm font-semibold tracking-wide">Distribution Channels</legend>
            <div className="flex flex-wrap gap-2.5">
              {CHANNELS.map((c) => (
                <label
                  key={c}
                  className={`transition-soft cursor-pointer rounded-xl border px-4 py-2 text-xs font-medium shadow-sm ${
                    state.draft.channels.includes(c)
                      ? 'border-brand-purple/40 bg-brand-purple/15 text-brand-purple shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]'
                      : 'border-white/10 bg-surface-card text-text-secondary hover:bg-white/10 hover:text-text-primary'
                  }`}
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

          <div className="mt-8 pt-6 border-t border-white/5 flex flex-wrap items-center gap-4 relative z-10">
            <Button
              variant="primary"
              onClick={runAnalysis}
              disabled={running || state.draft.text.trim().length === 0}
              icon={<FlaskConical size={16} aria-hidden="true" />}
              className="py-3 px-6 text-base"
            >
              {running ? 'Analysing…' : 'Run Analysis'}
            </Button>
            {state.appliedRewrite && !running && (
              <p className="flex items-center gap-1.5 text-sm font-medium text-brand-teal">
                <Sparkles size={16} aria-hidden="true" />
                Recommended rewrite applied — run the analysis again.
              </p>
            )}
          </div>
        </GlassPanel>

        {/* Right rail: staged progress / how scoring works */}
        <div className="space-y-6">
          <GlassPanel level="panel" aria-live="polite">
            <SectionHeading
              title={running ? 'Analysing message' : 'Analysis pipeline'}
              description={
                running
                  ? 'Deterministic demo rules are being applied.'
                  : 'What happens when you run an analysis.'
              }
            />
            <div className="mt-4">
              <ProgressStepper
                steps={ANALYSIS_STAGES}
                current={runningStage ?? (state.analysis ? ANALYSIS_STAGES.length : -1)}
                label="Analysis stages"
              />
            </div>
          </GlassPanel>

          <EvidenceDrawer
            signals={state.analysis?.signals}
            contextNote={scenario.contextNote}
          />
        </div>
      </div>
    </div>
  );
}
