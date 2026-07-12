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
import { SectionHeading } from '../components/ui/SectionHeading';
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
    cls: 'border-brand-green/40 bg-brand-green/12 text-brand-green',
    Icon: CheckCircle2,
    note: 'Message is ready for human review.',
  },
  'refine-and-improve': {
    label: 'Refine & improve',
    cls: 'border-brand-amber/40 bg-brand-amber/12 text-brand-amber',
    Icon: Wand2,
    note: 'Targeted adjustments recommended before review.',
  },
  'rethink-and-reframe': {
    label: 'Rethink & reframe',
    cls: 'border-brand-red/40 bg-brand-red/12 text-brand-red',
    Icon: AlertTriangle,
    note: 'Structural changes recommended.',
  },
} as const;

function RecommendationList({ items, icon }: { items: Recommendation[]; icon: React.ReactNode }) {
  return (
    <ul className="space-y-3">
      {items.map((r) => (
        <li key={r.id} className="flex gap-3 rounded-2xl border border-white/10 bg-white/4 p-4">
          <span aria-hidden="true" className="mt-0.5 shrink-0">
            {icon}
          </span>
          <div>
            <p className="text-sm font-medium">{r.title}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">{r.detail}</p>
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
      <div className="space-y-4">
        <SectionHeading
          level={1}
          kicker="Decision Brief"
          title="No analysis yet"
          description="Run an analysis in the Message Lab to generate a decision brief."
        />
        <EmptyState
          title="The brief appears after your first analysis"
          detail="Draft or load a message in the Message Lab and select Run Analysis. The decision brief will summarise scores, risks and recommendations here."
          action={
            <Link
              to="/message-lab"
              className="transition-soft inline-flex items-center gap-2 rounded-full border border-brand-blue/40 bg-brand-blue px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-blue/85"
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
    <div className="space-y-6 pb-12">
      <SectionHeading
        level={1}
        kicker="Decision Brief"
        title="What the stress test found"
        description="Predicted reception, risk profile and concrete recommendations for the current draft."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={retest}
              icon={<RefreshCcw size={15} aria-hidden="true" />}
              className="py-3 px-5 text-sm"
            >
              Retest Message
            </Button>
            <Button
              variant="primary"
              onClick={applyRecommendation}
              disabled={rewriteAlreadyApplied}
              icon={<Wand2 size={15} aria-hidden="true" />}
              className="py-3 px-6 text-sm"
            >
              {rewriteAlreadyApplied ? 'Recommendation applied' : 'Apply Recommendation'}
            </Button>
          </>
        }
      />
      <DemoDisclaimer />

      {/* Scores row */}
      <div className="grid gap-6 lg:grid-cols-3">
        <GlassPanel level="panel" className="flex flex-col items-center justify-center gap-6 sm:flex-row lg:col-span-2 relative overflow-hidden">
          <div className="absolute left-0 top-0 h-full w-full bg-gradient-to-r from-brand-blue/5 to-transparent pointer-events-none" aria-hidden="true" />
          <div className="flex flex-1 flex-wrap items-center justify-center gap-8 py-4 relative z-10">
            <ScoreRing score={analysis.predictedScore} label="Predicted reception" />
            <ScoreRing score={analysis.contextAdjustedScore} label="Context-adjusted" />
            <div className="max-w-[240px] space-y-3 text-sm">
              <p>
                <span className="text-text-muted font-medium">Confidence: </span>
                <span className="font-semibold text-white capitalize">{analysis.confidence}</span>
              </p>
              {improvement !== null && (
                <p
                  className={`flex items-center gap-2 text-sm font-semibold ${
                    improvement > 0
                      ? 'text-brand-green'
                      : improvement < 0
                        ? 'text-brand-red'
                        : 'text-text-secondary'
                  }`}
                  data-testid="score-improvement"
                >
                  <ArrowUpRight size={15} aria-hidden="true" />
                  {improvement > 0 ? '+' : ''}
                  {improvement} vs previous test
                </p>
              )}
              <p className="text-xs leading-relaxed text-text-muted">
                Scores are produced by transparent demo rules and adjusted for the scenario’s mock
                listening context. They are not verified predictions.
              </p>
            </div>
          </div>
        </GlassPanel>

        <GlassPanel level="panel" className="flex flex-col justify-center gap-4">
          <p className="text-xs font-bold uppercase tracking-widest text-text-muted">
            Recommendation status
          </p>
          <p
            className={`inline-flex w-fit items-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold shadow-inner ${status.cls}`}
          >
            <status.Icon size={18} aria-hidden="true" />
            {status.label}
          </p>
          <p className="text-sm leading-relaxed text-text-secondary">{status.note}</p>
        </GlassPanel>
      </div>

      {/* Dimensions */}
      <GlassPanel level="panel">
        <SectionHeading
          title="Score dimensions"
          description="How the draft performs on each communication dimension. For risk, lower is better."
        />
        <ul className="mt-6 grid gap-x-12 gap-y-6 md:grid-cols-2">
          {[...positives, risk].map((d) => {
            const isRisk = d.id === 'risk';
            const good = isRisk ? d.score <= 35 : d.score >= 75;
            const mid = isRisk ? d.score <= 60 : d.score >= 45;
            const barColor = good ? '#49B95D' : mid ? '#F59E0B' : '#E2535D';
            return (
              <li key={d.id} className="surface-card p-5 border border-white/5 shadow-sm rounded-2xl transition-soft hover:bg-white/5">
                <div className="mb-2 flex items-baseline justify-between gap-3">
                  <span className="text-sm font-semibold tracking-wide">
                    {d.label}
                    {isRisk && <span className="ml-2 text-xs font-normal text-text-muted">(lower is better)</span>}
                  </span>
                  <span className="text-lg font-bold tracking-tight text-white tabular-nums">{d.score}</span>
                </div>
                <div
                  role="meter"
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-valuenow={d.score}
                  aria-label={`${d.label}: ${d.score} out of 100${isRisk ? ', lower is better' : ''}`}
                  className="h-2 overflow-hidden rounded-full shadow-inner"
                  style={{ backgroundColor: `${barColor}2E` }}
                >
                  <div
                    className="h-full rounded-full transition-soft relative"
                    style={{ width: `${d.score}%`, backgroundColor: barColor, boxShadow: `0 0 10px ${barColor}` }}
                  />
                </div>
                <p className="mt-3 text-xs leading-relaxed text-text-muted">{d.note}</p>
              </li>
            );
          })}
        </ul>
      </GlassPanel>

      {/* Executive summary + audiences */}
      <div className="grid gap-6 xl:grid-cols-3">
        <GlassPanel level="panel" className="xl:col-span-2">
          <SectionHeading title="Executive summary" />
          <p className="text-base font-medium leading-relaxed text-white mt-4">{analysis.summary}</p>

          <div className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-brand-green/20 bg-brand-green/5 p-6 shadow-inner relative overflow-hidden">
              <div className="absolute left-0 top-0 w-1 h-full bg-brand-green/50"></div>
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-brand-green">
                Likely to respond positively
              </p>
              <ul className="space-y-2 text-sm font-medium text-text-primary">
                {analysis.positiveAudiences.map((a) => (
                  <li key={a} className="flex items-center gap-2"><CheckCircle2 size={14} className="text-brand-green/70"/> {a}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-2xl border border-brand-amber/20 bg-brand-amber/5 p-6 shadow-inner relative overflow-hidden">
              <div className="absolute left-0 top-0 w-1 h-full bg-brand-amber/50"></div>
              <p className="mb-3 text-xs font-bold uppercase tracking-widest text-brand-amber">
                Requiring revision to win over
              </p>
              <ul className="space-y-2 text-sm font-medium text-text-primary">
                {analysis.revisionAudiences.map((a) => (
                  <li key={a} className="flex items-center gap-2"><AlertTriangle size={14} className="text-brand-amber/70"/> {a}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-8 grid gap-6 sm:grid-cols-2 surface-card p-6 rounded-2xl border border-white/5">
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-text-muted">
                Recommended channels
              </p>
              <p className="text-sm font-medium text-text-primary">{analysis.recommendedChannels.join(' · ')}</p>
            </div>
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-text-muted">
                Recommended timing
              </p>
              <p className="text-sm font-medium text-text-primary">{analysis.recommendedTiming}</p>
            </div>
          </div>
        </GlassPanel>

        {/* Recommended rewrite */}
        <GlassPanel level="panel" className="flex flex-col relative overflow-hidden">
          <div className="absolute right-0 top-0 w-64 h-64 bg-brand-blue/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 pointer-events-none"></div>
          <SectionHeading
            title="Recommended rewrite"
            description="A stronger version generated from the detected gaps."
          />
          <blockquote className="mt-4 flex-1 rounded-2xl border border-brand-blue/30 bg-brand-blue/10 p-6 text-sm leading-relaxed text-white shadow-inner relative z-10">
            "{analysis.recommendedRewrite}"
          </blockquote>
          <div className="mt-6 flex flex-wrap gap-3 relative z-10">
            <Button
              variant="primary"
              onClick={applyRecommendation}
              disabled={rewriteAlreadyApplied}
              icon={<Wand2 size={15} aria-hidden="true" />}
              className="py-3 px-5 text-sm"
            >
              {rewriteAlreadyApplied ? 'Applied to draft' : 'Apply Recommendation'}
            </Button>
            <Button variant="secondary" onClick={retest} icon={<RefreshCcw size={15} aria-hidden="true" />} className="py-3 px-5 text-sm">
              Retest
            </Button>
          </div>
        </GlassPanel>
      </div>

      {/* Quick wins / trade-offs / risks */}
      <div className="grid gap-6 xl:grid-cols-3">
        <GlassPanel level="panel">
          <SectionHeading title="Quick wins" />
          <div className="mt-4">
            <RecommendationList
              items={analysis.quickWins}
              icon={<Lightbulb size={18} className="text-brand-teal" />}
            />
          </div>
        </GlassPanel>
        <GlassPanel level="panel">
          <SectionHeading title="Trade-offs" />
          <div className="mt-4">
            <RecommendationList
              items={analysis.tradeOffs}
              icon={<Scale size={18} className="text-brand-amber" />}
            />
          </div>
        </GlassPanel>
        <GlassPanel level="panel">
          <SectionHeading title="Risks" />
          <div className="mt-4">
            <RecommendationList
              items={analysis.risks}
              icon={<AlertTriangle size={18} className="text-brand-red" />}
            />
          </div>
        </GlassPanel>
      </div>

      <EvidenceDrawer signals={analysis.signals} contextNote={scenario.contextNote} />
    </div>
  );
}
