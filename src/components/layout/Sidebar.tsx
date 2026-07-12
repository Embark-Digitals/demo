import { NavLink } from 'react-router-dom';
import { Radar } from 'lucide-react';
import { navItems } from './navItems';

/**
 * Persistent desktop navigation.
 * Rebuilt as a compact, integrated rail on the left side of the product shell.
 */
export function Sidebar() {
  return (
    <aside className="hidden w-[88px] shrink-0 flex-col items-center py-8 lg:flex border-r border-white/5 bg-ink-950/40 relative z-10">
      <div className="mb-10 flex flex-col items-center gap-3">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-orange-ambient text-brand-orange-primary shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_0_20px_rgba(234,88,12,0.1)]">
          <Radar size={26} aria-hidden="true" />
        </span>
      </div>

      <nav aria-label="Primary" className="flex-1 w-full px-2 overflow-y-auto min-h-0">
        <ul className="space-y-2 w-full flex flex-col items-center pb-4">
          {navItems.map(({ to, label, icon: Icon }) => (
            <li key={to} className="relative group flex justify-center w-full">
              <NavLink
                to={to}
                aria-label={label}
                className={({ isActive }) =>
                  `transition-soft flex h-12 w-12 items-center justify-center rounded-xl ${
                    isActive
                      ? 'bg-brand-orange-ambient text-brand-orange-primary shadow-[inset_0_1px_1px_rgba(255,255,255,0.1),0_4px_12px_rgba(0,0,0,0.5)] border border-brand-orange-primary/20'
                      : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
                  }`
                }
              >
                <Icon size={22} aria-hidden="true" />
              </NavLink>

              {/* Tooltip */}
              <div className="absolute left-16 top-1/2 -translate-y-1/2 rounded-md bg-surface-solid px-3 py-1.5 text-xs font-medium text-text-primary opacity-0 shadow-xl transition-opacity group-hover:opacity-100 pointer-events-none whitespace-nowrap border border-white/10 z-50">
                {label}
              </div>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
