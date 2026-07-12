/* eslint-disable react-refresh/only-export-components */
import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  BellPlus,
  FilePlus2,
  Megaphone,
  Newspaper,
  Radio,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import type { ReportRecord, SearchHit } from '../../types/enterprise';
import {
  getCampaign,
  getJournalist,
  publications,
  resolveRecord,
  stations,
  topicLabel,
} from '../../services/enterprise/demoDataEngine';
import { useDemo } from '../../app/store';
import { Button } from '../ui/Button';

export function kindLabel(kind: SearchHit['kind']): string {
  const map: Record<SearchHit['kind'], string> = {
    post: 'Social post',
    article: 'News article',
    broadcast: 'Broadcast mention',
    stakeholder: 'Stakeholder',
    influencer: 'Influencer',
    journalist: 'Journalist',
    campaign: 'Campaign',
    alert: 'Alert',
    report: 'Report',
  };
  return map[kind];
}

export function hitTitle(hit: SearchHit): string {
  switch (hit.kind) {
    case 'post':
      return hit.text;
    case 'article':
      return hit.headline;
    case 'broadcast':
      return `${hit.programme} — ${hit.snippet.slice(0, 80)}…`;
    case 'stakeholder':
    case 'influencer':
    case 'journalist':
      return hit.name;
    case 'campaign':
      return hit.name;
    case 'alert':
      return hit.title;
    case 'report':
      return hit.title;
  }
}

export function hitMeta(hit: SearchHit): string {
  switch (hit.kind) {
    case 'post':
      return `${hit.platform} · ${hit.authorHandle} · ${hit.province} · ${hit.sentiment}`;
    case 'article': {
      const pub = publications.find((p) => p.id === hit.publicationId);
      return `${pub?.name ?? 'Publication'} · ${hit.framing} · ${hit.province}`;
    }
    case 'broadcast': {
      const stn = stations.find((s) => s.id === hit.stationId);
      return `${stn?.name ?? 'Station'} · ${hit.medium} · ${hit.province}`;
    }
    case 'stakeholder':
      return `${hit.role} · ${hit.province} · stance: ${hit.stance}`;
    case 'influencer':
      return `${hit.platform} · ${Intl.NumberFormat('en-ZA').format(hit.followers)} followers · ${hit.province}`;
    case 'journalist':
      return `${publications.find((p) => p.id === hit.publicationId)?.name ?? ''} · ${hit.beat}`;
    case 'campaign':
      return `${hit.status} · ${topicLabel(hit.topicId)} · performance ${hit.performance}/100`;
    case 'alert':
      return `${hit.severity} · ${topicLabel(hit.topicId)}`;
    case 'report':
      return `${hit.periodLabel} · ${new Date(hit.createdAt).toLocaleDateString('en-ZA')}`;
  }
}

export function hitTimeLabel(hit: SearchHit): string {
  const ts =
    'timestamp' in hit ? hit.timestamp : hit.kind === 'report' ? hit.createdAt : undefined;
  if (!ts) return 'Current profile';
  return new Date(ts).toLocaleString('en-ZA', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const KIND_ICONS: Record<SearchHit['kind'], React.ComponentType<{ size?: number | string; className?: string }>> = {
  post: Megaphone,
  article: Newspaper,
  broadcast: Radio,
  stakeholder: Users,
  influencer: UserRound,
  journalist: Newspaper,
  campaign: Megaphone,
  alert: BellPlus,
  report: FilePlus2,
};

/** Compact row for any record kind — feeds, search results, evidence lists. */
export function RecordRow({ hit, onOpen }: { hit: SearchHit; onOpen: (hit: SearchHit) => void }) {
  const Icon = KIND_ICONS[hit.kind];
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(hit)}
        className="transition-soft w-full rounded-xl border border-white/5 bg-ink-900/50 p-4 text-left hover:bg-ink-900 hover:border-white/10 focus-visible:border-brand-orange-primary/50"
      >
        <div className="flex items-start gap-3">
          <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white/5 text-text-secondary">
            <Icon size={15} aria-hidden="true" />
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
              <span className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
                {kindLabel(hit.kind)}
              </span>
              <span className="text-[11px] text-text-muted">{hitTimeLabel(hit)}</span>
            </div>
            <p className="mt-1 text-[13px] font-medium text-white/90 line-clamp-2">{hitTitle(hit)}</p>
            <p className="mt-1 text-xs text-text-secondary line-clamp-1">{hitMeta(hit)}</p>
          </div>
        </div>
      </button>
    </li>
  );
}

/**
 * RecordDrawer — right-hand slide-over showing full record detail with
 * cross-module actions. Focus is trapped; Escape closes.
 */
export function RecordDrawer({ hit, onClose }: { hit: SearchHit | null; onClose: () => void }) {
  const { dispatch } = useDemo();
  const navigate = useNavigate();
  const panelRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!hit) return;
    headingRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll<HTMLElement>(
          'button, a, [tabindex]:not([tabindex="-1"])',
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [hit, onClose]);

  if (!hit) return null;

  const related = ('evidenceIds' in hit ? hit.evidenceIds : 'supportingIds' in hit ? hit.supportingIds : [])
    .map(resolveRecord)
    .filter((r): r is SearchHit => r !== null);
  const campaign =
    'campaignId' in hit && hit.campaignId ? getCampaign(Number(hit.campaignId.slice(4))) : null;

  const addToReport = () => {
    const report: ReportRecord = {
      id: `rpt-user-${Date.now()}`,
      kind: 'report',
      type: hit.kind === 'broadcast' ? 'broadcast' : hit.kind === 'article' ? 'media-coverage' : 'social-listening',
      title: `Evidence pack — ${kindLabel(hit.kind)} ${new Date().toLocaleDateString('en-ZA')}`,
      createdAt: new Date().toISOString(),
      periodLabel: 'Snapshot',
      campaignId: campaign?.id ?? null,
      favourite: false,
      archived: false,
      schedule: 'none',
      supportingIds: [hit.id],
    };
    dispatch({ type: 'create-report', report });
    navigate('/reports');
  };

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={`${kindLabel(hit.kind)} detail`}>
      <button
        type="button"
        aria-label="Close record detail"
        onClick={onClose}
        className="absolute inset-0 bg-black/50 backdrop-blur-[2px]"
      />
      <div
        ref={panelRef}
        className="surface-solid absolute right-0 top-0 h-full w-full max-w-md overflow-y-auto border-l border-white/10 p-6 shadow-diffused rise-in"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-widest text-brand-teal">
              {kindLabel(hit.kind)} · {hit.id}
            </p>
            <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-base font-bold text-white leading-snug">
              {hitTitle(hit)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="transition-soft rounded-lg p-1.5 text-text-muted hover:bg-white/5 hover:text-text-primary"
          >
            <X size={16} aria-hidden="true" />
          </button>
        </div>

        <p className="mt-2 text-xs text-text-muted">{hitMeta(hit)}</p>
        <p className="mt-1 text-xs text-text-muted">{hitTimeLabel(hit)}</p>

        <div className="mt-4 space-y-3 text-[13px] leading-relaxed text-text-secondary">
          {hit.kind === 'post' && (
            <>
              <p>“{hit.text}”</p>
              <p className="text-xs">
                {hit.hashtags.join(' ')} · reach {Intl.NumberFormat('en-ZA').format(hit.reach)} ·{' '}
                {hit.engagement} interactions · {hit.comments} comments · {hit.emotion}
              </p>
            </>
          )}
          {hit.kind === 'article' && (
            <>
              <p>{hit.summary}</p>
              <p className="text-xs italic">{hit.quotes[0]}</p>
              <p className="text-xs">
                Journalist: {getJournalist(Number(hit.journalistId.slice(4))).name} · reach{' '}
                {Intl.NumberFormat('en-ZA').format(hit.reach)}
              </p>
            </>
          )}
          {hit.kind === 'broadcast' && (
            <>
              <p>“{hit.snippet}”</p>
              <p className="text-xs">
                Speaker {hit.speaker} · audience {Intl.NumberFormat('en-ZA').format(hit.audience)} ·{' '}
                {Math.round(hit.durationSec / 60)} min segment
              </p>
            </>
          )}
          {(hit.kind === 'stakeholder' || hit.kind === 'influencer') && <p>{hit.bio}</p>}
          {hit.kind === 'campaign' && <p>{hit.summary}</p>}
          {hit.kind === 'alert' && <p>{hit.detail}</p>}
          {hit.kind === 'report' && (
            <p>
              {hit.periodLabel} · schedule: {hit.schedule} · {hit.supportingIds.length} supporting
              records.
            </p>
          )}
          {campaign && (
            <p className="text-xs">
              Linked campaign: <span className="text-text-primary font-medium">{campaign.name}</span>
            </p>
          )}
          <p className="text-[11px] text-text-muted border-t border-white/5 pt-3">
            Simulated record generated deterministically for demonstration.{' '}
            {(hit.kind === 'stakeholder' || hit.kind === 'influencer' || hit.kind === 'journalist') &&
              'This is a fictional profile, not a real individual.'}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={addToReport} icon={<FilePlus2 size={14} aria-hidden="true" />}>
            Add to report
          </Button>
          {hit.kind !== 'alert' && (
            <Button
              variant="ghost"
              onClick={() => {
                dispatch({
                  type: 'save-search',
                  name: `Watch: ${hitTitle(hit).slice(0, 32)}`,
                  query: hitTitle(hit).split(' ').slice(0, 3).join(' '),
                  categories: [],
                });
              }}
              icon={<BellPlus size={14} aria-hidden="true" />}
            >
              Create alert query
            </Button>
          )}
          {hit.kind === 'broadcast' && (
            <Button variant="ghost" onClick={() => navigate('/broadcast')}>
              Open in Broadcast Monitor
            </Button>
          )}
        </div>

        {related.length > 0 && (
          <div className="mt-6">
            <h3 className="text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-3">
              Evidence & related records
            </h3>
            <ul className="space-y-2">
              {related.slice(0, 4).map((r) => (
                <li key={r.id} className="rounded-xl border border-white/5 bg-ink-900/50 p-3">
                  <p className="text-[10px] font-bold uppercase tracking-widest text-text-muted">
                    {kindLabel(r.kind)} · {r.id}
                  </p>
                  <p className="mt-1 text-xs text-text-secondary line-clamp-2">{hitTitle(r)}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}
