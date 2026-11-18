import React from 'react';
import { Link } from 'react-router-dom';
import { Property } from '@/types/property';
import { Maximize2, MapPin, Edit, Trash2, ArrowRight, ShieldCheck, Heart, ArrowRightLeft, Check } from 'lucide-react';
import { formatCompactPrice } from '@/utils/format';
import { formatSize } from '@/utils/listingAdapters';
import { Highlight } from '@/components/ui/Highlight';
import { useAuth } from '@/components/auth/AuthContext';
import { useFavorites } from '@/components/favorites/FavoritesContext';
import { useCompare } from '@/context/CompareContext';

interface PropertyCardProps {
  property: Property;
  variant?: 'public' | 'dashboard';
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onHover?: (id: string | null) => void;
  size?: 'sm' | 'md';
  highlight?: string;
  isActive?: boolean;
}

export const PropertyCard: React.FC<PropertyCardProps> = ({
  property,
  variant = 'public',
  onEdit,
  onDelete,
  onHover,
  size,
  highlight = '',
  isActive = false,
}) => {
  const isDashboard = variant === 'dashboard';
  const { user } = useAuth();
  const { isFavorited, toggleFavorite } = useFavorites();
  const { addToCompare, removeFromCompare, isInCompare, setIsCompareDrawerOpen } = useCompare();

  const isCompared = !isDashboard && isInCompare(property.id);
  const showFavorite = !isDashboard && user?.role === 'Buyer';
  const favorited = showFavorite && isFavorited(property.id);

  const handleToggleCompare = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isCompared) {
      removeFromCompare(property.id);
    } else {
      addToCompare({
        id: property.id,
        slug: property.slug,
        title: property.title,
        price: property.price,
        price_rwf: property.price,
        location: property.location,
        sizeValue: property.sizeValue,
        sizeUnit: property.sizeUnit,
        imageUrl: property.imageUrl,
        upi: property.upi ?? undefined,
        zoning: property.category,
      });
      setIsCompareDrawerOpen(true);
    }
  };

  const cardContent = (
    <div
      className={`bg-white dark:bg-[#111A29] rounded-2xl overflow-hidden border transition-all duration-200 group ${
        isActive
          ? 'border-teal-500 ring-2 ring-teal-500/30 shadow-md'
          : 'border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md'
      } ${isDashboard ? 'flex flex-col sm:flex-row h-auto sm:h-44' : ''}`}
      onMouseEnter={() => onHover?.(property.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      {/* 1. Image Container with Measured Scrim & Subtle Trust Badges */}
      <div
        className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 ${
          isDashboard
            ? 'w-full sm:w-44 h-44 sm:h-full'
            : size === 'sm'
            ? 'h-36 sm:h-44'
            : 'h-40 sm:h-52'
        }`}
      >
        <img
          src={property.imageUrl}
          alt={property.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
        />

        {/* Minimal verified & featured indicators */}
        {!isDashboard && (
          <>
            <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 z-10">
              {property.tag === 'FEATURED' && (
                <span className="text-[10px] tracking-wider font-extrabold px-2 py-0.5 rounded-md bg-[#0E2038] text-white shadow-xs">
                  FEATURED
                </span>
              )}
              {property.isVerifiedSeller && (
                <span className="text-[10px] tracking-wider font-extrabold px-2 py-0.5 rounded-md bg-emerald-700 text-white shadow-xs flex items-center gap-1">
                  <ShieldCheck size={11} /> VERIFIED
                </span>
              )}
            </div>

            <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1">
              <button
                type="button"
                onClick={handleToggleCompare}
                aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
                title={isCompared ? 'In Comparison' : 'Compare Plot'}
                className={`p-1.5 rounded-xl backdrop-blur-md shadow-xs hover:scale-105 active:scale-95 transition-all duration-150 cursor-pointer ${
                  isCompared
                    ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/30'
                    : 'bg-white/95 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 hover:text-teal-600'
                }`}
              >
                {isCompared ? <Check size={14} /> : <ArrowRightLeft size={14} />}
              </button>

              {showFavorite && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    toggleFavorite(property.id);
                  }}
                  aria-label={favorited ? 'Remove from favorites' : 'Add to favorites'}
                  className="p-1.5 rounded-xl bg-white/95 dark:bg-slate-900/90 backdrop-blur-md shadow-xs hover:scale-105 active:scale-95 transition-all duration-150 cursor-pointer text-slate-500"
                >
                  <Heart
                    size={14}
                    className={favorited ? 'fill-rose-500 text-rose-500' : 'text-slate-600 dark:text-slate-300'}
                  />
                </button>
              )}
            </div>
          </>
        )}
      </div>

      {/* 2. Content Zone */}
      <div className="p-4 flex flex-col justify-between flex-grow min-w-0">
        <div>
          {/* Price & Active Status */}
          <div className="flex justify-between items-baseline gap-2 mb-1.5">
            <h3 className="text-base sm:text-lg font-black text-slate-900 dark:text-white tracking-tight tabular-nums truncate">
              RWF {formatCompactPrice(property.price)}
            </h3>

            {isDashboard && (
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                ● Live
              </span>
            )}
          </div>

          {/* Title */}
          <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-1 mb-1 group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
            <Highlight text={property.title} query={highlight} />
          </h4>

          {/* Unboxed Metadata with Typographic Separators */}
          <div className="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs truncate">
            <MapPin size={12} className="text-teal-600 dark:text-teal-400 shrink-0" />
            <span className="truncate">
              <Highlight text={property.location} query={highlight} />
            </span>
          </div>
        </div>

        {/* 3. Footer Section */}
        {isDashboard ? (
          <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-slate-800/80 mt-3 text-xs">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-semibold tabular-nums">
              <Maximize2 size={12} className="text-slate-400" />
              <span>{formatSize(property.sizeValue, property.sizeUnit)}</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit?.(property.id)}
                className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                title="Edit parcel details"
              >
                <Edit size={13} />
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(property.id)}
                className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                title="Remove listing"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-semibold tabular-nums">
              <Maximize2 size={12} className="text-slate-400" />
              <span>{formatSize(property.sizeValue, property.sizeUnit)}</span>
            </div>

            <span className="font-extrabold text-teal-700 dark:text-teal-400 group-hover:text-teal-800 dark:group-hover:text-teal-300 transition-colors inline-flex items-center gap-1">
              View Plot
              <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        )}
      </div>
    </div>
  );

  if (isDashboard) {
    return cardContent;
  }

  return (
    <Link to={`/properties/${property.slug || property.id}`} className="block">
      {cardContent}
    </Link>
  );
};
