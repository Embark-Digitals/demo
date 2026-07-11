import { useState } from 'react';
import { BookOpenCheck, ChevronDown } from 'lucide-react';
import type { AnalysisSignal } from '../../types/domain';

interface EvidenceDrawerProps {
  signals?: AnalysisSignal[];
  contextNote?: string;
}

/**
 * Evidence & Assumptions drawer — explains exactly where every number
 * in the demo comes from, and what would need real calibration.
 */
export function EvidenceDrawer({ signals, contextNote }: EvidenceDrawerProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="glass rounded-panel">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="transition-soft flex w-full items-center justify-between gap-3 rounded-panel px-5 py-4 text-left hover:bg-white/5"
      >
        <span className="flex items-center gap-2.5 text-sm font-semibold">
          <BookOpenCheck size={17} className="text-brand-teal" aria-hidden="true" />
          Evidence &amp; Assumptions
        </span>
        <ChevronDown
          size={16}
          aria-hidden="true"
          className={`transition-soft text-text-muted ${open ? 'rotate-180' : ''}`}
        />
      </button>

      {open && (
        <div className="rise-in space-y-4 border-t border-white/10 px-5 py-4 text-sm text-text-secondary">
          <div>
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-text-muted">
              Where this information comes from
            </h3>
            <ul className="list-disc space-y-1 pl-5">
              <li>
                <strong className="text-text-primary">Listening context</strong> — hand-authored
                mock data representing what a live listening service would supply. No real platform
                is scraped or queried.
              </li>
              <li>
                <strong className="text-text-primary">Scores</strong> — produced by transparent,
                deterministic demo rules that check for a date, eligibility detail, a call to
                action, a named channel, documents, inclusive wording, tone and length.
              </li>
              <li>
                <strong className="text-text-primary">Persona reactions</strong> — synthetic
                research personas with authored viewpoints. They are not real individuals and do
                not represent measured opinions.
              </li>
              <li>
                <strong className="text-text-primary">Observed responses</strong> — illustrative
                values authored for the demo, shown only to demonstrate the learning loop.
              </li>
            </ul>
          </div>

          {contextNote && (
            <div>
              <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-text-muted">
                Scenario context adjustment
              </h3>
              <p>{contextNote}</p>
            </div>
          )}

          {signals && signals.length > 0 && (
            <div>
              <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-text-muted">
                Demo rules checked against this message
              </h3>
              <ul className="grid gap-1.5 sm:grid-cols-2">
                {signals.map((s) => (
                  <li key={s.id} className="flex items-start gap-2 text-xs">
                    <span
                      aria-hidden="true"
                      className={`mt-1 h-2 w-2 shrink-0 rounded-full ${
                        s.present
                          ? s.effect === 'positive'
                            ? 'bg-brand-green'
                            : 'bg-brand-red'
                          : 'bg-white/20'
                      }`}
                    />
                    <span>
                      {s.label}{' '}
                      <span className="text-text-muted">
                        ({s.present ? 'detected' : 'not detected'}, weight {s.weight})
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h3 className="mb-1 text-xs font-semibold uppercase tracking-wide text-text-muted">
              What production would require
            </h3>
            <p>
              Real calibration against verified listening data, human research validation,
              POPIA-compliant data processing and measured (not illustrative) outcome tracking.
              Until then, no score in this demo should be treated as a verified prediction.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
