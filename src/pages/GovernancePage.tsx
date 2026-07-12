import {
  Ban,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Database,
  Eye,
  Lock,
  Megaphone,
  ShieldCheck,
  Siren,
  UserCheck,
} from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { Button } from '../components/ui/Button';
import { ProgressStepper } from '../components/ui/ProgressStepper';
import { useDemo } from '../app/store';
import { governanceService } from '../services/mock';

const SAFETY_CONTROLS = [
  {
    Icon: Eye,
    title: 'Human oversight',
    detail:
      'Every message requires explicit human review and approval. The platform recommends; people decide.',
  },
  {
    Icon: Ban,
    title: 'No autonomous publishing',
    detail:
      'The demo has no publish capability at all. In production, publication would remain a human action on official channels only.',
  },
  {
    Icon: Database,
    title: 'Data provenance',
    detail:
      'All listening data in this demo is hand-authored mock data. Production sources would be documented, licensed and auditable.',
  },
  {
    Icon: Lock,
    title: 'Privacy & consent',
    detail:
      'No real personal data is collected, stored or processed. Production processing would follow POPIA principles: minimisation, purpose limitation and consent.',
  },
  {
    Icon: Siren,
    title: 'Risk escalation rule',
    detail:
      'Any message scoring in the rethink band, or any detected misinformation risk, escalates to the communications manager before it can advance.',
  },
  {
    Icon: UserCheck,
    title: 'Synthetic personas stay internal',
    detail:
      'Personas exist only to stress-test drafts inside the studio. They never post, comment or interact publicly.',
  },
];

export function GovernancePage() {
  const { state, dispatch } = useDemo();
  const stageIndex = governanceService.stageOrder.indexOf(state.stage);
  const nextOptions = governanceService.nextStages(state.stage, state.analysis);
  const approved = state.stage === 'approved-simulated';

  const reviewLanes = [
    {
      role: 'Communications Analyst',
      task: 'Analyst recommendation',
      done: stageIndex >= 1,
      note: state.analysis
        ? `Recommends: ${state.analysis.recommendationStatus.replace(/-/g, ' ')} (context-adjusted ${state.analysis.contextAdjustedScore}/100).`
        : 'Awaiting first analysis from the Message Lab.',
    },
    {
      role: 'Communications Manager',
      task: 'Editorial & tone review',
      done: stageIndex >= 3,
      note:
        stageIndex >= 3
          ? 'Reviewed against messaging guide and audience objections.'
          : 'Begins when the item is Ready for Review.',
    },
    {
      role: 'Policy & Legal',
      task: 'Compliance review',
      done: approved,
      note: approved
        ? 'Cleared: no personal data, no unverifiable claims, correct programme detail.'
        : 'Final check before simulated approval.',
    },
  ];

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />

      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-lg font-bold text-white tracking-tight">Governance & Controls</h1>
          <p className="text-sm text-text-secondary mt-1">
            Approval workflow, audit trail and the safety controls that bound what the platform is
            allowed to do.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Workflow */}
        <GlassPanel level="panel" className="!p-5 flex flex-col">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            Approval workflow
          </h2>

          <div className="mt-2 flex-1">
            <ProgressStepper
              steps={governanceService.stageOrder.map((s) => governanceService.stageLabel(s))}
              current={approved ? governanceService.stageOrder.length : stageIndex}
              label="Approval stages"
            />
          </div>

          <div className="mt-6 pt-5 border-t border-white/5 space-y-4">
            <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
              Available Actions
            </p>
            {nextOptions.length === 0 ? (
              <div className="flex items-start gap-3 text-[13px] font-medium text-text-secondary bg-ink-900/50 p-4 rounded-xl border border-white/5 shadow-inner">
                {approved ? (
                  <>
                    <CheckCircle2
                      size={16}
                      className="mt-0.5 shrink-0 text-brand-green"
                      aria-hidden="true"
                    />
                    <span>
                      Approved for simulated publication. No real channel receives this message.
                    </span>
                  </>
                ) : (
                  <>
                    <Clock
                      size={16}
                      className="mt-0.5 shrink-0 text-brand-blue"
                      aria-hidden="true"
                    />
                    <span>Run an analysis in the Message Lab to start the workflow.</span>
                  </>
                )}
              </div>
            ) : (
              <div className="flex flex-wrap gap-3">
                {nextOptions.map((s) => (
                  <Button
                    key={s}
                    variant={s === 'approved-simulated' ? 'primary' : 'secondary'}
                    onClick={() => dispatch({ type: 'advance-stage', stage: s })}
                    icon={
                      s === 'approved-simulated' ? (
                        <ClipboardCheck size={16} aria-hidden="true" />
                      ) : undefined
                    }
                    className="py-2.5 px-4 text-[13px]"
                  >
                    Move to {governanceService.stageLabel(s)}
                  </Button>
                ))}
              </div>
            )}
            {approved && (
              <div className="mt-4 flex items-start gap-3 rounded-xl border border-brand-green/20 bg-brand-green/5 p-4 text-[13px] font-medium text-text-secondary shadow-inner">
                <Megaphone
                  size={16}
                  className="mt-0.5 shrink-0 text-brand-green"
                  aria-hidden="true"
                />
                <span>
                  Simulated publication only: the demo hands the approved text to the official
                  social media team in the story — nothing is posted anywhere by this application.
                </span>
              </div>
            )}
          </div>
        </GlassPanel>

        {/* Review lanes */}
        <GlassPanel level="panel" className="!p-5">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            Review Lanes
          </h2>
          <ul className="space-y-3">
            {reviewLanes.map((lane) => (
              <li
                key={lane.role}
                className="bg-ink-900/50 p-4 rounded-xl shadow-sm border border-white/5 transition-soft hover:bg-ink-900"
              >
                <div className="flex items-center justify-between gap-3">
                  <p className="text-[13px] font-bold text-white tracking-tight">{lane.role}</p>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-bold uppercase tracking-widest shadow-inner ${
                      lane.done
                        ? 'border-brand-green/30 bg-brand-green/15 text-brand-green'
                        : 'border-white/10 bg-white/5 text-text-secondary'
                    }`}
                  >
                    {lane.done ? (
                      <CheckCircle2 size={12} aria-hidden="true" />
                    ) : (
                      <Clock size={12} aria-hidden="true" />
                    )}
                    {lane.done ? 'Complete' : 'Pending'}
                  </span>
                </div>
                <p className="mt-1 text-[12px] font-semibold text-brand-teal">{lane.task}</p>
                <p className="mt-2 text-[12px] leading-relaxed text-text-muted">{lane.note}</p>
              </li>
            ))}
          </ul>
        </GlassPanel>

        {/* Audit trail */}
        <GlassPanel level="panel" className="!p-5 flex flex-col h-[480px]">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-4">
            Audit trail
          </h2>
          <div className="flex-1 bg-ink-950/80 rounded-xl border border-white/5 p-3 shadow-inner relative overflow-hidden font-mono text-[11px]">
            <ol
              className="absolute inset-3 space-y-3 overflow-y-auto pr-2 custom-scrollbar"
              aria-label="Audit events, newest first"
            >
              {[...state.audit].reverse().map((e) => (
                <li key={e.id} className="bg-ink-900 p-3 rounded-lg border border-white/5">
                  <p className="font-semibold text-brand-orange-primary flex items-center justify-between">
                    <span>
                      {new Date(e.timestamp).toLocaleString('en-ZA', {
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })}
                    </span>
                    <span className="text-text-muted opacity-60">{e.actor}</span>
                  </p>
                  <p className="mt-1.5 font-bold text-white tracking-wide uppercase">{e.action}</p>
                  <p className="mt-1 text-text-secondary">{e.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </GlassPanel>
      </div>

      {/* Safety controls */}
      <GlassPanel level="panel" className="!p-6 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-orange-primary/5 rounded-full blur-[60px] pointer-events-none" />
        <div className="flex items-center gap-3 mb-6 relative z-10">
          <ShieldCheck size={20} className="text-brand-orange-primary" aria-hidden="true" />
          <h2 className="text-base font-bold text-white tracking-tight">
            Safety Controls & Boundaries
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 relative z-10">
          {SAFETY_CONTROLS.map(({ Icon, title, detail }) => (
            <div
              key={title}
              className="bg-ink-900/50 p-5 rounded-xl shadow-sm border border-white/5 transition-soft hover:bg-ink-900"
            >
              <p className="flex items-center gap-2 text-[13px] font-bold text-white tracking-tight">
                <Icon size={16} className="text-brand-teal" aria-hidden="true" />
                {title}
              </p>
              <p className="mt-2 text-[12px] leading-relaxed text-text-secondary">{detail}</p>
            </div>
          ))}
        </div>
      </GlassPanel>
    </div>
  );
}
