import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, MessageCircleWarning, Sparkles } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { SectionHeading } from '../components/ui/SectionHeading';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { StatusBadge, RiskBadge } from '../components/ui/badges';
import { EmptyState } from '../components/ui/states';
import { useDemo } from '../app/store';
import { personaService } from '../services/mock';
import type { Persona, PersonaReaction } from '../types/domain';

const AVATAR_GRADIENTS: Record<number, string> = {
  1: 'linear-gradient(135deg, rgba(47,107,255,0.75), rgba(47,107,255,0.25))',
  2: 'linear-gradient(135deg, rgba(25,183,165,0.75), rgba(25,183,165,0.25))',
  3: 'linear-gradient(135deg, rgba(242,140,40,0.75), rgba(242,140,40,0.25))',
  4: 'linear-gradient(135deg, rgba(117,87,213,0.75), rgba(117,87,213,0.25))',
};

const selectClass =
  'rounded-xl border border-white/15 bg-white/6 px-3 py-2 text-sm text-text-primary focus:border-brand-blue/60 [&>option]:bg-ink-800';

function PersonaCard({ persona, reaction }: { persona: Persona; reaction?: PersonaReaction }) {
  return (
    <GlassPanel as="article" className="flex flex-col gap-3" aria-label={`Persona ${persona.name}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span
            aria-hidden="true"
            className="flex h-11 w-11 items-center justify-center rounded-2xl text-sm font-semibold text-white"
            style={{ background: AVATAR_GRADIENTS[persona.hue] }}
          >
            {persona.name.slice(0, 2).toUpperCase()}
          </span>
          <div>
            <p className="text-sm font-semibold">{persona.name}</p>
            <p className="text-xs text-text-secondary">{persona.segment}</p>
          </div>
        </div>
        {reaction ? <StatusBadge status={reaction.status} /> : null}
      </div>

      <p className="text-xs text-text-muted">
        {persona.province} · {persona.language} · Synthetic research persona — not a real individual.
      </p>

      <p className="text-xs leading-relaxed text-text-secondary">{persona.bio}</p>

      {reaction ? (
        <div className="space-y-2.5 border-t border-white/10 pt-3 text-xs leading-relaxed">
          <p>
            <span className="font-semibold text-text-primary">Reaction: </span>
            <span className="text-text-secondary">“{reaction.reaction}”</span>
          </p>
          <p>
            <span className="font-semibold text-text-primary">Key concern: </span>
            <span className="text-text-secondary">{reaction.objection}</span>
          </p>
          <p>
            <span className="font-semibold text-text-primary">Would improve it: </span>
            <span className="text-text-secondary">{reaction.improvement}</span>
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <RiskBadge level={reaction.riskLevel} />
            <span className="text-text-muted">Confidence: {reaction.confidence}</span>
          </div>
        </div>
      ) : (
        <p className="border-t border-white/10 pt-3 text-xs text-text-muted">
          Awaiting a message test — run an analysis to see this persona’s reaction.
        </p>
      )}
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
    if (risk !== 'All risk levels' && r?.riskLevel !== risk.split(' ')[0].toLowerCase()) return false;
    return true;
  });

  const concernedCount = [...reactions.values()].filter((r) => r.status === 'concerned').length;

  return (
    <div className="space-y-4">
      <SectionHeading
        level={1}
        kicker="Synthetic Persona Panel"
        title="How different stakeholders receive the message"
        description="Eight synthetic research personas stress-test the draft from different lived contexts. None of them are real individuals."
      />
      <DemoDisclaimer />

      {state.analysis && (
        <GlassPanel className="flex flex-wrap items-center gap-3 py-4">
          {concernedCount > 0 ? (
            <MessageCircleWarning size={18} className="shrink-0 text-brand-amber" aria-hidden="true" />
          ) : (
            <Sparkles size={18} className="shrink-0 text-brand-green" aria-hidden="true" />
          )}
          <p className="text-sm text-text-secondary">
            {concernedCount > 0
              ? `${concernedCount} of ${personas.length} personas react with concern to the current draft. Their objections point to the same missing details.`
              : `All personas respond at neutral or better to the current draft — the panel’s earlier objections have been addressed.`}
          </p>
        </GlassPanel>
      )}

      {/* Filters */}
      <GlassPanel className="py-4">
        <div className="flex flex-wrap items-center gap-3" role="group" aria-label="Persona filters">
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Segment
            <select className={selectClass} value={segment} onChange={(e) => setSegment(e.target.value)}>
              {segments.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Province
            <select className={selectClass} value={province} onChange={(e) => setProvince(e.target.value)}>
              {provinces.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Language
            <select className={selectClass} value={language} onChange={(e) => setLanguage(e.target.value)}>
              {languages.map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Reaction
            <select className={selectClass} value={status} onChange={(e) => setStatus(e.target.value)}>
              {['All reactions', 'Positive', 'Neutral', 'Concerned'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Risk
            <select className={selectClass} value={risk} onChange={(e) => setRisk(e.target.value)}>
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
                className="transition-soft inline-flex items-center gap-2 rounded-full border border-brand-blue/40 bg-brand-blue px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-blue/85"
              >
                Open Message Lab
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {filtered.map((p) => (
            <PersonaCard key={p.id} persona={p} reaction={reactions.get(p.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
