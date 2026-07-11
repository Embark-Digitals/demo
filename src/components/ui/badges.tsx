import { AlertTriangle, CheckCircle2, CircleDot, Info, ShieldAlert } from 'lucide-react';
import type { AlertSeverity, ReceptionStatus } from '../../types/domain';

const receptionStyles: Record<ReceptionStatus, { cls: string; label: string }> = {
  positive: { cls: 'bg-brand-green/15 text-brand-green border-brand-green/30', label: 'Positive' },
  neutral: { cls: 'bg-white/8 text-text-secondary border-white/15', label: 'Neutral' },
  concerned: { cls: 'bg-brand-red/15 text-brand-red border-brand-red/30', label: 'Concerned' },
};

export function StatusBadge({ status }: { status: ReceptionStatus }) {
  const s = receptionStyles[status];
  const Icon = status === 'positive' ? CheckCircle2 : status === 'concerned' ? AlertTriangle : CircleDot;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${s.cls}`}
    >
      <Icon size={12} aria-hidden="true" />
      {s.label}
    </span>
  );
}

export function RiskBadge({ level }: { level: 'low' | 'medium' | 'high' }) {
  const styles = {
    low: 'bg-brand-green/15 text-brand-green border-brand-green/30',
    medium: 'bg-brand-amber/15 text-brand-amber border-brand-amber/30',
    high: 'bg-brand-red/15 text-brand-red border-brand-red/30',
  } as const;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${styles[level]}`}
    >
      <ShieldAlert size={12} aria-hidden="true" />
      {level === 'low' ? 'Low risk' : level === 'medium' ? 'Medium risk' : 'High risk'}
    </span>
  );
}

export function SeverityBadge({ severity }: { severity: AlertSeverity }) {
  const map = {
    info: { cls: 'bg-white/8 text-text-secondary border-white/15', label: 'Info', Icon: Info },
    opportunity: {
      cls: 'bg-brand-teal/15 text-brand-teal border-brand-teal/30',
      label: 'Opportunity',
      Icon: CheckCircle2,
    },
    watch: {
      cls: 'bg-brand-amber/15 text-brand-amber border-brand-amber/30',
      label: 'Watch',
      Icon: CircleDot,
    },
    risk: {
      cls: 'bg-brand-red/15 text-brand-red border-brand-red/30',
      label: 'Risk',
      Icon: AlertTriangle,
    },
  } as const;
  const { cls, label, Icon } = map[severity];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${cls}`}
    >
      <Icon size={12} aria-hidden="true" />
      {label}
    </span>
  );
}
