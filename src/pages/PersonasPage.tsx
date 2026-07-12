import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageCircleWarning, Sparkles, User, Fingerprint } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { StatusBadge, RiskBadge } from '../components/ui/badges';
import { EmptyState } from '../components/ui/states';
import { useDemo } from '../app/store';
import { personaService } from '../services/mock';
import { getScenario } from '../data/scenarios';
import type { Persona, PersonaReaction } from '../types/domain';

const AVATAR_COLORS: Record<number, { bg: string; glow: string; text: string }> = {
  1: { bg: 'bg-brand-blue/10', glow: 'rgba(56,189,248,0.3)', text: 'text-brand-blue' },
  2: { bg: 'bg-brand-teal/10', glow: 'rgba(45,212,191,0.3)', text: 'text-brand-teal' },
  3: {
    bg: 'bg-brand-orange-primary/10',
    glow: 'rgba(234,88,12,0.3)',
    text: 'text-brand-orange-primary',
  },
  4: { bg: 'bg-brand-purple/10', glow: 'rgba(167,139,250,0.3)', text: 'text-brand-purple' },
};

const selectClass =
  'w-full rounded-xl border border-white/10 bg-ink-900/50 px-3 py-2 text-[13px] text-text-primary focus:border-brand-orange-primary/50 outline-none transition-soft shadow-inner [&>option]:bg-ink-900';

function PersonaCard({ persona, reaction }: { persona: Persona; reaction?: PersonaReaction }) {
  const colorMeta = AVATAR_COLORS[persona.hue] || AVATAR_COLORS[1];

  return (
    <GlassPanel level="card" className="flex flex-col gap-4 !p-5 group">
      <span className="sr-only">Synthetic research persona &mdash; not a real individual</span>
      {/* Ambient background glow */}
      <div
        className="absolute -top-10 -right-10 w-48 h-48 rounded-full blur-[60px] opacity-20 pointer-events-none transition-opacity group-hover:opacity-40"
        style={{ backgroundColor: colorMeta.glow }}
        aria-hidden="true"
      />

      <div className="flex items-start gap-4 relative z-10">
        <div className="relative shrink-0 mt-1">
          <div
            className={`flex h-12 w-12 items-center justify-center rounded-full border border-white/5 ${colorMeta.bg} ${colorMeta.text}`}
            style={{ boxShadow: `0 0 20px ${colorMeta.glow}` }}
          >
            <User size={20} />
          </div>
          {reaction && (
            <div className="absolute -bottom-2 -right-2">
              <StatusBadge status={reaction.status} />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-base font-bold text-white tracking-tight">{persona.name}</p>
            <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-text-muted">
              <Fingerprint size={10} className="text-brand-teal" />
              <span>Node {persona.id.split('-')[0]}</span>
            </div>
          </div>

          <p className="text-[13px] font-semibold text-brand-teal mt-0.5">{persona.segment}</p>

          <p className="text-xs font-medium text-text-muted mt-2 flex items-center gap-2">
            <span>{persona.province}</span>
            <span className="w-1 h-1 rounded-full bg-white/20"></span>
            <span>{persona.language}</span>
          </p>
          <p className="text-[13px] leading-relaxed text-text-secondary mt-3">{persona.bio}</p>
        </div>
      </div>

      {/* Reaction Chat Bubble */}
      <div className="mt-2 pl-16 relative z-10">
        {reaction ? (
          <div className="relative">
            {/* Tail of the chat bubble */}
            <div className="absolute -left-2 top-4 w-3 h-3 bg-ink-900 border-l border-t border-white/5 transform -rotate-45"></div>
            <div className="rounded-xl rounded-tl-sm border border-white/5 bg-ink-900 p-4 shadow-md relative z-10">
              <p className="text-[14px] font-medium text-white italic leading-relaxed">
                “{reaction.reaction}”
              </p>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-brand-orange-primary mb-1">
                    Key Concern
                  </p>
                  <p className="text-[13px] text-text-secondary">{reaction.objection}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-brand-teal mb-1">
                    Suggested Fix
                  </p>
                  <p className="text-[13px] text-text-secondary">{reaction.improvement}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-3 mt-3 border-t border-white/5">
                <span className="text-[11px] font-medium text-text-muted">
                  Confidence: {reaction.confidence}
                </span>
                <RiskBadge level={reaction.riskLevel} />
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-white/5 bg-white/5 p-3 text-center">
            <p className="text-[13px] font-medium text-text-muted italic">
              Listening node standing by.
            </p>
          </div>
        )}
      </div>
    </GlassPanel>
  );
}

export function PersonasPage() {
  const { state } = useDemo();
  const personas = personaService.getPersonas();
  const reactions = useMemo(
    () => new Map((state.analysis?.personaReactions ?? []).map((r) => [r.personaId, r])),
    [state.analysis],
  );

  const [segment, setSegment] = useState('All segments');
  const [province, setProvince] = useState('All provinces');
  const [language, setLanguage] = useState('All languages');
  const [status, setStatus] = useState('All reactions');
  const [risk, setRisk] = useState('All risk levels');

  const segments = ['All segments', ...new Set(personas.map((p) => p.segment))];
  const provinces = ['All provinces', ...new Set(personas.map((p) => p.province))];
  const languages = ['All languages', ...new Set(personas.map((p) => p.language))];

  const filtered = personas.filter((p) => {
    const r = reactions.get(p.id);
    if (segment !== 'All segments' && p.segment !== segment) return false;
    if (province !== 'All provinces' && p.province !== province) return false;
    if (language !== 'All languages' && p.language !== language) return false;
    if (status !== 'All reactions' && r?.status !== status.toLowerCase()) return false;
    if (risk !== 'All risk levels' && r?.riskLevel !== risk.split(' ')[0].toLowerCase())
      return false;
    return true;
  });

  const concernedCount = [...reactions.values()].filter((r) => r.status === 'concerned').length;

  return (
    <div className="flex flex-col xl:flex-row gap-6">
      {/* Primary Canvas (Left) */}
      <div className="flex-1 flex flex-col gap-6 min-w-0">
        <DemoDisclaimer />

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-lg font-bold text-white tracking-tight">Synthetic Focus Group</h1>
            <p className="text-sm text-text-secondary mt-1 max-w-xl">
              Eight synthetic research personas stress-test the draft from different lived contexts.
            </p>
            <p className="text-xs text-brand-teal font-medium mt-2">
              Testing context: {getScenario(state.draft.scenarioId).name}
              {state.analysis ? '' : ' — run an analysis in the Message Lab to populate reactions'}
            </p>
          </div>
        </div>

        {/* Filters */}
        <GlassPanel level="panel" className="!p-4">
          <div className="grid gap-4 sm:grid-cols-5" role="group" aria-label="Persona filters">
            <label className="flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-text-muted">
              Segment
              <select
                className={selectClass}
                value={segment}
                onChange={(e) => setSegment(e.target.value)}
              >
                {segments.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-text-muted">
              Province
              <select
                className={selectClass}
                value={province}
                onChange={(e) => setProvince(e.target.value)}
              >
                {provinces.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-text-muted">
              Language
              <select
                className={selectClass}
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
              >
                {languages.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-text-muted">
              Reaction
              <select
                className={selectClass}
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                {['All reactions', 'Positive', 'Neutral', 'Concerned'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5 text-[10px] font-semibold uppercase tracking-widest text-text-muted">
              Risk
              <select
                className={selectClass}
                value={risk}
                onChange={(e) => setRisk(e.target.value)}
              >
                {['All risk levels', 'Low risk', 'Medium risk', 'High risk'].map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
          </div>
        </GlassPanel>

        {filtered.length === 0 ? (
          <EmptyState
            title="No personas match these filters"
            detail={
              state.analysis
                ? 'Try widening the filters — for example, clear the reaction or risk filter.'
                : 'Reaction and risk filters only match after you run a message analysis in the Message Lab.'
            }
            action={
              !state.analysis ? (
                <Link
                  to="/message-lab"
                  className="transition-soft inline-flex items-center gap-2 rounded-full border border-brand-orange-primary/30 bg-brand-orange-primary/15 px-6 py-3 text-sm font-bold text-brand-orange-primary hover:bg-brand-orange-primary/25"
                >
                  Open Message Lab
                  <ArrowUpRight size={16} aria-hidden="true" />
                </Link>
              ) : undefined
            }
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-2">
            {filtered.map((p) => (
              <PersonaCard key={p.id} persona={p} reaction={reactions.get(p.id)} />
            ))}
          </div>
        )}
      </div>

      {/* Contextual Right Rail */}
      <aside className="w-full xl:w-[340px] shrink-0 flex flex-col gap-6">
        <GlassPanel
          level="panel"
          className="sticky top-6 flex flex-col relative overflow-hidden border-brand-orange-primary/20"
        >
          <div
            className="absolute top-0 right-0 w-48 h-48 bg-brand-orange-primary/5 rounded-full blur-3xl pointer-events-none"
            aria-hidden="true"
          />

          <h2 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-6 relative z-10">
            Session Interpretation
          </h2>

          {state.analysis ? (
            <div className="relative z-10">
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full mb-4 ${concernedCount > 0 ? 'bg-brand-orange-primary/20 text-brand-orange-primary shadow-[0_0_15px_rgba(234,88,12,0.3)]' : 'bg-brand-green/20 text-brand-green shadow-[0_0_15px_rgba(73,185,93,0.3)]'}`}
              >
                {concernedCount > 0 ? (
                  <MessageCircleWarning size={24} aria-hidden="true" />
                ) : (
                  <Sparkles size={24} aria-hidden="true" />
                )}
              </div>
              <p className="text-[14px] font-medium text-white leading-relaxed">
                {concernedCount > 0
                  ? `${concernedCount} of ${personas.length} personas react with concern to the current draft.`
                  : `All personas respond at neutral or better to the current draft.`}
              </p>
              <p className="text-[13px] text-text-secondary mt-3">
                {concernedCount > 0
                  ? 'Their objections point to missing details around process and safety.'
                  : 'The panel’s earlier objections have been addressed effectively.'}
              </p>
            </div>
          ) : (
            <div className="relative z-10 text-center py-8">
              <p className="text-[13px] text-text-muted italic">
                Run an analysis in the Message Lab to generate interpretations.
              </p>
            </div>
          )}
        </GlassPanel>
      </aside>
    </div>
  );
}
