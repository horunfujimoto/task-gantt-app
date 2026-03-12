import { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

export default function Header() {
  const { user, logout } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const location = useLocation();

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname]);

  // Close menu on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsMenuOpen(false);
      }
    };
    if (isMenuOpen) document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMenuOpen]);

  const getInitials = (name: string) => {
    return name.charAt(0).toUpperCase();
  };

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between h-[60px] px-4 md:px-8 bg-[#f7f8fa] flex-shrink-0">
      {/* Left: spacer */}
      <div />

      {/* Right: actions */}
      {user && (
        <div className="flex items-center gap-2">
          {/* User menu */}
          <div className="relative flex items-center h-full" ref={menuRef}>
            <button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="flex items-center gap-2 bg-transparent border-none cursor-pointer rounded-full hover:opacity-80 transition-opacity p-0"
            >
              <div className="w-9 h-9 rounded-full bg-blue-100 text-blue-600 border border-blue-200 flex items-center justify-center font-bold text-sm select-none">
                {getInitials(user.display_name)}
              </div>
            </button>

            {/* Dropdown */}
            {isMenuOpen && (
              <div className="absolute top-full right-0 mt-2 w-[280px] bg-white border border-gray-200 rounded-xl shadow-[0_4px_20px_rgba(0,0,0,0.1)] z-50 overflow-hidden">
                {/* Header */}
                <div className="px-5 py-4 border-b border-gray-100 bg-white">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 border border-blue-200 flex items-center justify-center font-bold text-sm">
                      {getInitials(user.display_name)}
                    </div>
                    <div className="flex flex-col leading-tight">
                      <span className="font-bold text-[15px] text-gray-900">{user.display_name}</span>
                      <span className="text-xs text-gray-400 mt-0.5">
                        {user.role === 'admin' ? '管理者' : 'メンバー'}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Footer: logout */}
                <div className="border-t border-gray-100 py-2">
                  <button
                    onClick={logout}
                    className="flex items-center gap-3 w-full px-5 py-2.5 text-sm text-gray-800 bg-transparent border-none cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-400">
                      <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                      <polyline points="16,17 21,12 16,7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>ログアウト</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
