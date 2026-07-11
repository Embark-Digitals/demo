import {
  Antenna,
  BrainCircuit,
  GitCompareArrows,
  Lightbulb,
  RefreshCcw,
  UserCheck,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { GlassPanel } from '../components/ui/GlassPanel';
import { SectionHeading } from '../components/ui/SectionHeading';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';

const LOOP_STEPS = [
  {
    Icon: Antenna,
    step: '01',
    title: 'Listen',
    detail:
      'Continuous intelligence from public conversations: sentiment, topics, share of voice and early-warning alerts. In this demo, all listening data is hand-authored and illustrative.',
    color: 'text-brand-blue',
  },
  {
    Icon: BrainCircuit,
    step: '02',
    title: 'Understand context',
    detail:
      'Signals are organised into stakeholder intelligence: what each audience group cares about, where concern is rising, and which questions go unanswered.',
    color: 'text-brand-teal',
  },
  {
    Icon: Users,
    step: '03',
    title: 'Stress-test with synthetic personas',
    detail:
      'Draft messages meet a panel of synthetic research personas — internal test readers, never public actors — who surface objections before real audiences do.',
    color: 'text-brand-purple',
  },
  {
    Icon: Lightbulb,
    step: '04',
    title: 'Recommend',
    detail:
      'The recommendation engine turns detected gaps into concrete guidance: what to add, which channels to use, when to send and what the trade-offs are.',
    color: 'text-brand-amber',
  },
  {
    Icon: UserCheck,
    step: '05',
    title: 'Humans approve',
    detail:
      'Analyst, communications manager and policy review — with a full audit trail. Nothing publishes autonomously; the platform has no publish capability in this demo.',
    color: 'text-brand-green',
  },
  {
    Icon: GitCompareArrows,
    step: '06',
    title: 'Monitor & compare',
    detail:
      'After a message goes out through official human-run channels, monitoring compares the illustrative observed response against the prediction.',
    color: 'text-brand-blue',
  },
  {
    Icon: RefreshCcw,
    step: '07',
    title: 'Learn',
    detail:
      'The variance between predicted and observed feeds back into segment weights and context adjustments, so every cycle starts smarter than the last.',
    color: 'text-brand-teal',
  },
];

const BOUNDARIES = [
  'No real social-media scraping or surveillance — listening data here is authored mock data.',
  'No real posting, and no synthetic persona ever appears in public.',
  'No fake engagement, simulated grassroots support or impersonation of real people.',
  'No political microtargeting or autonomous persuasion.',
  'Scores are heuristic and illustrative — nothing is a verified prediction until calibrated against real-world validation.',
  'Human review is mandatory at every decision point.',
];

export function AboutPage() {
  return (
    <div className="space-y-4">
      <SectionHeading
        level={1}
        kicker="How it works"
        title="One loop: Listen → Test → Decide → Learn"
        description="Insight 360 connects listening intelligence (Insight 360), recommendation and governance workflow (SMAIT) and synthetic audience testing (Radical Personas) into a single decision studio."
      />
      <DemoDisclaimer />

      {/* The loop */}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {LOOP_STEPS.map(({ Icon, step, title, detail, color }) => (
          <GlassPanel key={step} as="article">
            <div className="flex items-center justify-between">
              <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-white/6 ${color}`}>
                <Icon size={19} aria-hidden="true" />
              </span>
              <span className="text-2xl font-semibold text-white/15">{step}</span>
            </div>
            <h2 className="mt-3 text-base font-semibold">{title}</h2>
            <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{detail}</p>
          </GlassPanel>
        ))}

        <GlassPanel className="flex flex-col justify-center border-brand-blue/25 bg-brand-blue/8">
          <h2 className="text-base font-semibold">See it in motion</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">
            The guided demo walks the full loop in about five minutes, from the Intelligence Pulse
            to the learning comparison.
          </p>
          <Link
            to="/overview"
            className="transition-soft mt-4 inline-flex w-fit items-center gap-2 rounded-full border border-brand-blue/40 bg-brand-blue px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-blue/85"
          >
            Go to Overview
          </Link>
        </GlassPanel>
      </div>

      {/* What powers the demo */}
      <div className="grid gap-4 xl:grid-cols-2">
        <GlassPanel>
          <SectionHeading
            title="What powers this demo"
            description="Deliberately transparent machinery."
          />
          <ul className="list-disc space-y-2 pl-5 text-sm text-text-secondary">
            <li>
              <strong className="text-text-primary">Mock listening service</strong> — authored
              datasets standing in for a real listening provider, behind the same interface a live
              service would use.
            </li>
            <li>
              <strong className="text-text-primary">Deterministic heuristic engine</strong> —
              transparent writing rules (date, eligibility, channel, documents, tone, length) score
              every draft the same way every time.
            </li>
            <li>
              <strong className="text-text-primary">Synthetic persona panel</strong> — eight
              authored viewpoints that translate rule hits into human-sounding objections.
            </li>
            <li>
              <strong className="text-text-primary">Governance state machine</strong> — five
              approval stages with an append-only audit trail.
            </li>
          </ul>
          <p className="mt-3 text-xs text-text-muted">
            In production, each mock service would be replaced behind its interface: real listening
            providers, calibrated models, retrieval-grounded persona reactions and server-side audit
            storage.
          </p>
        </GlassPanel>

        <GlassPanel>
          <SectionHeading
            title="What this platform will not do"
            description="Boundaries that hold in the demo and beyond."
          />
          <ul className="space-y-2.5">
            {BOUNDARIES.map((b) => (
              <li key={b} className="flex items-start gap-2.5 text-sm text-text-secondary">
                <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-red" />
                {b}
              </li>
            ))}
          </ul>
        </GlassPanel>
      </div>
    </div>
  );
}
