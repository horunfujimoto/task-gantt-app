import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  {
    label: '入力',
    path: '/',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 20h9" /><path d="M16.5 3.5a2.12 2.12 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
      </svg>
    ),
  },
  {
    label: 'チーム',
    path: '/team',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 00-3-3.87" /><path d="M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
    adminOnly: true,
  },
  {
    label: '週次比較',
    path: '/team/weekly',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="18" height="18" rx="2" /><path d="M3 9h18" /><path d="M9 21V9" />
      </svg>
    ),
    adminOnly: true,
  },
  {
    label: '入力状況',
    path: '/team/input-status',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
      </svg>
    ),
    adminOnly: true,
  },
  {
    label: '作業マスタ',
    path: '/admin/task-masters',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="2" y="7" width="20" height="14" rx="2" /><path d="M16 21V5a2 2 0 00-2-2h-4a2 2 0 00-2 2v16" />
      </svg>
    ),
    adminOnly: true,
  },
  {
    label: 'ユーザー管理',
    path: '/admin/users',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" /><circle cx="12" cy="7" r="4" />
      </svg>
    ),
    adminOnly: true,
  },
  {
    label: 'グループ管理',
    path: '/admin/groups',
    icon: (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z" />
      </svg>
    ),
    adminOnly: true,
  },
];

interface SidebarProps {
  isCollapsed: boolean;
  isMobileOpen: boolean;
  onToggle: () => void;
  onCloseMobile: () => void;
}

export default function Sidebar({ isCollapsed, isMobileOpen, onToggle, onCloseMobile }: SidebarProps) {
  const { user } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  const visibleItems = navItems.filter(
    (item) => !item.adminOnly || user?.role === 'admin'
  );

  const handleItemClick = () => {
    if (window.innerWidth <= 768) {
      onCloseMobile();
    }
  };

  const sidebarWidth = isCollapsed ? 'w-[68px] min-w-[68px]' : 'w-[200px] min-w-[200px]';

  return (
    <aside
      className={`
        ${sidebarWidth}
        bg-white flex flex-col h-screen sticky top-0 shadow-[4px_0_20px_rgba(0,0,0,0.05)]
        transition-all duration-300 ease-in-out overflow-hidden select-none z-40
        max-md:fixed max-md:inset-y-0 max-md:left-0 max-md:w-full max-md:min-w-full max-md:z-50
        ${isMobileOpen ? 'max-md:translate-x-0' : 'max-md:-translate-x-full'}
      `}
    >
      {/* Mobile header */}
      <div className="hidden max-md:flex items-center justify-between px-6 py-4 mb-2">
        <Link to="/" className="flex items-center gap-3 no-underline">
          <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center font-black text-sm">
            W
          </div>
          <span className="font-extrabold text-blue-600 text-lg">WorkLog</span>
        </Link>
        <button
          onClick={onCloseMobile}
          className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center text-gray-500 hover:bg-gray-100"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>

      {/* Brand (PC) */}
      <div className="h-16 px-[18px] flex items-center flex-shrink-0 overflow-hidden max-md:hidden">
        <Link to="/" className="flex items-center gap-4 no-underline">
          <div className="w-8 h-8 bg-blue-600 text-white rounded-lg flex items-center justify-center font-black text-sm flex-shrink-0">
            W
          </div>
          {!isCollapsed && (
            <span className="font-extrabold text-blue-600 text-base whitespace-nowrap">
              WorkLog
            </span>
          )}
        </Link>
      </div>

      {/* Menu */}
      <ul className="flex-grow list-none p-0 m-0">
        {visibleItems.map((item) => (
          <li key={item.path} className="relative">
            <Link
              to={item.path}
              onClick={handleItemClick}
              title={isCollapsed ? item.label : undefined}
              className={`
                flex items-center gap-3 h-14 px-6 no-underline text-sm font-medium
                transition-colors duration-200
                ${isCollapsed ? 'max-md:gap-5 md:justify-center md:gap-0 md:px-0' : ''}
                ${
                  isActive(item.path)
                    ? 'bg-blue-50 text-blue-600 font-bold'
                    : 'text-gray-600 hover:bg-gray-50'
                }
              `}
            >
              <span className={`flex items-center justify-center w-5 flex-shrink-0 ${
                isActive(item.path) ? 'text-blue-600' : 'text-gray-400'
              }`}>
                {item.icon}
              </span>
              <span className={`whitespace-nowrap overflow-hidden text-ellipsis ${isCollapsed ? 'md:hidden' : ''}`}>
                {item.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      {/* Toggle button (PC only) */}
      <div
        onClick={onToggle}
        className="hidden md:flex items-center justify-end h-16 px-3 mt-auto cursor-pointer hover:bg-gray-50 flex-shrink-0"
      >
        <button className="w-10 h-10 flex items-center justify-center text-gray-400 hover:text-blue-600 transition-colors">
          {isCollapsed ? (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 12h18M3 6h18M3 18h18" />
            </svg>
          ) : (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M18 6L6 18M6 6l12 12" />
            </svg>
          )}
        </button>
      </div>
    </aside>
  );
}
