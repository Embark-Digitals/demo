import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageCircleWarning, Sparkles, User, Fingerprint } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { SectionHeading } from '../components/ui/SectionHeading';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { StatusBadge, RiskBadge } from '../components/ui/badges';
import { EmptyState } from '../components/ui/states';
import { useDemo } from '../app/store';
import { personaService } from '../services/mock';
import type { Persona, PersonaReaction } from '../types/domain';

const AVATAR_COLORS: Record<number, { bg: string; glow: string; text: string }> = {
  1: { bg: 'bg-brand-blue/20', glow: 'rgba(56,189,248,0.4)', text: 'text-brand-blue' },
  2: { bg: 'bg-brand-teal/20', glow: 'rgba(45,212,191,0.4)', text: 'text-brand-teal' },
  3: { bg: 'bg-brand-amber/20', glow: 'rgba(245,158,11,0.4)', text: 'text-brand-amber' },
  4: { bg: 'bg-brand-purple/20', glow: 'rgba(167,139,250,0.4)', text: 'text-brand-purple' },
};

const selectClass =
  'rounded-xl border border-white/10 bg-surface-card px-4 py-2 text-sm text-text-primary focus:border-brand-amber/50 outline-none transition-soft shadow-inner [&>option]:bg-slate-800';

function PersonaCard({ persona, reaction }: { persona: Persona; reaction?: PersonaReaction }) {
  const colorMeta = AVATAR_COLORS[persona.hue] || AVATAR_COLORS[1];

  return (
    <div className="flex flex-col gap-4 p-6 rounded-3xl border border-white/5 bg-surface-panel/40 shadow-sm backdrop-blur-xl relative overflow-hidden group">
      {/* Ambient background glow */}
      <div 
        className="absolute -top-10 -right-10 w-48 h-48 rounded-full blur-[60px] opacity-30 pointer-events-none transition-opacity group-hover:opacity-60" 
        style={{ backgroundColor: colorMeta.glow }} 
        aria-hidden="true" 
      />

      <div className="flex items-start gap-4 relative z-10">
        <div className="relative shrink-0 mt-1">
          <div 
            className={`flex h-14 w-14 items-center justify-center rounded-full border border-white/10 ${colorMeta.bg} ${colorMeta.text}`}
            style={{ boxShadow: `0 0 20px ${colorMeta.glow}` }}
          >
            <User size={24} />
          </div>
          {reaction && (
            <div className="absolute -bottom-2 -right-2">
              <StatusBadge status={reaction.status} />
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-lg font-bold text-white tracking-tight">{persona.name}</p>
            <div className="flex items-center gap-1.5 text-xs font-medium text-text-muted">
              <Fingerprint size={12} className="text-brand-teal" />
              <span>Synthetic Node {persona.id.split('-')[0]}</span>
            </div>
          </div>
          
          <p className="text-sm font-semibold text-brand-teal mt-0.5">{persona.segment}</p>
          
          <p className="text-xs font-medium text-text-muted mt-2 flex items-center gap-2">
            <span>{persona.province}</span>
            <span className="w-1 h-1 rounded-full bg-white/20"></span>
            <span>{persona.language}</span>
          </p>
          <p className="text-sm leading-relaxed text-text-secondary mt-3">{persona.bio}</p>
        </div>
      </div>

      {/* Reaction Chat Bubble */}
      <div className="mt-2 pl-18 relative z-10">
        {reaction ? (
          <div className="relative">
            {/* Tail of the chat bubble */}
            <div className="absolute -left-3 top-4 w-4 h-4 bg-surface-card border-l border-t border-white/10 transform -rotate-45"></div>
            <div className="rounded-2xl rounded-tl-sm border border-white/10 bg-surface-card p-5 shadow-md relative z-10">
              <p className="text-base font-medium text-white italic leading-relaxed">
                “{reaction.reaction}”
              </p>
              
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                  <p className="text-xs font-bold uppercase tracking-widest text-brand-amber mb-1">Key Concern</p>
                  <p className="text-sm text-text-secondary">{reaction.objection}</p>
                </div>
                <div className="bg-white/5 rounded-xl p-3 border border-white/5">
                  <p className="text-xs font-bold uppercase tracking-widest text-brand-teal mb-1">Suggested Fix</p>
                  <p className="text-sm text-text-secondary">{reaction.improvement}</p>
                </div>
              </div>
              
              <div className="flex flex-wrap items-center justify-end gap-3 pt-4 mt-2 border-t border-white/5">
                <span className="text-xs font-medium text-text-muted">Analysis Confidence: {reaction.confidence}</span>
                <RiskBadge level={reaction.riskLevel} />
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-white/5 bg-white/5 p-4 text-center">
             <p className="text-sm font-medium text-text-muted italic">
              Listening node standing by. Run an analysis to capture simulated reaction.
            </p>
          </div>
        )}
      </div>
    </div>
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
    if (risk !== 'All risk levels' && r?.riskLevel !== risk.split(' ')[0].toLowerCase()) return false;
    return true;
  });

  const concernedCount = [...reactions.values()].filter((r) => r.status === 'concerned').length;

  return (
    <div className="space-y-6 pb-12">
      <SectionHeading
        level={1}
        kicker="Synthetic Focus Group"
        title="Live stakeholder listening room"
        description="Eight synthetic research personas stress-test the draft from different lived contexts. None of them are real individuals."
      />
      <DemoDisclaimer />

      {state.analysis && (
        <GlassPanel level="panel" className="flex flex-wrap items-center gap-4 py-5 shadow-[inset_0_0_20px_rgba(255,255,255,0.02)]">
          <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${concernedCount > 0 ? 'bg-brand-amber/20 text-brand-amber shadow-[0_0_15px_rgba(245,158,11,0.3)]' : 'bg-brand-green/20 text-brand-green shadow-[0_0_15px_rgba(73,185,93,0.3)]'}`}>
             {concernedCount > 0 ? <MessageCircleWarning size={24} aria-hidden="true" /> : <Sparkles size={24} aria-hidden="true" />}
          </div>
          <p className="text-base font-medium text-white flex-1 leading-relaxed">
            {concernedCount > 0
              ? `${concernedCount} of ${personas.length} personas react with concern to the current draft. Their objections point to the same missing details.`
              : `All personas respond at neutral or better to the current draft — the panel’s earlier objections have been addressed.`}
          </p>
        </GlassPanel>
      )}

      {/* Filters */}
      <div className="sticky top-0 z-20 -mx-4 px-4 py-4 backdrop-blur-xl bg-surface-shell/80 border-b border-white/5 shadow-sm">
        <div className="flex flex-wrap items-center gap-4" role="group" aria-label="Persona filters">
          <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-widest text-text-muted">
            Segment
            <select className={selectClass} value={segment} onChange={(e) => setSegment(e.target.value)}>
              {segments.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-widest text-text-muted">
            Province
            <select className={selectClass} value={province} onChange={(e) => setProvince(e.target.value)}>
              {provinces.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-widest text-text-muted">
            Language
            <select className={selectClass} value={language} onChange={(e) => setLanguage(e.target.value)}>
              {languages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-widest text-text-muted">
            Reaction
            <select className={selectClass} value={status} onChange={(e) => setStatus(e.target.value)}>
              {['All reactions', 'Positive', 'Neutral', 'Concerned'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-xs font-semibold uppercase tracking-widest text-text-muted">
            Risk
            <select className={selectClass} value={risk} onChange={(e) => setRisk(e.target.value)}>
              {['All risk levels', 'Low risk', 'Medium risk', 'High risk'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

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
                className="transition-soft inline-flex items-center gap-2 rounded-full border border-brand-blue/30 bg-brand-blue/15 px-6 py-3 text-sm font-semibold text-brand-blue hover:bg-brand-blue/25"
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
  );
}
