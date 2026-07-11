import { Check } from 'lucide-react';

interface ProgressStepperProps {
  steps: string[];
  /** Index of the current step (steps before it are complete). */
  current: number;
  label: string;
}

export function ProgressStepper({ steps, current, label }: ProgressStepperProps) {
  return (
    <ol aria-label={label} className="flex flex-col gap-0">
      {steps.map((step, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={step} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                aria-hidden="true"
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold transition-soft ${
                  done
                    ? 'border-brand-green/50 bg-brand-green/20 text-brand-green'
                    : active
                      ? 'border-brand-blue bg-brand-blue/20 text-text-primary'
                      : 'border-white/15 bg-white/5 text-text-muted'
                }`}
              >
                {done ? <Check size={14} /> : i + 1}
              </span>
              {i < steps.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`w-px flex-1 ${done ? 'bg-brand-green/40' : 'bg-white/10'}`}
                />
              )}
            </div>
            <p
              className={`pb-5 pt-1 text-sm ${
                active ? 'font-medium text-text-primary' : done ? 'text-text-secondary' : 'text-text-muted'
              }`}
            >
              {step}
              {active && <span className="sr-only"> (current step)</span>}
              {done && <span className="sr-only"> (complete)</span>}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
