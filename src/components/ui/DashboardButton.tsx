import React from 'react';

interface DashboardButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'teal' | 'outline' | 'danger' | 'danger-outline' | 'ghost' | 'soft-teal';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  pill?: boolean;
  children: React.ReactNode;
  icon?: React.ReactNode;
}

export const DashboardButton: React.FC<DashboardButtonProps> = ({
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  pill = false,
  children,
  icon,
  className = '',
  ...props
}) => {
  const sizeStyles = {
    sm: 'py-1.5 px-3 text-xs gap-1.5 font-bold',
    md: 'py-2 px-4 text-xs sm:text-sm gap-2 font-bold',
    lg: 'py-2.5 px-5 text-sm sm:text-base gap-2.5 font-extrabold',
  }[size];

  const roundedStyles = pill ? 'rounded-full' : 'rounded-xl';
  const widthStyles = fullWidth ? 'w-full' : '';
  const isDisabled = props.disabled;

  const variants: Record<string, string> = {
    primary:
      'bg-[#0E2038] hover:bg-[#162D4E] active:bg-[#081424] text-white shadow-xs hover:shadow-sm cursor-pointer transition-all duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-[#0E2038]/50',
    teal:
      'bg-teal-600 hover:bg-teal-700 active:bg-teal-800 text-white shadow-xs hover:shadow-sm cursor-pointer transition-all duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-teal-500/50',
    'soft-teal':
      'bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800/60 hover:bg-teal-100/70 dark:hover:bg-teal-900/40 cursor-pointer transition-all duration-150 active:scale-[0.98]',
    outline: `bg-white dark:bg-[#111A29] border border-slate-200/90 dark:border-slate-700 text-slate-800 dark:text-slate-200 shadow-xs ${
      isDisabled
        ? 'opacity-50 cursor-not-allowed'
        : 'cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600 transition-all duration-150 active:scale-[0.98]'
    }`,
    danger:
      'bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white shadow-xs hover:shadow-sm cursor-pointer transition-all duration-150 active:scale-[0.98] focus-visible:ring-2 focus-visible:ring-rose-500/50',
    'danger-outline':
      'bg-white dark:bg-[#111A29] border border-rose-200 dark:border-rose-900/60 text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 shadow-xs cursor-pointer transition-all duration-150 active:scale-[0.98]',
    ghost:
      'bg-transparent text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer transition-all duration-150',
  };

  return (
    <button
      className={`inline-flex items-center justify-center tracking-tight select-none whitespace-nowrap ${sizeStyles} ${roundedStyles} ${widthStyles} ${
        variants[variant] || variants.primary
      } ${className}`}
      {...props}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span className="truncate">{children}</span>
    </button>
  );
};
