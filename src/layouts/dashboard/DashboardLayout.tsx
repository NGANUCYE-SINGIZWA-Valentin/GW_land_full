import React, { useState, useEffect, useRef, createContext, useContext } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { Sidebar } from './Sidebar';
import { ImpersonationBanner } from './ImpersonationBanner';
import { BreadcrumbNav } from '@/components/navigation/BreadcrumbNav';
import GWLandLogo from '@/components/ui/GWLandLogo';

interface DashboardLayoutContextType {
  sidebarOpen: boolean;
  setSidebarOpen: React.Dispatch<React.SetStateAction<boolean>>;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: React.Dispatch<React.SetStateAction<boolean>>;
  toggleSidebarCollapse: () => void;
}

const DashboardLayoutContext = createContext<DashboardLayoutContextType>({
  sidebarOpen: false,
  setSidebarOpen: () => {},
  sidebarCollapsed: false,
  setSidebarCollapsed: () => {},
  toggleSidebarCollapse: () => {},
});

export const useDashboardLayout = () => useContext(DashboardLayoutContext);

export const DashboardLayout: React.FC = () => {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  // Initialize sidebar collapsed state from localStorage or auto-collapse for smaller screens (md/lg)
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('gw_sidebar_collapsed');
      if (stored !== null) return JSON.parse(stored);
      // Auto-collapse on medium/smaller desktop screens to maximize table real-estate
      if (typeof window !== 'undefined' && window.innerWidth < 1280) {
        return true;
      }
      return false;
    } catch {
      return false;
    }
  });

  // Save preference
  const toggleSidebarCollapse = () => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('gw_sidebar_collapsed', JSON.stringify(next));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  // Reset internal scroll position when navigating between dashboard pages
  useEffect(() => {
    mainRef.current?.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  // Listen to screen resizes to auto-collapse on smaller viewport widths if no explicit preference
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 1024) {
        // Mobile/tablet: reset mobile drawer if open
        setSidebarOpen(false);
      }
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <DashboardLayoutContext.Provider
      value={{
        sidebarOpen,
        setSidebarOpen,
        sidebarCollapsed,
        setSidebarCollapsed,
        toggleSidebarCollapse,
      }}
    >
      <div className="flex h-screen h-[100dvh] min-h-0 w-full max-w-[100vw] bg-brand-bg dark:bg-slate-950 text-slate-800 dark:text-slate-100 font-sans antialiased overflow-hidden transition-colors duration-200">
        {/* Collapsible Sidebar */}
        <Sidebar
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          isCollapsed={sidebarCollapsed}
          onToggleCollapse={toggleSidebarCollapse}
        />

        {/* Main Content Area */}
        <div className="flex flex-col flex-1 min-w-0 h-full overflow-hidden">
          <ImpersonationBanner />

          {/* Minimal Mobile Header (Only visible on mobile screens where sidebar is hidden) */}
          <div className="lg:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shrink-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="p-2 -ml-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
              aria-label="Open sidebar"
            >
              <Menu size={22} />
            </button>
            <Link to="/" className="flex items-center gap-2">
              <GWLandLogo className="h-7 w-auto" />
              <span className="text-base font-black text-[#1B395F] dark:text-white">
                GW<span className="text-[#54B5BB]">LAND</span>
              </span>
            </Link>
            <div className="w-8" />
          </div>

          <main ref={mainRef} className="flex-1 overflow-y-auto overflow-x-hidden bg-brand-bg dark:bg-slate-950 min-w-0 w-full transition-colors duration-200">
            <div className="w-full min-w-0 max-w-7xl mx-auto px-3 sm:px-5 lg:px-8 py-4 sm:py-5 lg:py-6">
              <BreadcrumbNav className="mb-3 sm:mb-4 px-1" />
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </DashboardLayoutContext.Provider>
  );
};

export default DashboardLayout;
