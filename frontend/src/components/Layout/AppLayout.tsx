import { useState, useEffect, type ReactNode } from 'react';
import { Outlet } from 'react-router-dom';
import Header from './Header';
import Sidebar from './Sidebar';

interface AppLayoutProps {
  children?: ReactNode;
}

export default function AppLayout({ children }: AppLayoutProps) {
  const [isCollapsed, setIsCollapsed] = useState(() => {
    return localStorage.getItem('sidebar-collapsed') === 'true';
  });
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('sidebar-collapsed', String(isCollapsed));
  }, [isCollapsed]);

  const toggleSidebar = () => setIsCollapsed((prev) => !prev);
  const closeMobile = () => setIsMobileOpen(false);

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Mobile backdrop */}
      {isMobileOpen && (
        <div
          className="fixed inset-0 bg-black/30 z-40 md:hidden"
          onClick={closeMobile}
        />
      )}

      {/* Mobile hamburger */}
      <button
        className="fixed top-4 right-4 z-50 md:hidden w-12 h-12 rounded-full bg-blue-600 text-white shadow-lg flex items-center justify-center"
        onClick={() => setIsMobileOpen(true)}
        style={{ display: isMobileOpen ? 'none' : undefined }}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M3 12h18M3 6h18M3 18h18" />
        </svg>
      </button>

      <Sidebar
        isCollapsed={isCollapsed}
        isMobileOpen={isMobileOpen}
        onToggle={toggleSidebar}
        onCloseMobile={closeMobile}
      />

      <div className="flex flex-col flex-grow min-h-screen w-full">
        <Header />
        <main className="flex-grow p-4 md:p-6 w-full">
          {children || <Outlet />}
        </main>
        <footer className="text-center py-3 text-gray-400 text-sm">
          © 2026 WorkLog
        </footer>
      </div>
    </div>
  );
}
