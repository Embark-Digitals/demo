import { Info } from 'lucide-react';

/** Elegant, persistent honesty marker for every data screen. */
export function DemoDisclaimer({ className = '' }: { className?: string }) {
  return (
    <p
      className={`flex items-center gap-2 text-xs text-text-muted ${className}`}
      data-testid="demo-disclaimer"
    >
      <Info size={13} aria-hidden="true" className="shrink-0 text-brand-teal" />
      Illustrative demo data — not a live public-opinion measurement.
    </p>
  );
}
