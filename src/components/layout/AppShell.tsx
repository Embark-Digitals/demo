import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { MobileNavigation } from './MobileNavigation';
import { TopBar } from './TopBar';
import { GuidedTourOverlay } from '../../features/guidedDemo/GuidedTourOverlay';

export function AppShell() {
  return (
    <div className="min-h-screen flex items-center justify-center lg:p-6 xl:p-10">
      <div className="atmosphere" aria-hidden="true" />
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-brand-amber focus:px-4 focus:py-2 focus:text-sm focus:text-white"
      >
        Skip to main content
      </a>

      {/* 
        Responsive layout: 
        Mobile/Tablet: Edge to edge or small margins. 
        Desktop: Floating shell with detached sidebar.
      */}
      <div className="w-full h-full lg:h-[calc(100vh-3rem)] xl:h-[calc(100vh-5rem)] max-w-[1600px] flex gap-6 xl:gap-8 mx-auto">
        <Sidebar />
        
        <div className="flex-1 flex flex-col min-w-0 lg:surface-shell lg:rounded-[2rem] shadow-2xl relative overflow-hidden transition-soft">
          <TopBar />
          <main id="main-content" className="flex-1 min-w-0 overflow-y-auto p-4 md:p-6 lg:p-8 xl:p-10 pb-24 lg:pb-8">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Mobile persistent navigation */}
      <div className="lg:hidden">
        <MobileNavigation />
      </div>

      <GuidedTourOverlay />
    </div>
  );
}
