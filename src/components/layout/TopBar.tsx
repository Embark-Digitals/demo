import { Building2, Play, RotateCcw, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useDemo } from '../../app/store';
import { Button } from '../ui/Button';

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
    <header className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 sm:px-8 border-b border-white/5 relative z-10">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        <p className="flex items-center gap-2 text-sm">
          <Building2 size={15} className="text-brand-teal" aria-hidden="true" />
          <span className="text-text-muted">Workspace</span>
          <span className="font-medium">Lefokisi Demo Workspace</span>
        </p>
        <p className="flex items-center gap-2 text-sm">
          <UserRound size={15} className="text-brand-purple" aria-hidden="true" />
          <span className="text-text-muted">Role</span>
          <span className="font-medium">Communications Analyst</span>
        </p>
        <p className="flex items-center gap-2 text-xs font-medium text-brand-amber">
          <span aria-hidden="true" className="pulse-dot h-2 w-2 rounded-full bg-brand-amber" />
          Demo data
        </p>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="primary"
          onClick={startTour}
          icon={<Play size={14} aria-hidden="true" />}
          disabled={state.tourStep !== null}
        >
          Start Guided Demo
        </Button>
        <Button variant="ghost" onClick={resetDemo} icon={<RotateCcw size={14} aria-hidden="true" />}>
          Reset Demo
        </Button>
      </div>
    </header>
  );
}
