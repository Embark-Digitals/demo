import { NavLink } from 'react-router-dom';
import { Radar } from 'lucide-react';
import { navItems } from './navItems';

/** Persistent desktop navigation. */
export function Sidebar() {
  return (
    <aside className="glass sticky top-4 hidden h-[calc(100vh-2rem)] w-60 shrink-0 flex-col rounded-panel p-4 lg:flex">
      <div className="mb-6 flex items-center gap-3 px-2 pt-1">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-blue/20 text-brand-blue">
          <Radar size={20} aria-hidden="true" />
        </span>
        <div>
          <p className="text-sm font-semibold leading-tight">Insight 360</p>
          <p className="text-[11px] leading-tight text-text-muted">Intelligence Decision Studio</p>
        </div>
      </div>

      <nav aria-label="Primary" className="flex-1">
        <ul className="space-y-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                className={({ isActive }) =>
                  `transition-soft flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm ${
                    isActive
                      ? 'bg-brand-blue/18 font-medium text-text-primary shadow-glow'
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

      <p className="px-2 pb-1 text-[11px] leading-relaxed text-text-muted">
        Demo build — all data is illustrative and no content is ever published.
      </p>
    </aside>
  );
}
