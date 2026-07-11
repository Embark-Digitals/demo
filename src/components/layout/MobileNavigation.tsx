import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, Radar, X } from 'lucide-react';
import { navItems } from './navItems';

/** Accessible mobile navigation: toggle button + slide-down sheet. */
export function MobileNavigation() {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on navigation and on Escape.
  useEffect(() => setOpen(false), [location.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className="lg:hidden">
      <div className="glass flex items-center justify-between rounded-panel px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-blue/20 text-brand-blue">
            <Radar size={17} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-semibold leading-tight">Insight 360</p>
            <p className="text-[10px] leading-tight text-text-muted">
              Intelligence Decision Studio
            </p>
          </div>
        </div>
        <button
          type="button"
          aria-expanded={open}
          aria-controls="mobile-nav-panel"
          aria-label={open ? 'Close navigation' : 'Open navigation'}
          onClick={() => setOpen((o) => !o)}
          className="transition-soft rounded-xl border border-white/15 bg-white/6 p-2 text-text-primary hover:bg-white/12"
        >
          {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-nav-panel"
          ref={panelRef}
          aria-label="Primary"
          className="glass rise-in mt-2 rounded-panel p-3"
        >
          <ul className="space-y-1">
            {navItems.map(({ to, label, icon: Icon }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  className={({ isActive }) =>
                    `transition-soft flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                      isActive
                        ? 'bg-brand-blue/18 font-medium text-text-primary'
                        : 'text-text-secondary hover:bg-white/6 hover:text-text-primary'
                    }`
                  }
                >
                  <Icon size={17} aria-hidden="true" />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </div>
  );
}
