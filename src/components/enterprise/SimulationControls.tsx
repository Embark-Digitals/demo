import { Pause, Play } from 'lucide-react';
import { useDemo } from '../../app/store';
import type { ClockSpeed } from '../../types/enterprise';
import { BASELINE_MS } from '../../services/enterprise/universe';

const SPEED_LABELS: Record<ClockSpeed, string> = {
  paused: 'Paused',
  realistic: 'Realistic',
  x5: '5×',
  x20: '20×',
  presentation: 'Presentation',
};

/** Global simulation clock controls — one clock for every live widget. */
export function SimulationControls() {
  const { state, dispatch } = useDemo();
  const { running, speed, simMinutes } = state.enterprise.clock;
  const simDate = new Date(BASELINE_MS + simMinutes * 60_000);

  return (
    <div className="flex items-center gap-2" role="group" aria-label="Simulation clock">
      <button
        type="button"
        onClick={() => dispatch({ type: 'clock-set', patch: { running: !running } })}
        aria-label={running ? 'Pause simulation' : 'Play simulation'}
        className={`transition-soft flex h-8 w-8 items-center justify-center rounded-full border ${
          running
            ? 'border-brand-teal/40 bg-brand-teal/15 text-brand-teal'
            : 'border-white/10 bg-white/5 text-text-secondary hover:text-text-primary'
        }`}
      >
        {running ? <Pause size={13} aria-hidden="true" /> : <Play size={13} aria-hidden="true" />}
      </button>
      <label className="sr-only" htmlFor="sim-speed">
        Simulation speed
      </label>
      <select
        id="sim-speed"
        value={speed}
        onChange={(e) => dispatch({ type: 'clock-set', patch: { speed: e.target.value as ClockSpeed } })}
        className="rounded-lg border border-white/10 bg-ink-900/60 px-2 py-1.5 text-xs text-text-secondary outline-none focus:border-brand-orange-primary/50 [&>option]:bg-ink-900"
      >
        {(Object.keys(SPEED_LABELS) as ClockSpeed[]).map((s) => (
          <option key={s} value={s}>
            {SPEED_LABELS[s]}
          </option>
        ))}
      </select>
      <p className="hidden md:block text-[11px] text-text-muted tabular-nums" aria-live="off">
        Sim time{' '}
        {simDate.toLocaleString('en-ZA', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
      </p>
    </div>
  );
}
