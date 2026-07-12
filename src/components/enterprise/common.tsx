/* eslint-disable react-refresh/only-export-components */
import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, SearchX } from 'lucide-react';
import { GlassPanel } from '../ui/GlassPanel';
import { Button } from '../ui/Button';

/** Page header matching the recovered visual language. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <h1 className="text-lg font-bold text-white tracking-tight">{title}</h1>
        <p className="text-sm text-text-secondary mt-1 max-w-2xl">{description}</p>
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export const fieldClass =
  'rounded-xl border border-white/10 bg-ink-900/50 px-3 py-2 text-[13px] text-text-primary focus:border-brand-orange-primary/50 outline-none transition-soft shadow-inner [&>option]:bg-ink-900';

/** Complete no-results state: explanation, clear filters, alternatives. */
export function NoResults({
  query,
  onClear,
  suggestions,
  onSuggestion,
}: {
  query: string;
  onClear: () => void;
  suggestions?: string[];
  onSuggestion?: (s: string) => void;
}) {
  return (
    <GlassPanel level="card" className="flex flex-col items-center gap-3 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/5 text-text-muted">
        <SearchX size={22} aria-hidden="true" />
      </span>
      <h2 className="text-base font-bold text-white">No matching records</h2>
      <p className="max-w-md text-sm text-text-secondary">
        {query
          ? `Nothing in the simulated dataset matches “${query}” with the current filters.`
          : 'The current filter combination matches nothing in the simulated dataset.'}{' '}
        Try widening the date range, clearing a filter, or one of the suggested queries.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-2 mt-2">
        <Button variant="secondary" onClick={onClear}>
          Clear filters
        </Button>
        {suggestions?.slice(0, 3).map((s) => (
          <Button key={s} variant="ghost" onClick={() => onSuggestion?.(s)}>
            {s}
          </Button>
        ))}
      </div>
    </GlassPanel>
  );
}

/** Client pagination over an on-demand generator — only the page is materialised. */
export function usePagination(total: number, pageSize = 20) {
  const [page, setPage] = useState(0);
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const clamped = Math.min(page, pages - 1);
  const indices = useMemo(() => {
    const start = clamped * pageSize;
    return Array.from({ length: Math.min(pageSize, total - start) }, (_, k) => start + k);
  }, [clamped, pageSize, total]);
  return { page: clamped, setPage, pages, indices, pageSize };
}

export function Paginator({
  page,
  pages,
  onPage,
  label,
}: {
  page: number;
  pages: number;
  onPage: (p: number) => void;
  label: string;
}) {
  if (pages <= 1) return null;
  return (
    <nav aria-label={label} className="flex items-center justify-between gap-3 pt-2">
      <Button
        variant="ghost"
        onClick={() => onPage(Math.max(0, page - 1))}
        disabled={page === 0}
        icon={<ChevronLeft size={14} aria-hidden="true" />}
      >
        Previous
      </Button>
      <span className="text-xs font-medium text-text-muted tabular-nums">
        Page {page + 1} of {pages}
      </span>
      <Button
        variant="ghost"
        onClick={() => onPage(Math.min(pages - 1, page + 1))}
        disabled={page >= pages - 1}
      >
        Next
        <ChevronRight size={14} aria-hidden="true" />
      </Button>
    </nav>
  );
}

/** Small stat chip used across feed headers. */
export function StatChip({ label, value }: { label: string; value: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-ink-900/50 px-3 py-1.5 text-xs">
      <span className="text-text-muted">{label}</span>
      <span className="font-semibold text-text-primary tabular-nums">{value}</span>
    </span>
  );
}
