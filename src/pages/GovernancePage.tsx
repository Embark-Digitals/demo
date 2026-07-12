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
import { SectionHeading } from '../components/ui/SectionHeading';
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
    <div className="space-y-6 pb-12">
      <SectionHeading
        level={1}
        kicker="Governance"
        title="Humans stay in charge"
        description="Approval workflow, audit trail and the safety controls that bound what the platform is allowed to do."
      />
      <DemoDisclaimer />

      <div className="grid gap-6 xl:grid-cols-3">
        {/* Workflow */}
        <GlassPanel level="panel" className="flex flex-col">
          <SectionHeading
            title="Approval workflow"
            description="The demo item moves through five governed stages."
          />
          <div className="mt-4 flex-1">
            <ProgressStepper
              steps={governanceService.stageOrder.map((s) => governanceService.stageLabel(s))}
              current={approved ? governanceService.stageOrder.length : stageIndex}
              label="Approval stages"
            />
          </div>

          <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-text-muted">
              Available actions
            </p>
            {nextOptions.length === 0 ? (
              <p className="flex items-start gap-3 text-sm font-medium text-text-secondary bg-surface-card p-4 rounded-xl border border-white/5 shadow-inner">
                {approved ? (
                  <>
                    <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
                    <span>Approved for simulated publication. No real channel receives this message.</span>
                  </>
                ) : (
                  <>
                    <Clock size={18} className="mt-0.5 shrink-0 text-brand-blue" aria-hidden="true" />
                    <span>Run an analysis in the Message Lab to start the workflow.</span>
                  </>
                )}
              </p>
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
                    className="py-3 px-5 text-sm"
                  >
                    Move to {governanceService.stageLabel(s)}
                  </Button>
                ))}
              </div>
            )}
            {approved && (
              <p className="mt-4 flex items-start gap-3 rounded-xl border border-brand-green/20 bg-brand-green/5 p-4 text-sm font-medium text-text-secondary shadow-inner">
                <Megaphone size={18} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
                <span>Simulated publication only: the demo hands the approved text to the official social
                media team in the story — nothing is posted anywhere by this application.</span>
              </p>
            )}
          </div>
        </GlassPanel>

        {/* Review lanes */}
        <GlassPanel level="panel">
          <SectionHeading
            title="Review lanes"
            description="Three human checkpoints stand between analysis and approval."
          />
          <ul className="mt-4 space-y-4">
            {reviewLanes.map((lane) => (
              <li key={lane.role} className="surface-card p-5 rounded-2xl shadow-sm border border-white/5 transition-soft hover:bg-white/5">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-white tracking-wide">{lane.role}</p>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold shadow-inner ${
                      lane.done
                        ? 'border-brand-green/30 bg-brand-green/15 text-brand-green'
                        : 'border-white/10 bg-white/5 text-text-secondary'
                    }`}
                  >
                    {lane.done ? (
                      <CheckCircle2 size={14} aria-hidden="true" />
                    ) : (
                      <Clock size={14} aria-hidden="true" />
                    )}
                    {lane.done ? 'Complete' : 'Pending'}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium text-brand-teal">{lane.task}</p>
                <p className="mt-2 text-sm leading-relaxed text-text-muted">{lane.note}</p>
              </li>
            ))}
          </ul>
        </GlassPanel>

        {/* Audit trail */}
        <GlassPanel level="panel" className="flex flex-col">
          <SectionHeading
            title="Audit trail"
            description="Timestamped record of every action in this demo session."
          />
          <div className="mt-4 flex-1 bg-surface-shell/50 rounded-2xl border border-white/5 p-4 shadow-inner relative overflow-hidden">
            <ol className="absolute inset-4 space-y-4 overflow-y-auto pr-2 custom-scrollbar" aria-label="Audit events, newest first">
              {[...state.audit].reverse().map((e) => (
                <li key={e.id} className="surface-card p-4 rounded-xl shadow-sm border border-white/5">
                  <p className="text-xs font-medium text-brand-amber">
                    {new Date(e.timestamp).toLocaleString('en-ZA')} · <span className="text-text-muted">{e.actor}</span>
                  </p>
                  <p className="mt-1 text-sm font-bold text-white tracking-wide">{e.action}</p>
                  <p className="mt-1 text-xs leading-relaxed text-text-secondary">{e.detail}</p>
                </li>
              ))}
            </ol>
          </div>
        </GlassPanel>
      </div>

      {/* Safety controls */}
      <GlassPanel level="panel">
        <SectionHeading
          kicker="Safety by design"
          title="Safety controls"
          description="The boundaries this platform commits to, in the demo and in any production version."
          actions={<ShieldCheck size={20} className="text-brand-teal" aria-hidden="true" />}
        />
        <div className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {SAFETY_CONTROLS.map(({ Icon, title, detail }) => (
            <div key={title} className="surface-card p-6 rounded-2xl shadow-sm border border-white/5 transition-soft hover:bg-white/5">
              <p className="flex items-center gap-3 text-base font-bold text-white tracking-tight">
                <Icon size={20} className="text-brand-teal" aria-hidden="true" />
                {title}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-text-secondary">{detail}</p>
            </div>
          ))}
        </div>
      </GlassPanel>
    </div>
  );
}
