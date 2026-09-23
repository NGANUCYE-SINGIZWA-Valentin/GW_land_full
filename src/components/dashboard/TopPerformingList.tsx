import React from 'react';
import { TrendingUp, Eye, MessageCircle, ChevronRight, ArrowUpRight } from 'lucide-react';

interface TopPerformingItem {
  name: string;
  views: number | string;
  inquiries?: number;
  revenue?: string;
  location?: string;
  price?: string;
  rank?: number;
  image?: string;
}

interface TopPerformingListProps {
  items: TopPerformingItem[];
  onViewAll?: () => void;
  onItemClick?: (item: TopPerformingItem, index: number) => void;
  title?: string;
}

export const TopPerformingList: React.FC<TopPerformingListProps> = ({
  items = [],
  onViewAll,
  onItemClick,
  title = 'Top Performing Listings',
}) => {
  const safeItems = Array.isArray(items) ? items : [];

  return (
    <div className="bg-white dark:bg-[#111A29] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] w-full">
      <div className="flex justify-between items-center mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
            <TrendingUp size={16} />
          </div>
          <div>
            <h2 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white tracking-tight">
              {title}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Listings receiving the highest verified buyer engagement
            </p>
          </div>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 flex items-center gap-1 transition-colors cursor-pointer"
          >
            View All <ChevronRight size={13} />
          </button>
        )}
      </div>

      <div className="space-y-2">
        {safeItems.length === 0 ? (
          <div className="p-6 text-center text-xs text-slate-400">
            No performance records found.
          </div>
        ) : (
          safeItems.map((item, i) => (
            <div
              key={i}
              onClick={() => onItemClick?.(item, i)}
              className="flex items-center justify-between p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/40 hover:bg-slate-100/60 dark:hover:bg-slate-800/50 hover:border-slate-200 dark:hover:border-slate-700/80 gap-3 cursor-pointer transition-all"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 tabular-nums ${
                    i === 0
                      ? 'bg-amber-100 dark:bg-amber-950/40 text-amber-800 dark:text-amber-300'
                      : i === 1
                      ? 'bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200'
                      : 'bg-slate-100 dark:bg-slate-800/60 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  #{i + 1}
                </div>

                <div className="flex flex-col min-w-0">
                  <span className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate">
                    {item.name}
                  </span>
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                    <span className="flex items-center gap-1 tabular-nums">
                      <Eye size={11} className="text-teal-600 dark:text-teal-400" />
                      {typeof item.views === 'number' ? item.views.toLocaleString() : item.views} views
                    </span>
                    {item.inquiries !== undefined && (
                      <>
                        <span>·</span>
                        <span className="flex items-center gap-1 tabular-nums">
                          <MessageCircle size={11} className="text-sky-500" />
                          {item.inquiries} inquiries
                        </span>
                      </>
                    )}
                    {item.price && (
                      <>
                        <span>·</span>
                        <span className="font-semibold text-slate-900 dark:text-white tabular-nums">
                          {item.price}
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center text-slate-400 dark:text-slate-500 hover:text-teal-600 transition-colors">
                <ArrowUpRight size={14} />
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TopPerformingList;
