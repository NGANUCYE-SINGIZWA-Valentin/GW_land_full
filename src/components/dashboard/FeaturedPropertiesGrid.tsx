import React from 'react';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';

interface FeaturedProperty {
  id: string;
  image: string;
  title: string;
  location: string;
  price: string;
  tag: string;
}

interface FeaturedPropertiesGridProps {
  title: string;
  properties: FeaturedProperty[];
  onViewAll?: () => void;
  onPrev?: () => void;
  onNext?: () => void;
  onCardClick?: (propertyId: string) => void;
}

export const FeaturedPropertiesGrid: React.FC<FeaturedPropertiesGridProps> = ({
  title,
  properties = [],
  onViewAll,
  onPrev,
  onNext,
  onCardClick,
}) => {
  const safeProperties = Array.isArray(properties) ? properties : [];

  return (
    <div className="bg-white dark:bg-[#111A29] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] w-full min-w-0">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 mb-4">
        <div>
          <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-white truncate">
            {title}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Certified land parcels promoted across Rwanda
          </p>
        </div>

        <div className="flex items-center justify-between sm:justify-end gap-3 flex-shrink-0">
          {onViewAll && (
            <button
              type="button"
              onClick={onViewAll}
              className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 transition-colors"
            >
              View All
            </button>
          )}
          <div className="flex gap-1">
            <button
              type="button"
              onClick={onPrev}
              className="p-1.5 border border-slate-200/90 dark:border-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              onClick={onNext}
              className="p-1.5 border border-slate-200/90 dark:border-slate-700 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 w-full min-w-0">
        {safeProperties.map((item, i) => (
          <div
            key={i}
            onClick={() => onCardClick?.(item.id)}
            className="group border border-slate-200/80 dark:border-slate-800/80 rounded-xl overflow-hidden hover:shadow-md transition-all cursor-pointer min-w-0 w-full bg-white dark:bg-[#0E1726]"
          >
            <div className="relative h-36 bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <img
                src={item.image}
                alt={item.title}
                loading="lazy"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <span className="absolute top-2 left-2 text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-[#0E2038] text-white">
                {item.tag}
              </span>
            </div>

            <div className="p-3.5 space-y-1 min-w-0">
              <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white truncate group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
                {item.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{item.location}</p>

              <div className="flex justify-between items-center pt-2 gap-2 border-t border-slate-100 dark:border-slate-800/80">
                <span className="text-xs sm:text-sm font-black text-slate-900 dark:text-white truncate tabular-nums">
                  {item.price}
                </span>
                <span className="p-1.5 rounded-lg text-teal-600 dark:text-teal-400 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform flex-shrink-0">
                  <ArrowUpRight size={14} />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default FeaturedPropertiesGrid;
