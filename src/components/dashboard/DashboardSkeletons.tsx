import React from 'react';
import { Skeleton, SkeletonText, SkeletonAvatar, SkeletonBadge, SkeletonButton } from '@/components/ui/Skeleton';

/**
 * Skeleton for single KPI Metric StatCard
 */
export const StatCardSkeleton: React.FC<{ accentGradient?: string }> = () => {
  return (
    <div
      aria-hidden="true"
      className="bg-white dark:bg-[#111A29] rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.03)] flex flex-col justify-between min-h-[135px] relative overflow-hidden"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1.5 flex-1 min-w-0">
          <Skeleton className="h-3.5 w-24 rounded-md" />
          <Skeleton className="h-8 sm:h-9 w-24 rounded-lg" animation="wave" />
        </div>
        <Skeleton className="w-10 h-10 rounded-xl shrink-0" />
      </div>
      <div className="flex items-center gap-2 pt-3 mt-3 border-t border-slate-100 dark:border-slate-800/80">
        <Skeleton className="h-3.5 w-14 rounded-md" />
        <Skeleton className="h-3.5 w-24 rounded-md" />
      </div>
    </div>
  );
};

/**
 * Grid of StatCard skeletons
 */
export const StatGridSkeleton: React.FC<{ count?: number; cols?: string }> = ({
  count = 5,
  cols = 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-5',
}) => {
  return (
    <div className={`grid ${cols} gap-3.5 w-full min-w-0`}>
      {Array.from({ length: count }).map((_, i) => (
        <StatCardSkeleton key={i} />
      ))}
    </div>
  );
};

/**
 * Skeleton for Chart / Analytics Widgets (Revenue, Activity, Views)
 */
export const ChartWidgetSkeleton: React.FC<{ height?: number; title?: string }> = ({
  height = 320,
}) => {
  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none flex flex-col justify-between">
      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/80">
        <div className="space-y-1.5">
          <Skeleton className="h-5 w-44 rounded-lg" />
          <Skeleton className="h-3.5 w-60 rounded-md" />
        </div>
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-20 rounded-xl" />
          <Skeleton className="h-8 w-20 rounded-xl" />
        </div>
      </div>

      <div className="py-6 flex items-end justify-between gap-3" style={{ height }}>
        {Array.from({ length: 8 }).map((_, i) => {
          const barHeight = 25 + ((i * 37) % 65);
          return (
            <div key={i} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
              <Skeleton
                className="w-full rounded-xl"
                style={{ height: `${barHeight}%` }}
              />
              <Skeleton className="h-3 w-8 rounded-md" />
            </div>
          );
        })}
      </div>
    </div>
  );
};

/**
 * Complete Data Table Skeleton with toolbar, columns header, and rows
 */
export const DataTableSkeleton: React.FC<{
  rows?: number;
  columns?: number;
  hasToolbar?: boolean;
}> = ({ rows = 6, columns = 6, hasToolbar = true }) => {
  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none overflow-hidden">
      {hasToolbar && (
        <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="w-full sm:w-80">
            <Skeleton className="h-10 w-full rounded-2xl" />
          </div>
          <div className="flex items-center gap-2 ml-auto">
            <Skeleton className="h-9 w-24 rounded-xl" />
            <Skeleton className="h-9 w-24 rounded-xl" />
            <Skeleton className="h-9 w-28 rounded-xl" />
          </div>
        </div>
      )}

      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="bg-slate-100/60 dark:bg-slate-800/50 border-b border-slate-200/80 dark:border-slate-800">
              {Array.from({ length: columns }).map((_, i) => (
                <th key={i} className="py-3.5 px-4 sm:px-5">
                  <Skeleton className="h-3.5 w-20 rounded-md" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
            {Array.from({ length: rows }).map((_, r) => (
              <tr key={r} className="hover:bg-slate-50/40 dark:hover:bg-slate-800/40">
                {Array.from({ length: columns }).map((_, c) => (
                  <td key={c} className="py-4 px-4 sm:px-5">
                    {c === 0 ? (
                      <div className="flex items-center gap-3">
                        <Skeleton className="w-12 h-12 rounded-xl shrink-0" />
                        <div className="space-y-1.5 flex-1">
                          <Skeleton className="h-4 w-36 rounded-md" />
                          <Skeleton className="h-3 w-24 rounded-md" />
                        </div>
                      </div>
                    ) : c === columns - 1 ? (
                      <div className="flex items-center gap-2 justify-end">
                        <Skeleton className="h-8 w-16 rounded-xl" />
                        <Skeleton className="h-8 w-8 rounded-xl" />
                      </div>
                    ) : c === 1 ? (
                      <Skeleton className="h-4 w-28 rounded-md" />
                    ) : c === 2 ? (
                      <Skeleton className="h-6 w-20 rounded-full" />
                    ) : (
                      <Skeleton className="h-4 w-20 rounded-md" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="p-4 bg-slate-50/60 dark:bg-slate-900/60 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <Skeleton className="h-4 w-36 rounded-md" />
        <div className="flex items-center gap-2">
          <Skeleton className="h-8 w-20 rounded-xl" />
          <Skeleton className="h-8 w-20 rounded-xl" />
        </div>
      </div>
    </div>
  );
};

/**
 * Skeleton for Dashboard Property Card matching src/components/dashboard/PropertyCard.tsx geometry
 */
export const PropertyCardSkeleton: React.FC = () => {
  return (
    <div
      aria-hidden="true"
      className="bg-white dark:bg-[#111A29] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_2px_12px_-3px_rgba(0,0,0,0.04)] overflow-hidden flex flex-col justify-between"
    >
      {/* Top Media Container (exact h-48 sm:h-52) */}
      <div className="relative h-48 sm:h-52 w-full bg-slate-100 dark:bg-slate-800 overflow-hidden shrink-0">
        <Skeleton className="w-full h-full rounded-none" animation="wave" />

        {/* Top Floating Badges */}
        <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
          <Skeleton className="h-6 w-24 rounded-full bg-white/80 dark:bg-slate-900/70" />
          <Skeleton className="h-6 w-12 rounded-full bg-slate-900/35 dark:bg-slate-900/70" />
        </div>

        {/* Bottom Price & Size Banner */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
          <Skeleton className="h-7 w-32 rounded-xl bg-slate-900/40 dark:bg-slate-900/75" />
          <Skeleton className="h-6 w-16 rounded-xl bg-white/85 dark:bg-slate-900/75" />
        </div>
      </div>

      {/* Card Content Body */}
      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between space-y-4">
        {/* Title and location */}
        <div>
          <div className="flex items-start justify-between gap-2">
            <Skeleton className="h-6 w-4/5 rounded-md" />
            <Skeleton className="w-7 h-7 rounded-lg shrink-0" />
          </div>
          <div className="flex items-center gap-1.5 mt-1">
            <Skeleton className="w-3.5 h-3.5 rounded-full shrink-0" />
            <Skeleton className="h-4 w-36 rounded-md" />
          </div>
        </div>

        {/* 2x2 Meta Grid */}
        <div className="grid grid-cols-2 gap-2.5 p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-100 dark:border-slate-800/80">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-1.5">
              <Skeleton className="h-2.5 w-14 rounded-md" />
              <Skeleton className="h-4 w-24 rounded-md" />
            </div>
          ))}
        </div>

        {/* Action Buttons Footer */}
        <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-slate-800/80">
          <Skeleton className="h-8 flex-1 rounded-xl" />
          <Skeleton className="h-8 w-20 rounded-xl" />
        </div>
      </div>
    </div>
  );
};

/**
 * Grid of Dashboard Property Card Skeletons
 */
export const PropertyGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => {
  return (
    <div
      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full min-w-0"
      role="status"
      aria-busy="true"
      aria-label="Loading properties"
    >
      {Array.from({ length: count }).map((_, i) => (
        <PropertyCardSkeleton key={i} />
      ))}
    </div>
  );
};

/**
 * Compact Property Listing Rows Skeleton for Admin, Sub-Admin & Seller Dashboards
 */
export const PropertyCompactListSkeleton: React.FC<{
  count?: number;
  variant?: 'default' | 'compact';
}> = ({ count = 5, variant = 'default' }) => {
  const isCompact = variant === 'compact';

  return (
    <div
      className={`divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-100 dark:border-slate-800/80 overflow-hidden ${
        isCompact ? 'rounded-xl' : 'rounded-2xl'
      }`}
      role="status"
      aria-busy="true"
      aria-label="Loading property listings"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className={`${
            isCompact ? 'p-3.5' : 'p-4'
          } flex flex-col sm:flex-row sm:items-center justify-between gap-3`}
        >
          <div className="flex items-start gap-3 min-w-0 flex-1">
            <Skeleton
              className={`${isCompact ? 'w-12 h-12 rounded-xl' : 'w-14 h-14 rounded-2xl'} shrink-0`}
              animation="wave"
            />
            <div className="min-w-0 flex-1 space-y-1.5 py-0.5">
              <div className="flex items-center gap-2">
                <Skeleton className="h-4 w-44 sm:w-56 rounded-md" />
                <Skeleton className="h-4 w-16 rounded-full" />
              </div>
              <div className="flex items-center gap-3">
                <Skeleton className="h-3.5 w-28 rounded-md" />
                <Skeleton className="h-3.5 w-24 rounded-md" />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
            <Skeleton className="h-8 w-20 rounded-xl" />
            <Skeleton className="h-8 w-8 rounded-xl" />
          </div>
        </div>
      ))}
    </div>
  );
};

/**
 * Top Performing Listings Skeleton matching TopPerformingList.tsx
 */
export const TopPerformingListSkeleton: React.FC<{ count?: number }> = ({ count = 4 }) => {
  return (
    <div
      aria-hidden="true"
      className="bg-white dark:bg-[#111A29] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] w-full"
    >
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2.5">
          <Skeleton className="w-8 h-8 rounded-xl shrink-0" />
          <div className="space-y-1.5">
            <Skeleton className="h-4 w-40 rounded-md" />
            <Skeleton className="h-3 w-56 rounded-md" />
          </div>
        </div>
        <Skeleton className="h-4 w-16 rounded-md" />
      </div>

      <div className="space-y-2">
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 gap-3"
          >
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Skeleton className="w-7 h-7 rounded-lg shrink-0" />
              <div className="space-y-1.5 flex-1">
                <Skeleton className="h-4 w-44 rounded-md" />
                <Skeleton className="h-3 w-52 rounded-md" />
              </div>
            </div>
            <Skeleton className="w-4 h-4 rounded-md shrink-0" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Skeleton for Top Agents / Broker Card
 */
export const TopAgentsCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-32 rounded-lg" />
        <Skeleton className="h-4 w-16 rounded-md" />
      </div>
      <div className="space-y-3 pt-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/40">
            <div className="flex items-center gap-3">
              <Skeleton className="w-6 h-6 rounded-full" />
              <Skeleton className="w-10 h-10 rounded-full" />
              <div className="space-y-1">
                <Skeleton className="h-4 w-28 rounded-md" />
                <Skeleton className="h-3 w-20 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-6 w-16 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Skeleton for Approvals / Priority Breakdown Cards
 */
export const PendingApprovalsCardSkeleton: React.FC = () => {
  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-4">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-40 rounded-lg" />
        <Skeleton className="h-6 w-12 rounded-full" />
      </div>
      <div className="space-y-3 pt-1">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="flex items-center justify-between p-3.5 rounded-2xl border border-slate-100 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <Skeleton className="w-8 h-8 rounded-xl" />
              <div className="space-y-1">
                <Skeleton className="h-4 w-36 rounded-md" />
                <Skeleton className="h-3 w-24 rounded-md" />
              </div>
            </div>
            <Skeleton className="h-7 w-16 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Skeleton for Quick Actions Bar
 */
export const QuickActionsSkeleton: React.FC = () => {
  return (
    <div className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-xl rounded-3xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xl shadow-slate-200/50 dark:shadow-none space-y-3">
      <Skeleton className="h-5 w-36 rounded-lg" />
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="p-4 rounded-2xl border border-slate-100 dark:border-slate-800 flex flex-col items-center gap-2 text-center">
            <Skeleton className="w-10 h-10 rounded-2xl" />
            <Skeleton className="h-3.5 w-20 rounded-md mt-1" />
          </div>
        ))}
      </div>
    </div>
  );
};

/**
 * Skeleton for Messages List matching MessagesList.tsx
 */
export const MessagesListSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => {
  return (
    <div
      aria-hidden="true"
      className="bg-white dark:bg-[#111A29] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] w-full h-full flex flex-col justify-between"
    >
      <div>
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-2.5">
            <Skeleton className="w-8 h-8 rounded-xl shrink-0" />
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-32 rounded-md" />
              <Skeleton className="h-3 w-48 rounded-md" />
            </div>
          </div>
          <Skeleton className="h-4 w-16 rounded-md" />
        </div>
        <div className="space-y-2">
          {Array.from({ length: count }).map((_, i) => (
            <div
              key={i}
              className="flex items-start gap-3 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40"
            >
              <Skeleton className="w-8 h-8 rounded-lg shrink-0" />
              <div className="flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <Skeleton className="h-3.5 w-28 rounded-md" />
                  <Skeleton className="h-3 w-14 rounded-md" />
                </div>
                <Skeleton className="h-3 w-3/4 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default {
  StatCardSkeleton,
  StatGridSkeleton,
  ChartWidgetSkeleton,
  DataTableSkeleton,
  PropertyCardSkeleton,
  PropertyGridSkeleton,
  PropertyCompactListSkeleton,
  TopPerformingListSkeleton,
  TopAgentsCardSkeleton,
  PendingApprovalsCardSkeleton,
  QuickActionsSkeleton,
  MessagesListSkeleton,
};
