import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';

export interface BreadcrumbItem {
  label: string;
  href?: string;
  icon?: React.ComponentType<{ size?: number; className?: string }>;
}

interface BreadcrumbNavProps {
  items?: BreadcrumbItem[];
  className?: string;
  showHomeIcon?: boolean;
}

const ROUTE_LABELS: Record<string, string> = {
  // Public
  '': 'Home',
  'properties': 'Properties',
  'about': 'About Us',
  'contact': 'Contact Us',
  'blog': 'Market Insights',
  'privacy': 'Privacy Policy',
  'terms': 'Terms of Service',
  'login': 'Sign In',
  'register': 'Create Account',
  'forgot-password': 'Reset Password',

  // Buyer
  'dashboard': 'My Dashboard',
  'messages': 'Messages & Inquiries',
  'favorites': 'Saved Properties',
  'account': 'Account Settings',

  // Seller
  'seller': 'Seller Portal',
  'properties/new': 'List New Property',
  'inquiries': 'Client Inquiries',
  'pricing': 'Subscription & Featured Ads',
  'performance': 'Performance Analytics',

  // Admin
  'admin': 'Administration',
  'users': 'User Management',
  'audit-logs': 'System Audit Logs',
  'reported': 'Reported Listings',
  'revenue': 'Platform Revenue',
  'agents': 'Agent Network',
  'settings': 'System Settings',
};

export const BreadcrumbNav: React.FC<BreadcrumbNavProps> = ({
  items,
  className = '',
  showHomeIcon = true,
}) => {
  const location = useLocation();

  // If explicit items provided, use them; otherwise auto-generate from path
  const breadcrumbs: BreadcrumbItem[] = React.useMemo(() => {
    if (items && items.length > 0) {
      return items;
    }

    const segments = location.pathname.split('/').filter(Boolean);
    const generated: BreadcrumbItem[] = [
      { label: 'Home', href: '/' }
    ];

    let currentPath = '';
    for (let i = 0; i < segments.length; i++) {
      const seg = segments[i];
      currentPath += `/${seg}`;

      // Check for compound key or single segment
      const label = ROUTE_LABELS[seg] || seg.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      const isLast = i === segments.length - 1;

      generated.push({
        label,
        href: isLast ? undefined : currentPath,
      });
    }

    return generated;
  }, [items, location.pathname]);

  if (breadcrumbs.length <= 1) {
    return null;
  }

  return (
    <nav
      aria-label="Breadcrumb"
      id="breadcrumb-navigation"
      className={`flex items-center text-xs font-semibold overflow-x-auto py-2 px-1 scrollbar-none select-none ${className}`}
    >
      <ol className="flex items-center space-x-1.5 min-w-max">
        {breadcrumbs.map((crumb, idx) => {
          const isFirst = idx === 0;
          const isLast = idx === breadcrumbs.length - 1;
          const Icon = crumb.icon;

          return (
            <li key={idx} className="flex items-center">
              {!isFirst && (
                <ChevronRight
                  size={12}
                  className="mx-1 text-slate-400 dark:text-slate-600 flex-shrink-0"
                  aria-hidden="true"
                />
              )}

              {isLast ? (
                <span
                  className="text-slate-900 dark:text-slate-100 font-bold max-w-[200px] sm:max-w-[320px] truncate"
                  aria-current="page"
                  title={crumb.label}
                >
                  {isFirst && showHomeIcon && (
                    <Home size={13} className="inline mr-1 text-brand-primary dark:text-brand-secondary align-text-bottom" />
                  )}
                  {Icon && <Icon size={13} className="inline mr-1 align-text-bottom" />}
                  {crumb.label}
                </span>
              ) : crumb.href ? (
                <Link
                  to={crumb.href}
                  className="text-slate-500 dark:text-slate-400 hover:text-brand-primary dark:hover:text-brand-secondary transition-colors duration-150 flex items-center gap-1 rounded-md px-1.5 py-0.5 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  {isFirst && showHomeIcon && <Home size={13} className="flex-shrink-0" />}
                  {Icon && <Icon size={13} className="flex-shrink-0" />}
                  <span className="max-w-[160px] truncate">{crumb.label}</span>
                </Link>
              ) : (
                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1">
                  {Icon && <Icon size={13} className="flex-shrink-0" />}
                  <span>{crumb.label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
};
