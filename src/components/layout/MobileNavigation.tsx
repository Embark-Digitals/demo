import { NavLink } from 'react-router-dom';
import { navItems } from './navItems';

/**
 * Persistent mobile navigation: a fixed bottom tab bar with a
 * horizontally scrollable icon row so every module stays reachable
 * on small screens.
 */
export function MobileNavigation() {
  return (
    <nav
      aria-label="Primary"
      className="surface-solid border-t border-white/10 pb-[env(safe-area-inset-bottom)]"
    >
      <ul className="flex gap-1 overflow-x-auto px-2 py-1.5">
        {navItems.map(({ to, label, icon: Icon }) => (
          <li key={to} className="shrink-0">
            <NavLink
              to={to}
              className={({ isActive }) =>
                `transition-soft flex min-w-[68px] flex-col items-center gap-1 rounded-xl px-2 py-1.5 text-[10px] font-medium ${
                  isActive
                    ? 'bg-brand-orange-ambient text-brand-orange-primary'
                    : 'text-text-secondary hover:bg-white/5 hover:text-text-primary'
                }`
              }
            >
              <Icon size={18} aria-hidden="true" />
              <span className="truncate max-w-[64px]">{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
