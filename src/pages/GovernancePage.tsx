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
    <div className="space-y-4">
      <SectionHeading
        level={1}
        kicker="Governance"
        title="Humans stay in charge"
        description="Approval workflow, audit trail and the safety controls that bound what the platform is allowed to do."
      />
      <DemoDisclaimer />

      <div className="grid gap-4 xl:grid-cols-3">
        {/* Workflow */}
        <GlassPanel>
          <SectionHeading
            title="Approval workflow"
            description="The demo item moves through five governed stages."
          />
          <ProgressStepper
            steps={governanceService.stageOrder.map((s) => governanceService.stageLabel(s))}
            current={approved ? governanceService.stageOrder.length : stageIndex}
            label="Approval stages"
          />

          <div className="mt-2 space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wide text-text-muted">
              Available actions
            </p>
            {nextOptions.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-text-secondary">
                {approved ? (
                  <>
                    <CheckCircle2 size={15} className="text-brand-green" aria-hidden="true" />
                    Approved for simulated publication. No real channel receives this message.
                  </>
                ) : (
                  <>
                    <Clock size={15} className="text-text-muted" aria-hidden="true" />
                    Run an analysis in the Message Lab to start the workflow.
                  </>
                )}
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {nextOptions.map((s) => (
                  <Button
                    key={s}
                    variant={s === 'approved-simulated' ? 'primary' : 'secondary'}
                    onClick={() => dispatch({ type: 'advance-stage', stage: s })}
                    icon={
                      s === 'approved-simulated' ? (
                        <ClipboardCheck size={14} aria-hidden="true" />
                      ) : undefined
                    }
                  >
                    Move to {governanceService.stageLabel(s)}
                  </Button>
                ))}
              </div>
            )}
            {approved && (
              <p className="mt-2 flex items-start gap-2 rounded-2xl border border-brand-green/25 bg-brand-green/8 p-3 text-xs text-text-secondary">
                <Megaphone size={14} className="mt-0.5 shrink-0 text-brand-green" aria-hidden="true" />
                Simulated publication only: the demo hands the approved text to the official social
                media team in the story — nothing is posted anywhere by this application.
              </p>
            )}
          </div>
        </GlassPanel>

        {/* Review lanes */}
        <GlassPanel>
          <SectionHeading
            title="Review lanes"
            description="Three human checkpoints stand between analysis and approval."
          />
          <ul className="space-y-3">
            {reviewLanes.map((lane) => (
              <li key={lane.role} className="rounded-2xl border border-white/10 bg-white/4 p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold">{lane.role}</p>
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${
                      lane.done
                        ? 'border-brand-green/30 bg-brand-green/15 text-brand-green'
                        : 'border-white/15 bg-white/8 text-text-secondary'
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
                <p className="mt-0.5 text-xs font-medium text-text-secondary">{lane.task}</p>
                <p className="mt-1 text-xs leading-relaxed text-text-muted">{lane.note}</p>
              </li>
            ))}
          </ul>
        </GlassPanel>

        {/* Audit trail */}
        <GlassPanel>
          <SectionHeading
            title="Audit trail"
            description="Timestamped record of every action in this demo session."
          />
          <ol className="max-h-[420px] space-y-3 overflow-y-auto pr-1" aria-label="Audit events, newest first">
            {[...state.audit].reverse().map((e) => (
              <li key={e.id} className="rounded-2xl border border-white/10 bg-white/4 p-3.5">
                <p className="text-xs text-text-muted">
                  {new Date(e.timestamp).toLocaleString('en-ZA')} · {e.actor}
                </p>
                <p className="mt-0.5 text-sm font-medium">{e.action}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-text-secondary">{e.detail}</p>
              </li>
            ))}
          </ol>
        </GlassPanel>
      </div>

      {/* Safety controls */}
      <GlassPanel>
        <SectionHeading
          kicker="Safety by design"
          title="Safety controls"
          description="The boundaries this platform commits to, in the demo and in any production version."
          actions={<ShieldCheck size={18} className="text-brand-teal" aria-hidden="true" />}
        />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {SAFETY_CONTROLS.map(({ Icon, title, detail }) => (
            <div key={title} className="rounded-2xl border border-white/10 bg-white/4 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <Icon size={16} className="text-brand-teal" aria-hidden="true" />
                {title}
              </p>
              <p className="mt-1.5 text-xs leading-relaxed text-text-secondary">{detail}</p>
            </div>
          ))}
        </div>
      </GlassPanel>
    </div>
  );
}
