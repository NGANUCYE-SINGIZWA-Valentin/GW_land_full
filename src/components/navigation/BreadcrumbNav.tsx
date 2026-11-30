import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home, MoreHorizontal } from 'lucide-react';
import { useAuth, ROLE_REDIRECTS } from '@/components/auth/AuthContext';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
  onClick?: () => void;
}

interface BreadcrumbNavProps {
  items?: BreadcrumbItem[];
  className?: string;
  showHomeIcon?: boolean;
  variant?: 'default' | 'overlay';
}

const ROUTE_LABELS: Record<string, string> = {
  // Public
  '': 'Home',
  'properties': 'Properties',
  'about': 'About Us',
  'contact': 'Contact Us',
  'blog': 'Journal',
  'privacy-policy': 'Privacy Policy',
  'terms-conditions': 'Terms & Conditions',
  'unauthorized': 'Access Restricted',
  'login': 'Sign In',
  'register': 'Create Account',
  'forgot-password': 'Reset Password',

  // Buyer
  'dashboard': 'Buyer Hub',
  'messages': 'Messages & Inquiries',
  'favorites': 'Saved Properties',
  'account': 'Account Settings',

  // Seller
  'seller': 'Seller Portal',
  'inquiries': 'Buyer Inquiries',
  'pricing': 'Boosts & Pricing',
  'top-performing': 'Top Performing Listings',

  // Admin
  'admin': 'Admin Portal',
  'sub-dashboard': 'Moderator Portal',
  'users': 'User Management',
  'audit-logs': 'System Audit Logs',
  'reported-content': 'Reported Listings',
  'revenue': 'Revenue & Plans',
  'top-agents': 'Top Performing Agents',
  'settings': 'Platform Settings',
};

function getPortalRoot(role?: string): { label: string; href: string } {
  if (role === 'Administrator') return { label: 'Admin Portal', href: '/admin/dashboard' };
  if (role === 'SubAdmin') return { label: 'Moderator Portal', href: '/admin/sub-dashboard' };
  if (role === 'Seller') return { label: 'Seller Portal', href: '/seller/dashboard' };
  const roleKey = (role && role in ROLE_REDIRECTS ? role : 'Buyer') as keyof typeof ROLE_REDIRECTS;
  return { label: 'Buyer Hub', href: ROLE_REDIRECTS[roleKey] || '/dashboard' };
}

function buildHierarchyFromPath(pathname: string, search: string, role?: string): BreadcrumbItem[] {
  const home: BreadcrumbItem = { label: 'Home', href: '/' };
  const portalRoot = getPortalRoot(role);
  const params = new URLSearchParams(search);

  // Explicit dashboard & nested portal hierarchies so parent links always resolve to real routes
  if (pathname === '/dashboard') {
    const tool = params.get('tool');
    const toolLabels: Record<string, string> = {
      visit: 'Schedule Visit',
      mortgage: 'Loan Estimator',
      compare: 'Compare Plots',
    };
    if (tool && toolLabels[tool]) {
      return [home, { label: 'Buyer Hub', href: '/dashboard' }, { label: toolLabels[tool] }];
    }
    return [home, { label: 'Buyer Hub' }];
  }

  if (pathname === '/account') {
    const tab = params.get('tab');
    const tabLabels: Record<string, string> = {
      security: 'Security',
      appearance: 'Settings & Appearance',
    };
    if (tab && tabLabels[tab]) {
      return [home, portalRoot, { label: 'Account Settings', href: '/account' }, { label: tabLabels[tab] }];
    }
    return [home, portalRoot, { label: 'Account Profile' }];
  }

  const exactMap: Record<string, BreadcrumbItem[]> = {
    // Admin / Moderator
    '/admin/dashboard': [home, { label: 'Admin Portal' }],
    '/admin/sub-dashboard': [home, { label: 'Moderator Portal' }],
    '/admin/properties': [home, portalRoot, { label: 'Registry & Properties' }],
    '/admin/users': [home, portalRoot, { label: 'User Management' }],
    '/admin/revenue': [home, portalRoot, { label: 'Revenue & Plans' }],
    '/admin/reported-content': [home, portalRoot, { label: 'Reported Listings' }],
    '/admin/top-agents': [home, portalRoot, { label: 'Top Performing Agents' }],
    '/admin/audit-logs': [home, portalRoot, { label: 'System Audit Logs' }],
    '/admin/messages': [home, portalRoot, { label: 'Admin Messages' }],
    '/admin/settings': [home, portalRoot, { label: 'Platform Settings' }],

    // Seller
    '/seller/dashboard': [home, { label: 'Seller Portal' }],
    '/seller/properties': [home, { label: 'Seller Portal', href: '/seller/dashboard' }, { label: 'My Land Listings' }],
    '/dashboard/properties/new': [
      home,
      { label: 'Seller Portal', href: '/seller/dashboard' },
      { label: 'My Land Listings', href: '/seller/properties' },
      { label: 'List New Property' },
    ],
    '/seller/inquiries': [home, { label: 'Seller Portal', href: '/seller/dashboard' }, { label: 'Buyer Inquiries' }],
    '/seller/top-performing': [
      home,
      { label: 'Seller Portal', href: '/seller/dashboard' },
      { label: 'Top Performing Listings' },
    ],
    '/seller/pricing': [home, { label: 'Seller Portal', href: '/seller/dashboard' }, { label: 'Boosts & Pricing' }],

    // Buyer
    '/favorites': [home, { label: 'Buyer Hub', href: '/dashboard' }, { label: 'Saved Favorites' }],
    '/messages': [home, { label: 'Buyer Hub', href: '/dashboard' }, { label: 'Messages & Inquiries' }],
  };

  if (exactMap[pathname]) {
    return exactMap[pathname];
  }

  // Handle dynamic edit route e.g. /dashboard/properties/edit/:id
  if (pathname.startsWith('/dashboard/properties/edit/')) {
    return [
      home,
      { label: 'Seller Portal', href: '/seller/dashboard' },
      { label: 'My Land Listings', href: '/seller/properties' },
      { label: 'Edit Property' },
    ];
  }

  const segments = pathname.split('/').filter(Boolean);
  const generated: BreadcrumbItem[] = [home];
  let currentPath = '';

  for (let i = 0; i < segments.length; i++) {
    const seg = segments[i];
    currentPath += `/${seg}`;
    const label =
      ROUTE_LABELS[seg] ||
      decodeURIComponent(seg)
        .replace(/-/g, ' ')
        .replace(/\b\w/g, (c) => c.toUpperCase());
    const isLast = i === segments.length - 1;

    generated.push({
      label,
      href: isLast ? undefined : currentPath,
    });
  }

  return generated;
}

export const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({
  items,
  className = '',
  showHomeIcon = true,
  variant = 'default',
}) => {
  const location = useLocation();
  const { user } = useAuth();
  const [expandedMobile, setExpandedMobile] = useState(false);

  // Reset mobile expansion when navigating to a new path
  React.useEffect(() => {
    setExpandedMobile(false);
  }, [location.pathname, location.search]);

  const breadcrumbs: BreadcrumbItem[] = React.useMemo(() => {
    if (items && items.length > 0) {
      return items;
    }
    return buildHierarchyFromPath(location.pathname, location.search, user?.role);
  }, [items, location.pathname, location.search, user?.role]);

  if (breadcrumbs.length <= 1) {
    return null;
  }

  const isOverlay = variant === 'overlay';
  const hasCollapsibleMiddle = breadcrumbs.length > 3 && !expandedMobile;

  const linkClasses = isOverlay
    ? 'text-white/80 hover:text-white hover:bg-white/15'
    : 'text-slate-500 dark:text-slate-400 hover:text-brand-primary dark:hover:text-brand-secondary hover:bg-slate-100 dark:hover:bg-slate-800/80';

  const currentClasses = isOverlay
    ? 'text-white font-bold'
    : 'text-slate-900 dark:text-slate-100 font-bold';

  const chevronClasses = isOverlay
    ? 'text-white/50'
    : 'text-slate-400 dark:text-slate-600';

  const staticTextClasses = isOverlay
    ? 'text-white/75'
    : 'text-slate-500 dark:text-slate-400';

  return (
    <nav
      aria-label="Breadcrumb"
      id="breadcrumb-navigation"
      className={`flex items-center text-xs font-semibold overflow-x-auto py-1.5 px-1 no-scrollbar select-none ${className}`}
    >
      <ol className="flex items-center flex-wrap gap-y-1">
        {breadcrumbs.map((crumb, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === breadcrumbs.length - 1;
          const isSecondToLast = idx === breadcrumbs.length - 2;
          const isMiddleHiddenOnMobile =
            hasCollapsibleMiddle && !isFirst && !isLast && !isSecondToLast;
          const showEllipsisBeforeParent = hasCollapsibleMiddle && isSecondToLast;
          const Icon = crumb.icon;

          return (
            <React.Fragment key={`${crumb.label}-${idx}`}>
              {showEllipsisBeforeParent && (
                <li className="flex items-center sm:hidden">
                  <ChevronRight
                    size={12}
                    className={`mx-1 flex-shrink-0 ${chevronClasses}`}
                    aria-hidden="true"
                  />
                  <button
                    type="button"
                    onClick={() => setExpandedMobile(true)}
                    aria-label="Show full breadcrumb path"
                    title="Show full path"
                    className={`inline-flex items-center justify-center rounded-md px-1.5 py-0.5 transition-colors cursor-pointer ${linkClasses}`}
                  >
                    <MoreHorizontal size={13} />
                  </button>
                </li>
              )}

              <li
                className={`items-center ${
                  isMiddleHiddenOnMobile ? 'hidden sm:flex' : 'flex'
                }`}
              >
                {!isFirst && (
                  <ChevronRight
                    size={12}
                    className={`mx-1 flex-shrink-0 ${chevronClasses}`}
                    aria-hidden="true"
                  />
                )}

                {isLast ? (
                  <span
                    className={`max-w-[200px] sm:max-w-[340px] truncate px-1 py-0.5 ${currentClasses}`}
                    aria-current="page"
                    title={crumb.label}
                  >
                    {isFirst && showHomeIcon && (
                      <Home
                        size={13}
                        className={`inline mr-1 align-text-bottom ${
                          isOverlay
                            ? 'text-white'
                            : 'text-brand-primary dark:text-brand-secondary'
                        }`}
                      />
                    )}
                    {Icon && <Icon size={13} className="inline mr-1 align-text-bottom" />}
                    {crumb.label}
                  </span>
                ) : crumb.href ? (
                  <Link
                    to={crumb.href}
                    onClick={() => crumb.onClick?.()}
                    className={`transition-colors duration-150 flex items-center gap-1 rounded-md px-1.5 py-0.5 ${linkClasses}`}
                  >
                    {isFirst && showHomeIcon && <Home size={13} className="flex-shrink-0" />}
                    {Icon && <Icon size={13} className="flex-shrink-0" />}
                    <span className="max-w-[160px] truncate">{crumb.label}</span>
                  </Link>
                ) : crumb.onClick ? (
                  <button
                    type="button"
                    onClick={crumb.onClick}
                    className={`transition-colors duration-150 flex items-center gap-1 rounded-md px-1.5 py-0.5 cursor-pointer ${linkClasses}`}
                  >
                    {Icon && <Icon size={13} className="flex-shrink-0" />}
                    <span className="max-w-[160px] truncate">{crumb.label}</span>
                  </button>
                ) : (
                  <span className={`flex items-center gap-1 px-1 py-0.5 ${staticTextClasses}`}>
                    {Icon && <Icon size={13} className="flex-shrink-0" />}
                    <span className="max-w-[160px] truncate">{crumb.label}</span>
                  </span>
                )}
              </li>
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
};
