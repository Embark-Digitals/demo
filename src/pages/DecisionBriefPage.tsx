import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Lightbulb,
  RefreshCcw,
  Scale,
  Wand2,
} from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { Button } from '../components/ui/Button';
import { ScoreRing } from '../components/ui/ScoreRing';
import { EvidenceDrawer } from '../components/ui/EvidenceDrawer';
import { EmptyState } from '../components/ui/states';
import { useDemo } from '../app/store';
import { getScenario } from '../data/scenarios';
import type { Recommendation } from '../types/domain';

const STATUS_META = {
  'approve-and-proceed': {
    label: 'Approve & proceed',
    cls: 'border-brand-green/40 bg-brand-green/10 text-brand-green',
    Icon: CheckCircle2,
    note: 'Message is ready for human review.',
  },
  'refine-and-improve': {
    label: 'Refine & improve',
    cls: 'border-brand-orange-primary/40 bg-brand-orange-primary/10 text-brand-orange-primary',
    Icon: Wand2,
    note: 'Targeted adjustments recommended before review.',
  },
  'rethink-and-reframe': {
    label: 'Rethink & reframe',
    cls: 'border-brand-red/40 bg-brand-red/10 text-brand-red',
    Icon: AlertTriangle,
    note: 'Structural changes recommended.',
  },
} as const;

function RecommendationList({ items, icon }: { items: Recommendation[]; icon: React.ReactNode }) {
  return (
    <ul className="space-y-3">
      {items.map((r) => (
        <li
          key={r.id}
          className="flex gap-3 rounded-xl border border-white/5 bg-white/5 p-4 transition-soft hover:bg-white/10"
        >
          <span aria-hidden="true" className="mt-0.5 shrink-0">
            {icon}
          </span>
          <div>
            <p className="text-[13px] font-semibold text-text-primary">{r.title}</p>
            <p className="mt-1 text-xs leading-relaxed text-text-secondary">{r.detail}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

export function DecisionBriefPage() {
  const { state, dispatch } = useDemo();
  const navigate = useNavigate();
  const analysis = state.analysis;
  const scenario = getScenario(state.draft.scenarioId);

  if (!analysis) {
    return (
      <div className="space-y-4 max-w-4xl">
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">Decision Brief</h1>
          <p className="text-sm text-text-secondary mt-1">No analysis yet.</p>
        </div>
        <EmptyState
          title="The brief appears after your first analysis"
          detail="Draft or load a message in the Message Lab and select Run Analysis. The decision brief will summarise scores, risks and recommendations here."
          action={
            <Link
              to="/message-lab"
              className="transition-soft inline-flex items-center gap-2 rounded-full border border-brand-orange-primary/40 bg-brand-orange-primary px-5 py-2.5 text-sm font-bold text-white hover:bg-brand-orange-bright"
            >
              Open Message Lab
              <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          }
        />
      </div>
    );
  }

  const status = STATUS_META[analysis.recommendationStatus];
  const risk = analysis.dimensions.find((d) => d.id === 'risk')!;
  const positives = analysis.dimensions.filter((d) => d.id !== 'risk');
  const improvement =
    state.previousScore !== null ? analysis.contextAdjustedScore - state.previousScore : null;
  const rewriteAlreadyApplied = state.draft.text.trim() === analysis.recommendedRewrite.trim();

  const applyRecommendation = () => {
    dispatch({ type: 'apply-recommendation' });
    navigate('/message-lab');
  };

  const retest = () => dispatch({ type: 'run-analysis' });

  return (
    <div className="flex flex-col xl:flex-row gap-6">
      {/* Primary Analytical Canvas (Left) */}
      <div className="flex-1 flex flex-col gap-6 min-w-0">
        <DemoDisclaimer />

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Decision Brief</h1>
            <p className="text-sm text-text-secondary mt-1 max-w-xl">
              Predicted reception, risk profile, and concrete recommendations for the current draft.
            </p>
          </div>
        </div>

        {/* Executive Summary & Audiences */}
        <GlassPanel level="panel">
          <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider mb-4">
            Executive Summary
          </h2>
          <p className="text-[15px] font-medium leading-relaxed text-white">{analysis.summary}</p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="rounded-xl border border-brand-green/20 bg-brand-green/5 p-5 relative overflow-hidden">
              <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-brand-green flex items-center gap-2">
                <CheckCircle2 size={14} /> Likely to respond positively
              </p>
              <ul className="space-y-2.5 text-[13px] font-medium text-text-primary">
                {analysis.positiveAudiences.map((a) => (
                  <li
                    key={a}
                    className="flex items-center gap-2 before:content-[''] before:w-1 before:h-1 before:bg-brand-green/50 before:rounded-full"
                  >
                    {a}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-xl border border-brand-orange-primary/20 bg-brand-orange-primary/5 p-5 relative overflow-hidden">
              <p className="mb-4 text-[11px] font-bold uppercase tracking-widest text-brand-orange-primary flex items-center gap-2">
                <AlertTriangle size={14} /> Requiring revision to win over
              </p>
              <ul className="space-y-2.5 text-[13px] font-medium text-text-primary">
                {analysis.revisionAudiences.map((a) => (
                  <li
                    key={a}
                    className="flex items-center gap-2 before:content-[''] before:w-1 before:h-1 before:bg-brand-orange-primary/50 before:rounded-full"
                  >
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-8 pt-6 border-t border-white/5">
            <div>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-text-muted">
                Recommended channels
              </p>
              <p className="text-[13px] font-medium text-text-primary">
                {analysis.recommendedChannels.join(' · ')}
              </p>
            </div>
            <div>
              <p className="mb-1 text-[11px] font-semibold uppercase tracking-widest text-text-muted">
                Recommended timing
              </p>
              <p className="text-[13px] font-medium text-text-primary">
                {analysis.recommendedTiming}
              </p>
            </div>
          </div>
        </GlassPanel>

        {/* Dimensions */}
        <GlassPanel level="panel">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-text-secondary uppercase tracking-wider">
              Score Dimensions
            </h2>
          </div>
          <ul className="grid gap-x-12 gap-y-8 md:grid-cols-2">
            {[...positives, risk].map((d) => {
              const isRisk = d.id === 'risk';
              const good = isRisk ? d.score <= 35 : d.score >= 75;
              const mid = isRisk ? d.score <= 60 : d.score >= 45;
              const barColor = good ? '#16A34A' : mid ? '#EA580C' : '#DC2626';
              return (
                <li key={d.id} className="relative">
                  <div className="mb-3 flex items-baseline justify-between gap-3">
                    <span className="text-[13px] font-semibold tracking-wide text-white">
                      {d.label}
                      {isRisk && (
                        <span className="ml-2 text-[11px] font-normal text-text-muted">
                          (lower is better)
                        </span>
                      )}
                    </span>
                    <span className="text-base font-bold tracking-tight text-white tabular-nums">
                      {d.score}
                    </span>
                  </div>
                  <div
                    role="meter"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={d.score}
                    className="h-1.5 overflow-hidden rounded-full bg-ink-950/50 shadow-inner"
                  >
                    <div
                      className="h-full rounded-full transition-soft"
                      style={{
                        width: `${d.score}%`,
                        backgroundColor: barColor,
                        boxShadow: `0 0 10px ${barColor}`,
                      }}
                    />
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-text-secondary">{d.note}</p>
                </li>
              );
            })}
          </ul>
        </GlassPanel>

        {/* Quick wins / trade-offs / risks */}
        <div className="grid gap-6 xl:grid-cols-3">
          <GlassPanel level="panel" className="!p-5">
            <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-4">
              Quick wins
            </h3>
            <RecommendationList
              items={analysis.quickWins}
              icon={<Lightbulb size={16} className="text-brand-teal" />}
            />
          </GlassPanel>
          <GlassPanel level="panel" className="!p-5">
            <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-4">
              Trade-offs
            </h3>
            <RecommendationList
              items={analysis.tradeOffs}
              icon={<Scale size={16} className="text-brand-orange-primary" />}
            />
          </GlassPanel>
          <GlassPanel level="panel" className="!p-5">
            <h3 className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider mb-4">
              Risks
            </h3>
            <RecommendationList
              items={analysis.risks}
              icon={<AlertTriangle size={16} className="text-brand-red" />}
            />
          </GlassPanel>
        </div>
      </div>

      {/* Contextual Right Rail */}
      <aside className="w-full xl:w-[380px] shrink-0 flex flex-col gap-6">
        {/* Verdict & Scores */}
        <GlassPanel
          level="panel"
          className="relative overflow-hidden flex flex-col items-center p-8 text-center border-brand-orange-primary/20"
        >
          <div
            className="absolute top-0 right-0 h-48 w-48 rounded-full bg-brand-orange-primary/5 blur-[50px] pointer-events-none"
            aria-hidden="true"
          />

          <p className="text-[11px] font-bold uppercase tracking-widest text-text-muted mb-6">
            Overall Verdict
          </p>

          <div className="flex gap-6 justify-center w-full mb-8 relative z-10">
            <div className="flex flex-col items-center">
              <ScoreRing score={analysis.predictedScore} label="Raw" size={72} />
              <span className="text-[10px] uppercase font-semibold text-text-muted mt-2 tracking-wider">
                Raw Score
              </span>
            </div>
            <div className="flex flex-col items-center">
              <ScoreRing
                score={analysis.contextAdjustedScore}
                label="Adjusted"
                size={72}
                tone="blue"
              />
              <span className="text-[10px] uppercase font-semibold text-brand-teal mt-2 tracking-wider">
                Context Adj
              </span>
            </div>
          </div>

          <div className="w-full p-4 rounded-xl bg-ink-950/40 border border-white/5 mb-6 text-left relative z-10">
            <p className="text-[13px] font-medium text-text-secondary flex justify-between mb-2">
              <span>Confidence</span>
              <span className="text-white font-semibold capitalize">{analysis.confidence}</span>
            </p>
            {improvement !== null && (
              <p
                className={`text-[13px] font-medium flex justify-between ${improvement > 0 ? 'text-brand-green' : improvement < 0 ? 'text-brand-red' : 'text-text-secondary'}`}
              >
                <span>Vs. Previous</span>
                <span className="font-semibold flex items-center gap-1">
                  {improvement > 0 ? '+' : ''}
                  {improvement}
                  <ArrowUpRight size={14} />
                </span>
              </p>
            )}
          </div>

          <p
            className={`inline-flex items-center gap-2 rounded-xl border px-5 py-2.5 text-sm font-bold tracking-wide shadow-inner w-full justify-center relative z-10 ${status.cls}`}
          >
            <status.Icon size={16} aria-hidden="true" />
            {status.label}
          </p>
          <p className="text-[11px] font-semibold text-text-muted uppercase tracking-wider mt-4 relative z-10">
            {status.note}
          </p>
        </GlassPanel>

        {/* Recommended Rewrite Action */}
        <GlassPanel
          level="panel"
          className="bg-gradient-to-b from-brand-orange-primary/10 to-transparent border-brand-orange-primary/20 relative overflow-hidden group"
        >
          <div
            className="absolute top-0 right-0 h-32 w-32 translate-x-8 -translate-y-8 rounded-full bg-brand-orange-primary/20 blur-[40px] pointer-events-none transition-colors group-hover:bg-brand-orange-primary/30"
            aria-hidden="true"
          />

          <h3 className="text-[11px] font-bold text-brand-orange-primary uppercase tracking-widest mb-4 relative z-10">
            Recommended Action
          </h3>
          <p className="text-[13px] leading-relaxed text-text-primary mb-6 relative z-10 italic">
            "{analysis.recommendedRewrite}"
          </p>

          <div className="flex flex-col gap-3 relative z-10">
            <Button
              variant="primary"
              onClick={applyRecommendation}
              disabled={rewriteAlreadyApplied}
              icon={<Wand2 size={15} aria-hidden="true" />}
              className="w-full py-3 text-sm"
            >
              {rewriteAlreadyApplied ? 'Applied to draft' : 'Apply Recommendation'}
            </Button>
            <Button
              variant="ghost"
              onClick={retest}
              icon={<RefreshCcw size={15} aria-hidden="true" />}
              className="w-full py-2 text-[13px]"
            >
              Retest manually
            </Button>
          </div>
        </GlassPanel>

        <EvidenceDrawer signals={analysis.signals} contextNote={scenario.contextNote} />
      </aside>
    </div>
  );
}
