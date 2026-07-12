import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileNavigation } from './MobileNavigation';
import { TopBar } from './TopBar';
import { GuidedTourOverlay } from '../../features/guidedDemo/GuidedTourOverlay';

export function AppShell() {
  return (
    <div className="min-h-screen flex items-center justify-center lg:p-4 xl:p-8">
      <div className="atmosphere" aria-hidden="true" />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand-orange-primary focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to main content
      </a>

      {/* 
        Responsive layout: 
        Mobile/Tablet: Edge to edge.
        Desktop: Single bounded floating shell containing both nav and content.
      */}
      <div className="w-full h-full lg:h-[calc(100vh-2rem)] xl:h-[calc(100vh-4rem)] max-w-[1440px] flex mx-auto lg:surface-shell lg:rounded-[2rem] shadow-diffused relative overflow-hidden transition-soft border-white/5">
        {/* Desktop Sidebar Integrated */}
        <Sidebar />

        <div className="flex-1 flex flex-col min-w-0 relative h-full bg-ink-950/20">
          <TopBar />
          <main
            id="main-content"
            className="flex-1 min-w-0 overflow-y-auto p-4 md:p-6 lg:p-8 pb-24 lg:pb-8"
          >
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile persistent navigation — fixed bottom bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-40">
        <MobileNavigation />
      </div>

      <GuidedTourOverlay />
    </div>
  );
}
