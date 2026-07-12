import { useMemo, useState } from 'react';
import { Archive, ArchiveRestore, Copy, Eye, FileText, Plus, Star } from 'lucide-react';
import { GlassPanel } from '../components/ui/GlassPanel';
import { Button } from '../components/ui/Button';
import { DemoDisclaimer } from '../components/ui/DemoDisclaimer';
import { PageHeader, NoResults, StatChip, fieldClass, usePagination, Paginator } from '../components/enterprise/common';
import { ExportMenu } from '../components/enterprise/ExportMenu';
import { useDemo } from '../app/store';
import { getCampaign, getReport, reportTypeLabel, resolveRecord, topicLabel } from '../services/enterprise/demoDataEngine';
import { sentimentByDay, mentionsByDay } from '../services/enterprise/aggregates';
import { exportPrint, tableHtml } from '../services/enterprise/exports';
import { hitTitle, kindLabel } from '../components/enterprise/records';
import type { ReportRecord, ReportType } from '../types/enterprise';

const WINDOW = 60;

const GENERATABLE: ReportType[] = [
  'executive-intelligence',
  'campaign-performance',
  'media-coverage',
  'social-listening',
  'stakeholder',
  'risk',
  'weekly-trend',
];

export default function ReportsPage() {
  const { state, dispatch } = useDemo();
  const [typeFilter, setTypeFilter] = useState('any');
  const [query, setQuery] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [genType, setGenType] = useState<ReportType>('executive-intelligence');

  const reports: ReportRecord[] = useMemo(() => {
    const seeded = Array.from({ length: WINDOW }, (_, i) => {
      const r = getReport(i);
      return { ...r, ...state.enterprise.reportOverrides[r.id] };
    });
    return [...state.enterprise.userReports, ...seeded].filter((r) => {
      if (!showArchived && r.archived) return false;
      if (typeFilter !== 'any' && r.type !== typeFilter) return false;
      if (query && !`${r.title} ${reportTypeLabel(r.type)}`.toLowerCase().includes(query.toLowerCase()))
        return false;
      return true;
    });
  }, [state.enterprise.userReports, state.enterprise.reportOverrides, typeFilter, query, showArchived]);

  const { page, setPage, pages, indices } = usePagination(reports.length, 10);
  const pageItems = indices.map((i) => reports[i]);

  const generate = () => {
    const report: ReportRecord = {
      id: `rpt-user-${Date.now()}`,
      kind: 'report',
      type: genType,
      title: `${reportTypeLabel(genType)} — ${new Date().toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })}`,
      createdAt: new Date().toISOString(),
      periodLabel: 'Last 7 days',
      campaignId: 'cmp-0',
      favourite: false,
      archived: false,
      schedule: 'none',
      supportingIds: ['post-1', 'post-5', 'art-2', 'brd-1', 'alr-3'],
    };
    dispatch({ type: 'create-report', report });
  };

  const duplicate = (r: ReportRecord) => {
    dispatch({
      type: 'create-report',
      report: {
        ...r,
        id: `rpt-user-${Date.now()}`,
        title: `${r.title} (copy)`,
        createdAt: new Date().toISOString(),
        archived: false,
      },
    });
  };

  const preview = (r: ReportRecord) => {
    const sent = sentimentByDay(7, state.enterprise.clock.simMinutes);
    const vol = mentionsByDay(7, state.enterprise.clock.simMinutes);
    const supporting = r.supportingIds.map(resolveRecord).filter(Boolean);
    exportPrint(
      r.title,
      `
      <h2>Summary</h2>
      <p>${reportTypeLabel(r.type)} for ${r.periodLabel.toLowerCase()}. Sentiment is ${sent[6].positive}% positive
      (${sent[6].concerned}% concerned) with ${vol[6].value.toLocaleString('en-ZA')} mentions on the latest simulated day.
      The application-process conversation remains the primary driver of questions.</p>
      <h2>Findings</h2>
      <ul>
        <li>Practical questions outnumber answers roughly three to one in the simulated feed.</li>
        <li>Coverage framing is predominantly factual; critical framing follows unanswered process questions.</li>
        <li>One misinformation narrative ("invitation-only") requires a calm factual correction.</li>
      </ul>
      <h2>Risks & opportunities</h2>
      <ul>
        <li>Risk: front-line confusion if channel details stay vague.</li>
        <li>Opportunity: education communities are amplifying practical content.</li>
      </ul>
      <h2>Recommendations</h2>
      <ul>
        <li>Lead every message with eligibility, channel and documents.</li>
        <li>Repeat the checklist through community radio and WhatsApp.</li>
      </ul>
      <h2>Sentiment (7 days)</h2>
      ${tableHtml(
        ['Day', 'Positive %', 'Neutral %', 'Concerned %'],
        sent.map((p) => [p.label, String(p.positive), String(p.neutral), String(p.concerned)]),
      )}
      <h2>Supporting records</h2>
      ${tableHtml(
        ['ID', 'Kind', 'Record'],
        supporting.map((s) => [s!.id, kindLabel(s!.kind), hitTitle(s!).slice(0, 90)]),
      )}
      <h2>Method note</h2>
      <p>Assembled from the deterministic Insight 360 demo dataset. Every figure and record is simulated and reproducible from the demo seed.</p>
      `,
    );
  };

  const override = (r: ReportRecord, patch: Partial<ReportRecord>) =>
    dispatch({ type: 'report-override', id: r.id, patch });

  return (
    <div className="flex flex-col gap-6 pb-12">
      <DemoDisclaimer />
      <PageHeader
        title="Reports Centre"
        description="Generate, preview, schedule and export intelligence reports assembled from the same simulated records the rest of the workspace shows."
        actions={
          <ExportMenu
            filename="insight360-report-index"
            title="Report index"
            rows={pageItems.map((r) => ({
              id: r.id,
              title: r.title,
              type: reportTypeLabel(r.type),
              created: r.createdAt,
              schedule: r.schedule,
              favourite: r.favourite,
              archived: r.archived,
            }))}
          />
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <StatChip label="Logical universe" value="340 reports" />
        <StatChip label="Workspace window" value={String(WINDOW + state.enterprise.userReports.length)} />
        <StatChip label="Matching" value={String(reports.length)} />
      </div>

      {/* Generate */}
      <GlassPanel level="panel" className="!p-4">
        <div className="flex flex-wrap items-center gap-3">
          <FileText size={16} className="text-brand-teal shrink-0" aria-hidden="true" />
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Report type
            <select className={fieldClass} value={genType} onChange={(e) => setGenType(e.target.value as ReportType)}>
              {GENERATABLE.map((t) => (
                <option key={t} value={t}>
                  {reportTypeLabel(t)}
                </option>
              ))}
            </select>
          </label>
          <Button variant="primary" onClick={generate} icon={<Plus size={14} aria-hidden="true" />}>
            Generate report
          </Button>
          <span className="text-[11px] text-text-muted">
            Uses the current simulated period, campaign context and clock position.
          </span>
        </div>
      </GlassPanel>

      {/* Filters */}
      <GlassPanel level="panel" className="!p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label htmlFor="rpt-search" className="sr-only">
            Search reports
          </label>
          <input
            id="rpt-search"
            value={query}
            onChange={(e) => { setQuery(e.target.value); setPage(0); }}
            placeholder="Search reports…"
            className={`${fieldClass} flex-1 min-w-[180px]`}
          />
          <label className="flex items-center gap-2 text-xs text-text-muted">
            Type
            <select className={fieldClass} value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(0); }}>
              <option value="any">All types</option>
              {[...new Set(Array.from({ length: 13 }, (_, i) => getReport(i).type))].map((t) => (
                <option key={t} value={t}>
                  {reportTypeLabel(t)}
                </option>
              ))}
            </select>
          </label>
          <label className="flex items-center gap-2 text-xs text-text-secondary cursor-pointer">
            <input
              type="checkbox"
              checked={showArchived}
              onChange={(e) => { setShowArchived(e.target.checked); setPage(0); }}
              className="accent-[#EA580C]"
            />
            Show archived
          </label>
        </div>
      </GlassPanel>

      {pageItems.length === 0 ? (
        <NoResults query={query} onClear={() => { setTypeFilter('any'); setQuery(''); setShowArchived(false); }} />
      ) : (
        <>
          <ul className="space-y-2.5" aria-label="Report list">
            {pageItems.map((r) => (
              <li key={r.id}>
                <GlassPanel level="card" className="!p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[14px] font-semibold text-white/90">
                        {r.title}
                        {r.archived && (
                          <span className="ml-2 text-[10px] font-bold uppercase tracking-wider text-text-muted">
                            archived
                          </span>
                        )}
                      </p>
                      <p className="mt-0.5 text-xs text-text-secondary">
                        {reportTypeLabel(r.type)} · {r.periodLabel} ·{' '}
                        {new Date(r.createdAt).toLocaleDateString('en-ZA')} ·{' '}
                        {r.campaignId ? `campaign ${topicLabel(getReportTopic(r.campaignId))}` : 'workspace-wide'} ·{' '}
                        {r.supportingIds.length} supporting records
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <button
                        type="button"
                        aria-pressed={r.favourite}
                        aria-label={r.favourite ? 'Remove favourite' : 'Mark favourite'}
                        onClick={() => override(r, { favourite: !r.favourite })}
                        className={`transition-soft rounded-lg p-2 ${r.favourite ? 'text-brand-orange-primary' : 'text-text-muted hover:text-text-primary'}`}
                      >
                        <Star size={15} fill={r.favourite ? 'currentColor' : 'none'} aria-hidden="true" />
                      </button>
                      <label className="flex items-center gap-1.5 text-[11px] text-text-muted">
                        Schedule
                        <select
                          className={fieldClass}
                          value={r.schedule}
                          onChange={(e) => override(r, { schedule: e.target.value as ReportRecord['schedule'] })}
                          aria-label={`Schedule for ${r.title}`}
                        >
                          {['none', 'daily', 'weekly', 'monthly'].map((s) => (
                            <option key={s}>{s}</option>
                          ))}
                        </select>
                      </label>
                      <Button variant="secondary" className="!px-3 !py-1.5 !text-xs" onClick={() => preview(r)} icon={<Eye size={12} aria-hidden="true" />}>
                        Preview / Print
                      </Button>
                      <Button variant="ghost" className="!px-3 !py-1.5 !text-xs" onClick={() => duplicate(r)} icon={<Copy size={12} aria-hidden="true" />}>
                        Duplicate
                      </Button>
                      {r.archived ? (
                        <Button variant="ghost" className="!px-3 !py-1.5 !text-xs" onClick={() => override(r, { archived: false })} icon={<ArchiveRestore size={12} aria-hidden="true" />}>
                          Restore
                        </Button>
                      ) : (
                        <Button variant="ghost" className="!px-3 !py-1.5 !text-xs" onClick={() => override(r, { archived: true })} icon={<Archive size={12} aria-hidden="true" />}>
                          Archive
                        </Button>
                      )}
                    </div>
                  </div>
                </GlassPanel>
              </li>
            ))}
          </ul>
          <Paginator page={page} pages={pages} onPage={setPage} label="Report pages" />
        </>
      )}
    </div>
  );
}

/** Campaign topic lookup keeps report rows connected to the shared taxonomy. */
function getReportTopic(campaignId: string): string {
  const num = Number(campaignId.replace(/^cmp-(user-)?/, ''));
  return getCampaign(Number.isNaN(num) ? 0 : num % 520).topicId;
}
