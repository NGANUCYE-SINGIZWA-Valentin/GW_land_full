import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ArrowDownRight, Minus } from 'lucide-react';

export interface StatCardProps {
  title: string;
  value: string;
  change?: string;
  changeType?: 'positive' | 'negative' | 'neutral';
  icon: React.ReactNode;
  showSubtext?: boolean;
  isActive?: boolean;
  accentGradient?: 'indigo' | 'emerald' | 'amber' | 'cyan' | 'purple' | 'teal' | 'navy';
  onClick?: () => void;
  badgeText?: string;
  comparisonLabel?: string;
}

const ACCENT_STYLES: Record<string, { iconBg: string; borderAccent: string; activeRing: string }> = {
  navy: {
    iconBg: 'bg-[#0E2038]/5 text-[#0E2038] dark:bg-sky-500/10 dark:text-sky-300 border-slate-200/80 dark:border-slate-700/60',
    borderAccent: 'group-hover:border-[#0E2038]/40 dark:group-hover:border-sky-500/40',
    activeRing: 'ring-2 ring-[#0E2038] dark:ring-sky-400',
  },
  teal: {
    iconBg: 'bg-teal-500/10 text-teal-700 dark:bg-teal-400/10 dark:text-teal-300 border-teal-200/60 dark:border-teal-800/50',
    borderAccent: 'group-hover:border-teal-500/40 dark:group-hover:border-teal-400/40',
    activeRing: 'ring-2 ring-teal-500',
  },
  emerald: {
    iconBg: 'bg-emerald-500/10 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-300 border-emerald-200/60 dark:border-emerald-800/50',
    borderAccent: 'group-hover:border-emerald-500/40 dark:group-hover:border-emerald-400/40',
    activeRing: 'ring-2 ring-emerald-500',
  },
  amber: {
    iconBg: 'bg-amber-500/10 text-amber-700 dark:bg-amber-400/10 dark:text-amber-300 border-amber-200/60 dark:border-amber-800/50',
    borderAccent: 'group-hover:border-amber-500/40 dark:group-hover:border-amber-400/40',
    activeRing: 'ring-2 ring-amber-500',
  },
  indigo: {
    iconBg: 'bg-indigo-500/10 text-indigo-700 dark:bg-indigo-400/10 dark:text-indigo-300 border-indigo-200/60 dark:border-indigo-800/50',
    borderAccent: 'group-hover:border-indigo-500/40 dark:group-hover:border-indigo-400/40',
    activeRing: 'ring-2 ring-indigo-500',
  },
  cyan: {
    iconBg: 'bg-cyan-500/10 text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300 border-cyan-200/60 dark:border-cyan-800/50',
    borderAccent: 'group-hover:border-cyan-500/40 dark:group-hover:border-cyan-400/40',
    activeRing: 'ring-2 ring-cyan-500',
  },
  purple: {
    iconBg: 'bg-purple-500/10 text-purple-700 dark:bg-purple-400/10 dark:text-purple-300 border-purple-200/60 dark:border-purple-800/50',
    borderAccent: 'group-hover:border-purple-500/40 dark:group-hover:border-purple-400/40',
    activeRing: 'ring-2 ring-purple-500',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  change,
  changeType = 'positive',
  icon,
  showSubtext = true,
  isActive = false,
  accentGradient = 'navy',
  onClick,
  badgeText,
  comparisonLabel = 'overview',
}) => {
  const reduceMotion = useReducedMotion();
  const style = ACCENT_STYLES[accentGradient] || ACCENT_STYLES.navy;

  return (
    <motion.div
      onClick={onClick}
      whileHover={reduceMotion ? undefined : { y: -2 }}
      whileTap={reduceMotion ? undefined : { scale: 0.99 }}
      transition={{ duration: 0.18, ease: [0.23, 1, 0.32, 1] }}
      className={`relative bg-white dark:bg-[#111A29] rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] hover:shadow-md flex flex-col justify-between cursor-pointer group min-w-0 w-full min-h-[135px] transition-all duration-200 ${
        style.borderAccent
      } ${isActive ? style.activeRing : ''}`}
    >
      {/* Header: Title & Icon Container */}
      <div className="flex items-start justify-between gap-3 w-full">
        <div className="flex flex-col space-y-1.5 min-w-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 truncate">
            {title}
          </span>
          <span className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900 dark:text-white leading-tight truncate tabular-nums">
            {value}
          </span>
        </div>

        {/* Micro icon container */}
        <div
          className={`w-10 h-10 rounded-xl border ${style.iconBg} flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:scale-105`}
        >
          {icon}
        </div>
      </div>

      {/* Footer: Zero-Pill trend & comparison metadata */}
      {showSubtext && (
        <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-slate-100 dark:border-slate-800/80 w-full text-xs">
          <div className="flex items-center gap-1.5 font-semibold min-w-0 truncate">
            {change && changeType === 'positive' && (
              <span className="flex items-center gap-0.5 text-emerald-600 dark:text-emerald-400 tabular-nums shrink-0">
                <ArrowUpRight size={13} className="stroke-[2.5]" />
                {change}
              </span>
            )}
            {change && changeType === 'negative' && (
              <span className="flex items-center gap-0.5 text-rose-600 dark:text-rose-400 tabular-nums shrink-0">
                <ArrowDownRight size={13} className="stroke-[2.5]" />
                {change}
              </span>
            )}
            {change && changeType === 'neutral' && (
              <span className="flex items-center gap-0.5 text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
                <Minus size={13} />
                {change}
              </span>
            )}
            <span className="text-slate-400 dark:text-slate-500 font-normal truncate">
              {change ? `· ${comparisonLabel}` : comparisonLabel}
            </span>
          </div>

          {badgeText && (
            <span className="text-[11px] font-bold text-amber-600 dark:text-amber-400 tabular-nums shrink-0">
              {badgeText}
            </span>
          )}
        </div>
      )}
    </motion.div>
  );
};
