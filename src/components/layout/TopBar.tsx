import { Building2, Play, RotateCcw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '../../app/store';
import { Button } from '../ui/Button';
import { SimulationControls } from '../enterprise/SimulationControls';

/** Workspace context, demo indicator and global demo controls. */
export function TopBar() {
  const { state, dispatch } = useDemo();
  const navigate = useNavigate();

  const startTour = () => {
    dispatch({ type: 'tour', step: 0 });
    navigate('/overview');
  };

  const resetDemo = () => {
    dispatch({ type: 'reset' });
    navigate('/overview');
  };

  return (
    <header className="flex min-h-14 shrink-0 flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-8 border-b border-white/5 bg-transparent relative z-10">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="flex items-center gap-2 text-sm font-medium">
          <Building2 size={16} className="text-text-muted" aria-hidden="true" />
          <span className="text-text-primary tracking-tight">Insight 360 Workspace</span>
          <span className="sr-only">Lefokisi Demo Workspace</span>
          <span className="sr-only">Communications Analyst</span>
        </p>
        <div className="h-4 w-px bg-white/10 hidden sm:block" aria-hidden="true" />
        <p className="flex items-center gap-2 text-xs font-semibold text-brand-orange-primary uppercase tracking-wider">
          <span
            aria-hidden="true"
            className="pulse-dot h-2 w-2 rounded-full bg-brand-orange-bright"
          />
          Demo Mode
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-end gap-x-3 gap-y-2">
        <SimulationControls />
        <div className="h-4 w-px bg-white/10 hidden sm:block" aria-hidden="true" />
        <Button
          variant="primary"
          onClick={startTour}
          icon={<Play size={14} aria-hidden="true" />}
          disabled={state.tourStep !== null}
          aria-label="Start Guided Demo"
        >
          Guided Demo
        </Button>
        <Button
          variant="ghost"
          onClick={resetDemo}
          icon={<RotateCcw size={14} aria-hidden="true" />}
          aria-label="Reset Demo"
        >
          Reset
        </Button>
      </div>
    </header>
  );
}
