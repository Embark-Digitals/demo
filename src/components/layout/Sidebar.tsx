import { NavLink } from 'react-router-dom';
import { Radar } from 'lucide-react';
import { navItems } from './navItems';

/** 
 * Persistent desktop navigation. 
 * Rebuilt as a compact floating pill mimicking the premium reference design. 
 */
export function Sidebar() {
  return (
    <aside className="surface-shell sticky top-4 hidden h-[calc(100vh-2rem)] w-16 shrink-0 flex-col items-center rounded-3xl py-6 lg:flex">
      <div className="mb-8 flex flex-col items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-brand-amber/20 text-brand-amber shadow-glow">
          <Radar size={22} aria-hidden="true" />
        </span>
      </div>

      <nav aria-label="Primary" className="flex-1 w-full px-2">
        <ul className="space-y-4 w-full flex flex-col items-center">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to} className="relative group flex justify-center w-full">
              <NavLink
                to={to}
                aria-label={label}
                className={({ isActive }) =>
                  `transition-soft flex h-10 w-10 items-center justify-center rounded-xl ${
                    isActive
                      ? 'bg-brand-amber/20 text-brand-amber shadow-[inset_0_0_0_1px_rgba(245,158,11,0.3)]'
                      : 'text-text-secondary hover:bg-white/10 hover:text-text-primary'
                  }`
                }
              >
                <Icon size={20} aria-hidden="true" />
              </NavLink>
              
              {/* Tooltip */}
              <div className="absolute left-14 top-1/2 -translate-y-1/2 rounded-md bg-surface-solid px-3 py-1.5 text-xs font-medium text-text-primary opacity-0 shadow-xl transition-opacity group-hover:opacity-100 pointer-events-none whitespace-nowrap border border-white/10 z-50">
                {label}
              </div>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
