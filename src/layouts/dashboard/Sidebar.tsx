import React, { useState, useEffect, useRef, ReactElement } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Store,
  Building2,
  PlusCircle,
  MessageSquare,
  TrendingUp,
  Tag,
  User,
  Users,
  Flag,
  Trophy,
  LayoutDashboard,
  Wallet,
  CheckCheck,
  Settings,
  Heart,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
  ExternalLink,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  Calendar,
  Calculator,
  ArrowRightLeft,
  Search,
  Bell,
  LogOut,
  Compass,
} from 'lucide-react';
import GWLandLogo from '@/components/ui/GWLandLogo';
import { Avatar } from '@/components/ui/Avatar';
import { Tooltip } from '@/components/ui/Tooltip';
import { useAuth } from '@/components/auth/AuthContext';
import { useTheme } from '@/context/ThemeContext';
import { useCurrency } from '@/context/CurrencyContext';
import { useRealtime } from '@/context/RealtimeContext';
import { useFavorites } from '@/components/favorites/FavoritesContext';
import { useCompare } from '@/context/CompareContext';
import * as messagesApi from '@/api/messages';

interface SidebarLinkProps {
  icon: ReactElement;
  label: string;
  to: string;
  isCollapsed: boolean;
  onNavigate?: () => void;
  sectionTitle?: string;
  badge?: string | number;
}

const SidebarLink: React.FC<SidebarLinkProps> = ({
  icon,
  label,
  to,
  isCollapsed,
  onNavigate,
  sectionTitle,
  badge,
}) => {
  const location = useLocation();
  const [targetPath, targetSearch = ''] = to.split('?');
  const currentSearch = location.search.startsWith('?') ? location.search.slice(1) : location.search;

  const isActive = (() => {
    if (targetSearch) {
      return location.pathname === targetPath && currentSearch === targetSearch;
    }
    if (targetPath === '/dashboard' || targetPath === '/account') {
      return location.pathname === targetPath && !currentSearch;
    }
    return location.pathname === targetPath;
  })();

  const content = (
    <Link
      to={to}
      onClick={() => onNavigate?.()}
      className={`
        relative flex items-center ${
          isCollapsed ? 'justify-center px-2 py-2 mx-auto w-10 h-10' : 'gap-2.5 px-3 py-2 mx-1.5'
        }
        rounded-xl transition-all duration-150 text-left group text-xs font-semibold
        ${
          isActive
            ? 'bg-slate-100 dark:bg-slate-800 text-[#0E2038] dark:text-white font-bold shadow-xs'
            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800/60'
        }
      `}
    >
      {isActive && (
        <span
          className={`absolute ${
            isCollapsed ? 'left-0 top-1/2 -translate-y-1/2 h-5 w-1' : 'left-0 top-1/2 -translate-y-1/2 h-4 w-1'
          } rounded-r-full bg-teal-600 dark:bg-teal-400`}
        />
      )}
      <span
        className={`${
          isActive
            ? 'text-teal-600 dark:text-teal-400'
            : 'text-slate-400 group-hover:text-slate-700 dark:group-hover:text-slate-300'
        } flex-shrink-0 transition-transform duration-150 flex items-center justify-center relative`}
      >
        {icon}
        {isCollapsed && badge !== undefined && (
          <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
        )}
      </span>
      {!isCollapsed && (
        <span className="truncate min-w-0 font-bold flex-1">
          {label}
        </span>
      )}
      {!isCollapsed && badge !== undefined && (
        <span className="ml-auto px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200 tabular-nums">
          {badge}
        </span>
      )}
    </Link>
  );

  if (isCollapsed) {
    return (
      <div className="flex justify-center my-0.5">
        <Tooltip
          position="right"
          variant="brand"
          maxWidth="max-w-[200px]"
          content={
            <div className="space-y-0.5">
              <span className="font-bold text-white text-xs">{label}</span>
              {badge !== undefined && (
                <span className="ml-1 text-[10px] bg-rose-500 text-white px-1.5 py-0.2 rounded-full font-bold">
                  {badge}
                </span>
              )}
              {sectionTitle && (
                <span className="block text-[10px] text-[#54B5BB] uppercase tracking-wider font-extrabold">
                  {sectionTitle}
                </span>
              )}
            </div>
          }
        >
          {content}
        </Tooltip>
      </div>
    );
  }

  return content;
};

interface SidebarSectionProps {
  title: string;
  links: {
    icon: ReactElement;
    label: string;
    to: string;
    badge?: string | number;
  }[];
  isCollapsed: boolean;
  onNavigate?: () => void;
}

const SidebarSection: React.FC<SidebarSectionProps> = ({ title, links, isCollapsed, onNavigate }) => (
  <div className="space-y-1 mb-4">
    {!isCollapsed && (
      <h3 className="px-3 text-[10px] font-extrabold text-slate-400 dark:text-slate-400 uppercase tracking-widest mb-1.5">
        {title}
      </h3>
    )}
    <div className="space-y-0.5">
      {links.map((link, idx) => (
        <SidebarLink
          key={idx}
          icon={link.icon}
          label={link.label}
          to={link.to}
          isCollapsed={isCollapsed}
          onNavigate={onNavigate}
          sectionTitle={title}
          badge={link.badge}
        />
      ))}
    </div>
  </div>
);

export interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  isCollapsed?: boolean;
  onToggleCollapse?: () => void;
}

const ROLE_BADGE: Record<string, { label: string; className: string }> = {
  Buyer: {
    label: 'Buyer Hub',
    className: 'bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800/60',
  },
  Seller: {
    label: 'Seller Portal',
    className: 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-800/60',
  },
  Administrator: {
    label: 'Administrator',
    className: 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-white border border-slate-200 dark:border-slate-700',
  },
  SubAdmin: {
    label: 'Sub-Administrator',
    className: 'bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800/60',
  },
};

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  isCollapsed: controlledCollapsed,
  onToggleCollapse,
}) => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { toggleTheme, isDark } = useTheme();
  const { currency, setCurrency } = useCurrency();
  const { notifications, dismissNotification, onInboxUpdated, onNewMessageReceived } = useRealtime();
  const { favoriteIds } = useFavorites();
  const { comparedItems } = useCompare();

  const [searchQuery, setSearchQuery] = useState('');
  const [unreadMessages, setUnreadMessages] = useState<number>(0);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);

  const role = user?.role ?? 'Buyer';

  const toggleCurrency = () => {
    setCurrency(currency === 'RWF' ? 'USD' : 'RWF');
  };

  // Close notifications popover on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Load and sync unread message count across read/send events
  useEffect(() => {
    let cancelled = false;
    const refreshUnread = () => {
      messagesApi
        .getUnreadCount({ silent: true })
        .then((res) => {
          if (!cancelled) setUnreadMessages(Number(res?.unread_count || 0));
        })
        .catch(() => {});
    };

    refreshUnread();
    const handleCustomRefresh = () => refreshUnread();
    window.addEventListener('gw:inbox-updated', handleCustomRefresh);
    const unsubInbox = onInboxUpdated ? onInboxUpdated(refreshUnread) : undefined;
    const unsubMsg = onNewMessageReceived ? onNewMessageReceived(refreshUnread) : undefined;

    return () => {
      cancelled = true;
      window.removeEventListener('gw:inbox-updated', handleCustomRefresh);
      if (unsubInbox) unsubInbox();
      if (unsubMsg) unsubMsg();
    };
  }, [onInboxUpdated, onNewMessageReceived]);

  // Support controlled or local collapse state
  const [internalCollapsed, setInternalCollapsed] = useState<boolean>(() => {
    try {
      const stored = localStorage.getItem('gw_sidebar_collapsed');
      return stored !== null ? JSON.parse(stored) : false;
    } catch {
      return false;
    }
  });

  const isCollapsed = controlledCollapsed !== undefined ? controlledCollapsed : internalCollapsed;

  const handleToggle = () => {
    if (onToggleCollapse) {
      onToggleCollapse();
    } else {
      setInternalCollapsed((prev) => {
        const next = !prev;
        try {
          localStorage.setItem('gw_sidebar_collapsed', JSON.stringify(next));
        } catch {
          /* ignore */
        }
        return next;
      });
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/properties?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchQuery('');
    onClose();
  };

  const handleSignOut = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const isAdmin = role === 'Administrator';
  const isSubAdmin = role === 'SubAdmin';
  const isSeller = role === 'Seller';
  const isBuyer = role === 'Buyer';

  // Navigation Links tailored to roles
  const buyerLinks = [
    {
      section: 'Main',
      links: [
        { icon: <LayoutDashboard size={17} />, label: 'Overview', to: '/dashboard' },
        { icon: <Compass size={17} />, label: 'Browse Parcels', to: '/properties' },
        {
          icon: <Heart size={17} />,
          label: 'Favorites',
          to: '/favorites',
          badge: favoriteIds.size > 0 ? favoriteIds.size : undefined,
        },
        {
          icon: <MessageSquare size={17} />,
          label: 'Messages',
          to: '/messages',
          badge: unreadMessages > 0 ? unreadMessages : undefined,
        },
      ],
    },
    {
      section: 'Buyer Tools',
      links: [
        { icon: <Calendar size={17} />, label: 'Schedule Visit', to: '/dashboard?tool=visit' },
        { icon: <Calculator size={17} />, label: 'Loan Estimator', to: '/dashboard?tool=mortgage' },
        {
          icon: <ArrowRightLeft size={17} />,
          label: 'Compare Plots',
          to: '/dashboard?tool=compare',
          badge: comparedItems.length > 0 ? comparedItems.length : undefined,
        },
      ],
    },
    {
      section: 'Account',
      links: [
        { icon: <User size={17} />, label: 'Account Profile', to: '/account' },
        { icon: <Settings size={17} />, label: 'Settings', to: '/account?tab=appearance' },
      ],
    },
  ];

  const sellerLinks = [
    {
      section: 'Main',
      links: [
        { icon: <Store size={17} />, label: 'Dashboard', to: '/seller/dashboard' },
        { icon: <PlusCircle size={17} />, label: 'Add Property', to: '/dashboard/properties/new' },
      ],
    },
    {
      section: 'Listings',
      links: [
        { icon: <Building2 size={17} />, label: 'My Properties', to: '/seller/properties' },
        { icon: <Compass size={17} />, label: 'Public Parcels', to: '/properties' },
      ],
    },
    {
      section: 'Sales & Growth',
      links: [
        {
          icon: <MessageSquare size={17} />,
          label: 'Buyer Inquiries',
          to: '/seller/inquiries',
          badge: unreadMessages > 0 ? unreadMessages : undefined,
        },
        { icon: <TrendingUp size={17} />, label: 'Top Performing', to: '/seller/top-performing' },
        { icon: <Tag size={17} />, label: 'Pricing Plans', to: '/seller/pricing' },
      ],
    },
    {
      section: 'Account',
      links: [{ icon: <User size={17} />, label: 'Account Profile', to: '/account' }],
    },
  ];

  const adminLinks = [
    {
      section: 'Analytics & Users',
      links: [
        { icon: <LayoutDashboard size={17} />, label: 'Dashboard', to: '/admin/dashboard' },
        { icon: <Users size={17} />, label: 'User Management', to: '/admin/users' },
        { icon: <Flag size={17} />, label: 'Reported Content', to: '/admin/reported-content' },
        { icon: <Trophy size={17} />, label: 'Top Agents', to: '/admin/top-agents' },
        { icon: <MessageSquare size={17} />, label: 'Messages', to: '/admin/messages' },
      ],
    },
    {
      section: 'Platform Inventory',
      links: [
        { icon: <Building2 size={17} />, label: 'All Properties', to: '/admin/properties' },
        { icon: <Wallet size={17} />, label: 'Revenue & Plans', to: '/admin/revenue' },
        { icon: <CheckCheck size={17} />, label: 'Audit Trail', to: '/admin/audit-logs' },
      ],
    },
    {
      section: 'System',
      links: [
        { icon: <Settings size={17} />, label: 'Settings & Config', to: '/admin/settings' },
        { icon: <User size={17} />, label: 'Account Profile', to: '/account' },
      ],
    },
  ];

  const subAdminLinks = [
    {
      section: 'Management',
      links: [
        { icon: <LayoutDashboard size={17} />, label: 'Dashboard', to: '/admin/sub-dashboard' },
        { icon: <Users size={17} />, label: 'User Management', to: '/admin/users' },
        { icon: <Flag size={17} />, label: 'Reported Content', to: '/admin/reported-content' },
        { icon: <Trophy size={17} />, label: 'Top Agents', to: '/admin/top-agents' },
        { icon: <MessageSquare size={17} />, label: 'Messages', to: '/admin/messages' },
      ],
    },
    {
      section: 'Data',
      links: [
        { icon: <Building2 size={17} />, label: 'Properties', to: '/admin/properties' },
        { icon: <CheckCheck size={17} />, label: 'Audit Trail', to: '/admin/audit-logs' },
      ],
    },
    {
      section: 'Account',
      links: [{ icon: <User size={17} />, label: 'Account Profile', to: '/account' }],
    },
  ];

  const getLinksForRole = () => {
    if (isSeller) return sellerLinks;
    if (isAdmin) return adminLinks;
    if (isSubAdmin) return subAdminLinks;
    if (isBuyer) return buyerLinks;
    return [];
  };

  const links = getLinksForRole();
  const badge = ROLE_BADGE[role];
  const notifCount = notifications.length;

  return (
    <>
      {/* Mobile Backdrop */}
      <div
        onClick={onClose}
        className={`fixed inset-0 bg-slate-950/60 backdrop-blur-md z-40 lg:hidden transition-opacity duration-300 ${
          isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* The Single Unified Sidebar */}
      <aside
        className={`
        fixed inset-y-0 left-0 z-50 bg-white/98 dark:bg-slate-900/98 backdrop-blur-2xl border-r border-slate-200/80 dark:border-slate-800 flex flex-col justify-between h-full
        transition-all duration-300 ease-in-out
        lg:relative lg:translate-x-0 lg:z-0 flex-shrink-0 shadow-xl lg:shadow-none
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        ${isCollapsed ? 'lg:w-20 w-64' : 'w-64'}
      `}
      >
        <div className="flex flex-col h-full min-h-0">
          {/* 1. Header / Logo + Collapse Toggle */}
          <div
            className={`p-3.5 flex items-center ${
              isCollapsed ? 'justify-center' : 'justify-between'
            } gap-2 flex-shrink-0 border-b border-slate-100 dark:border-slate-800/80 mb-2`}
          >
            <Link to="/" className="flex items-center gap-2.5 min-w-0 group" title="GW Land Home">
              <GWLandLogo className="h-8 w-auto flex-shrink-0 group-hover:scale-105 transition-transform" />
              {!isCollapsed && (
                <span className="text-lg font-black tracking-tight text-slate-900 dark:text-white truncate">
                  GW<span className="gradient-text-brand ml-0.5">LAND</span>
                </span>
              )}
            </Link>

            {/* Collapse toggle on Desktop */}
            <div className="hidden lg:flex items-center">
              <Tooltip
                position="right"
                variant="dark"
                content={isCollapsed ? 'Expand Sidebar (Full View)' : 'Collapse Sidebar (Icon View)'}
              >
                <button
                  type="button"
                  onClick={handleToggle}
                  aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                  className="p-1.5 text-slate-400 hover:text-brand-primary dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-all cursor-pointer"
                >
                  {isCollapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
                </button>
              </Tooltip>
            </div>

            {/* Mobile close button */}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl lg:hidden flex-shrink-0 cursor-pointer"
              aria-label="Close menu"
            >
              <X size={18} />
            </button>
          </div>

          {/* 2. Role Portal Badge */}
          {badge && (
            <div className={`px-3 pb-2 pt-0.5 ${isCollapsed ? 'flex justify-center' : ''}`}>
              {isCollapsed ? (
                <Tooltip position="right" variant="brand" content={`Active Portal: ${badge.label}`}>
                  <span
                    className={`w-3 h-3 rounded-full flex items-center justify-center cursor-help ${
                      role === 'Administrator' ? 'bg-[#1B395F]' : 'bg-[#54B5BB]'
                    } ring-2 ring-white dark:ring-slate-900`}
                  />
                </Tooltip>
              ) : (
                <span
                  className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-extrabold ${badge.className}`}
                >
                  {badge.label}
                </span>
              )}
            </div>
          )}

          {/* 3. Global Quick Search */}
          <div className="px-2.5 mb-2">
            {isCollapsed ? (
              <div className="flex justify-center">
                <Tooltip position="right" variant="brand" content="Search Land Parcels (Click to expand)">
                  <button
                    type="button"
                    onClick={handleToggle}
                    className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-500 hover:text-[#1B395F] dark:hover:text-[#54B5BB] flex items-center justify-center transition-colors"
                  >
                    <Search size={16} />
                  </button>
                </Tooltip>
              </div>
            ) : (
              <form onSubmit={handleSearch} className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search verified land..."
                  className="w-full pl-8 pr-3 py-2 rounded-2xl bg-slate-100/90 dark:bg-slate-800/80 border border-slate-200/60 dark:border-slate-700/60 text-xs font-semibold text-slate-800 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#54B5BB]"
                />
              </form>
            )}
          </div>

          {/* 4. Action Button (Add Land or Browse) */}
          <div className="px-2 mb-2">
            {isSeller || isAdmin ? (
              isCollapsed ? (
                <div className="flex justify-center mb-1">
                  <Tooltip position="right" variant="brand" content="Add Land Parcel">
                    <Link
                      to="/dashboard/properties/new"
                      className="w-10 h-10 flex items-center justify-center rounded-2xl bg-gradient-to-r from-[#1B395F] to-[#54B5BB] text-white shadow-xs hover:opacity-95 transition-opacity"
                    >
                      <PlusCircle size={18} />
                    </Link>
                  </Tooltip>
                </div>
              ) : (
                <Link
                  to="/dashboard/properties/new"
                  className="w-full mb-1.5 flex items-center justify-center gap-2 py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#1B395F] to-[#54B5BB] text-white font-bold text-xs shadow-xs hover:opacity-95 transition-all"
                >
                  <PlusCircle size={15} />
                  <span>Add Land Parcel</span>
                </Link>
              )
            ) : (
              isCollapsed ? (
                <div className="flex justify-center mb-1">
                  <Tooltip position="right" variant="brand" content="Browse Parcels on Map">
                    <Link
                      to="/properties"
                      className="w-10 h-10 flex items-center justify-center rounded-2xl bg-gradient-to-r from-[#1B395F] to-[#54B5BB] text-white shadow-xs hover:opacity-95 transition-opacity"
                    >
                      <Compass size={18} />
                    </Link>
                  </Tooltip>
                </div>
              ) : (
                <Link
                  to="/properties"
                  className="w-full mb-1.5 flex items-center justify-center gap-2 py-2 px-3 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800 text-[#1B395F] dark:text-teal-300 font-bold text-xs hover:bg-teal-100/70 transition-all"
                >
                  <Compass size={15} className="text-[#54B5BB]" />
                  <span>Explore Rwanda Map</span>
                </Link>
              )
            )}
          </div>

          {/* 5. Utility Bar: Currency, Theme, Notifications & Marketplace */}
          <div className="px-2 mb-2 relative" ref={notifRef}>
            {isCollapsed ? (
              <div className="flex flex-col items-center gap-1.5 py-1">
                <Tooltip position="right" variant="brand" content={`Currency: ${currency} (Switch)`}>
                  <button
                    type="button"
                    onClick={toggleCurrency}
                    className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    {currency === 'RWF' ? 'RWF' : '$'}
                  </button>
                </Tooltip>

                <Tooltip position="right" variant="brand" content={isDark ? 'Switch to Light' : 'Switch to Dark'}>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    {isDark ? <Sun size={14} className="text-amber-400" /> : <Moon size={14} />}
                  </button>
                </Tooltip>

                <Tooltip position="right" variant="brand" content="Notifications">
                  <button
                    type="button"
                    onClick={() => setIsNotifOpen((v) => !v)}
                    className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors relative"
                  >
                    <Bell size={14} />
                    {notifCount > 0 && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-rose-500" />
                    )}
                  </button>
                </Tooltip>

                <Tooltip position="right" variant="brand" content="Open Public Marketplace">
                  <Link
                    to="/"
                    target="_blank"
                    className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
                  >
                    <ExternalLink size={14} />
                  </Link>
                </Tooltip>
              </div>
            ) : (
              <div className="p-1.5 bg-slate-100/80 dark:bg-slate-800/80 rounded-2xl flex items-center justify-between gap-1 text-xs">
                {/* Currency Switcher */}
                <button
                  type="button"
                  onClick={toggleCurrency}
                  className="flex-1 py-1 px-2 rounded-xl text-center font-bold text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-700 transition-colors shadow-xs"
                  title="Switch Currency (RWF / USD)"
                >
                  {currency}
                </button>

                {/* Theme Toggle */}
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors shadow-xs"
                  title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                >
                  {isDark ? <Sun size={15} className="text-amber-400" /> : <Moon size={15} className="text-slate-600" />}
                </button>

                {/* Notifications Bell */}
                <button
                  type="button"
                  onClick={() => setIsNotifOpen((v) => !v)}
                  className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors shadow-xs relative cursor-pointer"
                  title="View Notifications"
                >
                  <Bell size={15} />
                  {notifCount > 0 && (
                    <span className="absolute 1 top-0.5 right-0.5 min-w-[14px] h-[14px] px-0.5 rounded-full bg-rose-500 text-white text-[9px] font-extrabold flex items-center justify-center">
                      {notifCount}
                    </span>
                  )}
                </button>

                {/* Public Site Link */}
                <Link
                  to="/"
                  target="_blank"
                  className="p-1.5 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-700 transition-colors shadow-xs"
                  title="Browse Public Marketplace"
                >
                  <ExternalLink size={15} />
                </Link>
              </div>
            )}

            {/* Interactive Notifications Popover */}
            {isNotifOpen && (
              <div
                className={`absolute ${
                  isCollapsed ? 'left-full top-0 ml-2' : 'left-0 top-full mt-2'
                } w-72 sm:w-80 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-2xl p-3 z-50 overflow-hidden animate-in fade-in duration-200`}
              >
                <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-1.5">
                    <Bell size={14} className="text-[#54B5BB]" />
                    <span className="text-xs font-bold text-slate-800 dark:text-white">
                      Notifications
                    </span>
                  </div>
                  <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {notifCount} new
                  </span>
                </div>

                <div className="py-2 space-y-2 max-h-56 overflow-y-auto custom-scrollbar">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-slate-400">
                      No unread alerts at the moment.
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className="p-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700 text-xs space-y-1 relative"
                      >
                        <button
                          onClick={() => dismissNotification(n.id)}
                          className="absolute top-1.5 right-1.5 text-slate-400 hover:text-slate-600"
                        >
                          <X size={12} />
                        </button>
                        <p className="font-bold text-slate-800 dark:text-white pr-4">
                          {n.listing_title || 'System Notification'}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {'buyer_name' in n && n.buyer_name
                            ? `From: ${n.buyer_name}`
                            : 'snippet' in n
                              ? n.snippet
                              : `Price updated to ${n.new_price_display}`}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* 6. Navigation Sections */}
          <div className="px-2 space-y-2 overflow-y-auto flex-1 custom-scrollbar pb-3 pt-1">
            {links.map((section, index) => (
              <SidebarSection
                key={index}
                title={section.section}
                links={section.links}
                isCollapsed={isCollapsed}
                onNavigate={onClose}
              />
            ))}
          </div>

          {/* 7. Unified User Profile & Sign Out Footer */}
          <div className="border-t border-slate-200/80 dark:border-slate-800 p-2 shrink-0">
            {isCollapsed ? (
              <div className="flex flex-col items-center gap-2 py-1">
                <Tooltip
                  position="right"
                  variant="brand"
                  content={
                    <div className="space-y-1 text-left">
                      <p className="font-bold text-white text-xs">
                        {user?.fullName || 'Development Account'}
                      </p>
                      <p className="text-[11px] text-slate-300">
                        {user?.email || 'No email configured'}
                      </p>
                      <span className="inline-block px-2 py-0.5 rounded-md bg-white/15 text-[10px] font-semibold text-teal-300">
                        {badge?.label || role}
                      </span>
                    </div>
                  }
                >
                  <div className="relative p-1">
                    <Avatar src={user?.photoUrl} name={user?.fullName || 'Development Account'} size="sm" />
                    <span className="absolute bottom-1 right-1 w-2 h-2 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                  </div>
                </Tooltip>

                <Tooltip position="right" variant="dark" content="Sign Out">
                  <button
                    onClick={handleSignOut}
                    className="p-2 text-rose-500 hover:text-rose-700 dark:hover:text-rose-400 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                  >
                    <LogOut size={16} />
                  </button>
                </Tooltip>

                <Tooltip position="right" variant="dark" content="Expand Sidebar">
                  <button
                    onClick={handleToggle}
                    className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  >
                    <ChevronRight size={15} />
                  </button>
                </Tooltip>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="p-2 rounded-2xl flex items-center gap-2.5 bg-slate-50/70 dark:bg-slate-800/40">
                  <div className="relative flex-shrink-0">
                    <Avatar src={user?.photoUrl} name={user?.fullName || 'Development Account'} size="sm" />
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                  </div>
                  <div className="overflow-hidden min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-xs font-bold text-slate-800 dark:text-white truncate">
                        {user?.fullName || 'Development Account'}
                      </h4>
                      {user?.email?.endsWith('@test.com') && (
                        <span className="px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/60 text-[9px] font-extrabold text-amber-700 dark:text-amber-300 shrink-0">
                          DEV
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                      {user?.email || 'Account pending verification'}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between px-1 pt-1 border-t border-slate-100 dark:border-slate-800/80">
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 px-2 py-1 text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-xl transition-colors cursor-pointer"
                  >
                    <LogOut size={13} />
                    <span>Sign Out</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleToggle}
                    className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-bold text-slate-500 dark:text-slate-400 hover:text-brand-primary dark:hover:text-[#54B5BB] rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    <ChevronLeft size={13} /> Collapse
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
