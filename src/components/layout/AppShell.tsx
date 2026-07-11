import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileNavigation } from './MobileNavigation';
import { TopBar } from './TopBar';
import { GuidedTourOverlay } from '../../features/guidedDemo/GuidedTourOverlay';

export function AppShell() {
  return (
    <div className="min-h-screen">
      <div className="atmosphere" aria-hidden="true" />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand-blue focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex max-w-[1440px] gap-4 p-3 sm:p-4">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col gap-4">
          <MobileNavigation />
          <TopBar />
          <main id="main-content" className="min-w-0 flex-1 pb-24">
            <Outlet />
          </main>
        </div>
      </div>

      <GuidedTourOverlay />
    </div>
  );
}
