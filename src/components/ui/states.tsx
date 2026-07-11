import { Inbox, LoaderCircle } from 'lucide-react';
import { GlassPanel } from './GlassPanel';

export function EmptyState({
  title,
  detail,
  action,
}: {
  title: string;
  detail: string;
  action?: React.ReactNode;
}) {
  return (
    <GlassPanel className="flex flex-col items-center gap-3 py-12 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/6 text-text-muted">
        <Inbox size={22} aria-hidden="true" />
      </span>
      <h2 className="text-lg font-semibold">{title}</h2>
      <p className="max-w-md text-sm text-text-secondary">{detail}</p>
      {action && <div className="mt-2">{action}</div>}
    </GlassPanel>
  );
}

export function LoadingState({ label }: { label: string }) {
  return (
    <div role="status" className="flex items-center gap-3 py-6 text-sm text-text-secondary">
      <LoaderCircle size={18} className="animate-spin text-brand-blue" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}
