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
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';

const LOOP_STEPS = [
  {
    Icon: Antenna,
    step: '01',
    title: 'Listen',
    detail:
      'Continuous intelligence from public conversations: sentiment, topics, share of voice and early-warning alerts. In this demo, all listening data is hand-authored and illustrative.',
    color: 'text-brand-orange-primary',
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
    color: 'text-brand-orange-primary',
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
    color: 'text-brand-teal',
  },
  {
    Icon: RefreshCcw,
    step: '07',
    title: 'Learn',
    detail:
      'The variance between predicted and observed feeds back into segment weights and context adjustments, so every cycle starts smarter than the last.',
    color: 'text-brand-orange-primary',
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
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />

      <div className="flex items-start justify-between">
        <div className="max-w-2xl">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-2">
            How it works
          </h2>
          <h1 className="text-2xl font-bold text-white tracking-tight mb-2">
            One loop: Listen → Test → Decide → Learn
          </h1>
          <p className="text-[14px] leading-relaxed text-text-secondary">
            Insight 360 connects listening intelligence, recommendation and governance workflow, and
            synthetic audience testing into a single decision studio.
          </p>
        </div>
      </div>

      {/* The loop */}
      <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
        {LOOP_STEPS.map(({ Icon, step, title, detail, color }) => (
          <GlassPanel
            key={step}
            level="panel"
            as="article"
            className="!p-6 flex flex-col group hover:-translate-y-1 transition-transform duration-300 border-white/5 hover:border-brand-orange-primary/20"
          >
            <div className="flex items-center justify-between mb-4">
              <span
                className={`flex h-10 w-10 items-center justify-center rounded-xl bg-ink-900 border border-white/5 shadow-inner ${color}`}
              >
                <Icon size={18} aria-hidden="true" />
              </span>
              <span className="text-2xl font-black text-white/5 tracking-tighter transition-colors group-hover:text-white/10">
                {step}
              </span>
            </div>
            <h2 className="text-[14px] font-bold text-white tracking-tight">{title}</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-text-secondary">{detail}</p>
          </GlassPanel>
        ))}

        <GlassPanel
          level="panel"
          className="!p-6 flex flex-col justify-center border-brand-orange-primary/30 bg-gradient-to-br from-brand-orange-primary/10 to-transparent relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300"
        >
          <div className="absolute -top-24 -right-24 w-64 h-64 bg-brand-orange-primary/20 rounded-full blur-[80px] pointer-events-none group-hover:bg-brand-orange-primary/30 transition-colors"></div>
          <div className="relative z-10">
            <h2 className="text-[16px] font-bold text-white tracking-tight">See it in motion</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-brand-orange-primary/90 font-medium">
              The guided demo walks the full loop in about five minutes, from the Intelligence Pulse
              to the learning comparison.
            </p>
            <Link
              to="/overview"
              className="transition-soft mt-6 inline-flex w-fit items-center gap-2 rounded-full border border-brand-orange-primary/40 bg-brand-orange-primary px-5 py-2.5 text-[13px] font-bold text-white hover:bg-brand-orange-primary/90 shadow-[0_0_15px_rgba(234,88,12,0.3)] hover:shadow-[0_0_25px_rgba(234,88,12,0.5)]"
            >
              Go to Overview
            </Link>
          </div>
        </GlassPanel>
      </div>

      {/* What powers the demo */}
      <div className="grid gap-6 xl:grid-cols-2 mt-2">
        <GlassPanel level="panel" className="!p-6">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-2">
            What powers this demo
          </h2>
          <h3 className="text-base font-bold text-white mb-4">
            Deliberately transparent machinery
          </h3>

          <ul className="list-disc space-y-3 pl-5 text-[13px] text-text-secondary">
            <li className="leading-relaxed">
              <strong className="text-white font-semibold">Mock listening service</strong> —
              authored datasets standing in for a real listening provider, behind the same interface
              a live service would use.
            </li>
            <li className="leading-relaxed">
              <strong className="text-white font-semibold">Deterministic heuristic engine</strong> —
              transparent writing rules (date, eligibility, channel, documents, tone, length) score
              every draft the same way every time.
            </li>
            <li className="leading-relaxed">
              <strong className="text-white font-semibold">Synthetic persona panel</strong> — eight
              authored viewpoints that translate rule hits into human-sounding objections.
            </li>
            <li className="leading-relaxed">
              <strong className="text-white font-semibold">Governance state machine</strong> — five
              approval stages with an append-only audit trail.
            </li>
          </ul>
          <div className="mt-6 text-[12px] font-medium text-brand-teal bg-brand-teal/5 p-4 rounded-xl border border-brand-teal/10 shadow-inner">
            In production, each mock service would be replaced behind its interface: real listening
            providers, calibrated models, retrieval-grounded persona reactions and server-side audit
            storage.
          </div>
        </GlassPanel>

        <GlassPanel level="panel" className="!p-6">
          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-2">
            What this platform will not do
          </h2>
          <h3 className="text-base font-bold text-white mb-4">
            Boundaries that hold in the demo and beyond
          </h3>

          <ul className="space-y-4">
            {BOUNDARIES.map((b) => (
              <li
                key={b}
                className="flex items-start gap-3 text-[13px] text-text-secondary bg-ink-900/50 p-4 rounded-xl border border-white/5 shadow-inner transition-soft hover:bg-ink-900"
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-red shadow-[0_0_8px_rgba(239,68,68,0.6)]"
                />
                <span className="font-medium leading-relaxed">{b}</span>
              </li>
            ))}
          </ul>
        </GlassPanel>
      </div>
    </div>
  );
}
