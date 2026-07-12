import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BellRing, BookmarkCheck, CheckCheck, Clock3, ShieldAlert, UserCheck } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Button } from '../components/ui/Button';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { PageHeader, NoResults, StatChip, fieldClass, usePagination, Paginator } from '../components/enterprise/common';
import { RecordDrawer } from '../components/enterprise/records';
import { ExportMenu } from '../components/enterprise/ExportMenu';
import { useDemo } from '../app/store';
import { getAlert, resolveRecord, topicLabel } from '../services/enterprise/demoDataEngine';
import { search } from '../services/enterprise/searchIndex';
import type { AlertWorkflowState, EnterpriseAlert, SearchCategory, SearchHit } from '../types/enterprise';

const ALERT_WINDOW = 160;

const SEVERITY_STYLES: Record<EnterpriseAlert['severity'], string> = {
  info: 'border-white/15 bg-white/5 text-text-secondary',
  watch: 'border-brand-orange-primary/30 bg-brand-orange-primary/10 text-brand-orange-primary',
  risk: 'border-brand-red/30 bg-brand-red/10 text-brand-red',
  critical: 'border-brand-red/50 bg-brand-red/20 text-brand-red',
};

export default function AlertsPage() {
  const { state, dispatch } = useDemo();
  const navigate = useNavigate();
  const [severity, setSeverity] = useState('any');
  const [workflow, setWorkflow] = useState('any');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<SearchHit | null>(null);

  const alerts = useMemo(() => {
    return Array.from({ length: ALERT_WINDOW }, (_, i) => getAlert(i)).filter((a) => {
      const wf = state.enterprise.alertStates[a.id] ?? 'new';
      if (severity !== 'any' && a.severity !== severity) return false;
      if (workflow !== 'any' && wf !== workflow) return false;
      if (query && !`${a.title} ${a.detail} ${topicLabel(a.topicId)}`.toLowerCase().includes(query.toLowerCase()))
        return false;
      return true;
    });
  }, [severity, workflow, query, state.enterprise.alertStates]);

  const { page, setPage, pages, indices } = usePagination(alerts.length, 10);
  const pageItems = indices.map((i) => alerts[i]);

  const setStateFor = (id: string, s: AlertWorkflowState) => dispatch({ type: 'alert-state', id, state: s });

  const counts = useMemo(() => {
    let unread = 0;
    for (let i = 0; i < ALERT_WINDOW; i++) {
      const wf = state.enterprise.alertStates[`alr-${i}`] ?? 'new';
      if (wf === 'new') unread++;
    }
    return { unread };
  }, [state.enterprise.alertStates]);

  // Saved searches double as custom watch rules with live match counts.
  const watchRules = useMemo(
    () =>
      state.enterprise.savedSearches.slice(0, 5).map((s) => ({
        ...s,
        matches: search(s.query, { categories: s.categories as SearchCategory[] }, 1).total,
      })),
    [state.enterprise.savedSearches],
  );

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Alerts"
        description="Deterministic demo signals across sentiment, mentions, risk, media, broadcast and stakeholder activity — each linked to the exact simulated records that triggered it."
        actions={
          <ExportMenu
            filename="insight360-alerts"
            title="Alert queue"
            rows={pageItems.map((a) => ({
              id: a.id,
              type: a.type,
              severity: a.severity,
              title: a.title,
              topic: topicLabel(a.topicId),
              state: state.enterprise.alertStates[a.id] ?? 'new',
              timestamp: a.timestamp,
            }))}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatChip label="Logical universe" value="4 800 alerts" />
        <StatChip label="Queue window" value={`${ALERT_WINDOW} recent`} />
        <StatChip label="Unactioned" value={String(counts.unread)} />
      </div>

      {watchRules.length > 0 && (
        <GlassPanel level="card" className="!p-5">
          <h2 className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest text-text-secondary mb-3">
            <BookmarkCheck size={13} aria-hidden="true" />
            Custom watch rules (from saved searches)
          </h2>
          <ul className="grid gap-2.5 md:grid-cols-2">
            {watchRules.map((rule) => (
              <li
                key={rule.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/5 bg-ink-900/50 p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-white/90 truncate">{rule.name}</p>
                  <p className="mt-0.5 text-[11px] text-text-muted truncate">
                    “{rule.query || 'all records'}” ·{' '}
                    <span className="text-brand-teal font-medium tabular-nums">
                      ≈{Intl.NumberFormat('en-ZA').format(rule.matches)} matching records
                    </span>
                  </p>
                </div>
                <Button
                  variant="ghost"
                  className="!px-3 !py-1.5 !text-xs shrink-0"
                  onClick={() => navigate('/search', { state: { query: rule.query } })}
                >
                  Open in Search
                </Button>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-[11px] text-text-muted">
            Save a query in the Search Centre (or from any record drawer) and it appears here as a
            watch rule with a live match count.
          </p>
        </GlassPanel>
      )}

      <GlassPanel level="panel" className="!p-4">
        <div className="flex flex-wrap items-center gap-3">
          <BellRing size={16} className="text-brand-orange-primary shrink-0" aria-hidden="true" />
          <label htmlFor="alert-search" className="sr-only">
            Search alerts
          </label>
          <input
            id="alert-search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(0); }}
            placeholder="Search alerts…"
            className={`${fieldClass} flex-1 min-w-[180px]`}
          />
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Severity
            <select className={fieldClass} value={severity} onChange={(e) => { setSeverity(e.target.value); setPage(0); }}>
              {['any', 'info', 'watch', 'risk', 'critical'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Status
            <select className={fieldClass} value={workflow} onChange={(e) => { setWorkflow(e.target.value); setPage(0); }}>
              {['any', 'new', 'acknowledged', 'escalated', 'snoozed', 'resolved'].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
      </GlassPanel>

      {pageItems.length === 0 ? (
        <NoResults
          query={query}
          onClear={() => {
            setSeverity('any');
            setWorkflow('any');
            setQuery('');
          }}
        />
      ) : (
        <>
          <ul className="space-y-2.5" aria-label="Alert queue">
            {pageItems.map((a) => {
              const wf = state.enterprise.alertStates[a.id] ?? 'new';
              const evidence = a.evidenceIds.map(resolveRecord).filter(Boolean);
              return (
                <li key={a.id}>
                  <GlassPanel level="card" className="!p-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${SEVERITY_STYLES[a.severity]}`}
                          >
                            <ShieldAlert size={11} aria-hidden="true" />
                            {a.severity}
                          </span>
                          <span className="text-[11px] text-text-muted">
                            {a.type.replace(/-/g, ' ')} · {new Date(a.timestamp).toLocaleString('en-ZA')}
                          </span>
                          {wf !== 'new' && (
                            <span className="text-[10px] font-bold uppercase tracking-wider text-brand-teal">
                              {wf}
                            </span>
                          )}
                        </div>
                        <p className={`mt-1.5 text-[14px] ${wf === 'new' ? 'font-semibold text-white' : 'font-medium text-white/75'}`}>
                          {a.title}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-text-secondary">{a.detail}</p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {evidence.slice(0, 3).map(
                            (e) =>
                              e && (
                                <button
                                  key={e.id}
                                  type="button"
                                  onClick={() => setOpen(e)}
                                  className="transition-soft rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] text-text-secondary hover:bg-white/10 hover:text-text-primary"
                                >
                                  Evidence: {e.id}
                                </button>
                              ),
                          )}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {wf !== 'acknowledged' && wf !== 'resolved' && (
                          <Button variant="secondary" className="!px-3 !py-1.5 !text-xs" onClick={() => setStateFor(a.id, 'acknowledged')} icon={<UserCheck size={12} aria-hidden="true" />}>
                            Acknowledge
                          </Button>
                        )}
                        {wf !== 'escalated' && wf !== 'resolved' && (
                          <Button variant="ghost" className="!px-3 !py-1.5 !text-xs" onClick={() => setStateFor(a.id, 'escalated')}>
                            Escalate
                          </Button>
                        )}
                        {wf !== 'snoozed' && wf !== 'resolved' && (
                          <Button variant="ghost" className="!px-3 !py-1.5 !text-xs" onClick={() => setStateFor(a.id, 'snoozed')} icon={<Clock3 size={12} aria-hidden="true" />}>
                            Snooze
                          </Button>
                        )}
                        {wf !== 'resolved' && (
                          <Button variant="ghost" className="!px-3 !py-1.5 !text-xs" onClick={() => setStateFor(a.id, 'resolved')} icon={<CheckCheck size={12} aria-hidden="true" />}>
                            Resolve
                          </Button>
                        )}
                      </div>
                    </div>
                  </GlassPanel>
                </li>
              );
            })}
          </ul>
          <Paginator page={page} pages={pages} onPage={setPage} label="Alert pages" />
        </>
      )}

      <RecordDrawer hit={open} onClose={() => setOpen(null)} />
    </div>
  );
}
