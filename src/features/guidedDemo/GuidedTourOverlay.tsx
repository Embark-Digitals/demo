import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { useDemo } from '../../app/store';
import { Button } from '../../components/ui/Button';
import { tourSteps } from './tourSteps';

/** Floating guided-tour card. The app remains fully usable without it. */
export function GuidedTourOverlay() {
  const { state, dispatch } = useDemo();
  const navigate = useNavigate();
  const headingRef = useRef<HTMLHeadingElement>(null);

  const stepIndex = state.tourStep;
  const step = stepIndex === null ? null : tourSteps[stepIndex];

  // Keep the URL in sync with the active step, and move focus to the card.
  useEffect(() => {
    if (step) {
      navigate(step.route);
      headingRef.current?.focus();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepIndex]);

  if (stepIndex === null || !step) return null;

  const exit = () => dispatch({ type: 'tour', step: null });

  const next = () => {
    for (const action of step.effects?.(state) ?? []) dispatch(action);
    if (stepIndex >= tourSteps.length - 1) exit();
    else dispatch({ type: 'tour', step: stepIndex + 1 });
  };

  const back = () => {
    if (stepIndex > 0) dispatch({ type: 'tour', step: stepIndex - 1 });
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="tour-step-title"
      className="glass rise-in fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl rounded-panel border-brand-blue/30 p-5 shadow-glow sm:inset-x-6 sm:bottom-6"
    >
      <div className="mb-2 flex items-start justify-between gap-3">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-brand-teal">
          Guided demo — step {stepIndex + 1} of {tourSteps.length}
        </p>
        <button
          type="button"
          onClick={exit}
          aria-label="Exit tour"
          className="transition-soft rounded-lg p-1 text-text-muted hover:bg-white/8 hover:text-text-primary"
        >
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <h2 id="tour-step-title" ref={headingRef} tabIndex={-1} className="text-lg font-semibold">
        {step.title}
      </h2>
      <p className="mt-1.5 text-sm leading-relaxed text-text-secondary">{step.body}</p>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          {tourSteps.map((_, i) => (
            <span
              key={i}
              className={`h-1.5 rounded-full transition-soft ${
                i === stepIndex ? 'w-5 bg-brand-blue' : 'w-1.5 bg-white/20'
              }`}
            />
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button variant="ghost" onClick={exit}>
            Exit Tour
          </Button>
          <Button
            variant="secondary"
            onClick={back}
            disabled={stepIndex === 0}
            icon={<ArrowLeft size={14} aria-hidden="true" />}
          >
            Back
          </Button>
          <Button variant="primary" onClick={next}>
            {stepIndex >= tourSteps.length - 1 ? 'Finish' : (step.nextLabel ?? 'Next')}
            <ArrowRight size={14} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
