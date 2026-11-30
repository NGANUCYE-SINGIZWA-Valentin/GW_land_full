import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Property } from '@/types/property';
import {
  Maximize2,
  MapPin,
  Edit,
  Trash2,
  ArrowRight,
  ShieldCheck,
  Heart,
  ArrowRightLeft,
  Check,
  ImageOff,
} from 'lucide-react';
import { formatSize } from '@/utils/listingAdapters';
import { Highlight } from '@/components/ui/Highlight';
import { useAuth } from '@/components/auth/AuthContext';
import { useFavorites } from '@/components/favorites/FavoritesContext';
import { useCompare } from '@/context/CompareContext';
import { useCurrency } from '@/context/CurrencyContext';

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
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { isFavorited, toggleFavorite } = useFavorites();
  const { addToCompare, removeFromCompare, isInCompare } = useCompare();
  const { formatPrice } = useCurrency();
  const [imgError, setImgError] = useState(false);

  const isCompared = !isDashboard && isInCompare(property.id);
  const favorited = !isDashboard && isAuthenticated && isFavorited(property.id);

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
        price_usd: property.priceUsd ?? undefined,
        location: property.location,
        district: property.district,
        sector: property.sector,
        sizeValue: property.sizeValue,
        sizeUnit: property.sizeUnit,
        imageUrl: property.imageUrl,
        upi: property.upi ?? undefined,
        upiVerified: property.upiVerified,
        isVerifiedSeller: property.isVerifiedSeller,
        category: property.category,
        zoning: property.landUse ?? property.category ?? undefined,
        landUse: property.landUse ?? undefined,
        tenureType: property.tenureType ?? undefined,
        hasRoadAccess: property.hasRoadAccess,
        hasWater: property.hasWater,
        hasElectricity: property.hasElectricity,
      });
    }
  };

  const handleToggleFavorite = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    toggleFavorite(property.id);
  };

  const cardContent = (
    <article
      className={`bg-white dark:bg-[#111A29] rounded-2xl overflow-hidden border transition-all duration-200 group ${
        isActive
          ? 'border-teal-500 ring-2 ring-teal-500/30 shadow-md'
          : 'border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md'
      } ${isDashboard ? 'flex flex-col sm:flex-row h-auto sm:h-44' : 'flex flex-col h-full'}`}
      onMouseEnter={() => onHover?.(property.id)}
      onMouseLeave={() => onHover?.(null)}
    >
      {/* 1. Image Container */}
      <div
        className={`relative overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0 ${
          isDashboard
            ? 'w-full sm:w-44 h-44 sm:h-full'
            : size === 'sm'
            ? 'aspect-[16/10]'
            : 'aspect-[16/10]'
        }`}
      >
        {!imgError && property.imageUrl ? (
          <img
            src={property.imageUrl}
            alt={property.title}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0E2038] to-[#1B395F] text-slate-300 p-4 text-center">
            <ImageOff size={22} className="mb-1.5 text-teal-400/80" />
            <span className="text-[11px] font-bold tracking-wide text-slate-200 line-clamp-1">
              GW LAND Parcel
            </span>
          </div>
        )}

        {/* Image Badges & Action Buttons */}
        {!isDashboard && (
          <>
            {(property.tag === 'FEATURED' || property.upiVerified === true) && (
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-black/55 via-black/20 to-transparent" />
            )}

            <div className="absolute bottom-2.5 left-2.5 right-2.5 flex flex-wrap items-center gap-1.5 z-10 pointer-events-none">
              {property.tag === 'FEATURED' && (
                <span className="text-[10px] tracking-wider font-extrabold px-2 py-0.5 rounded-md bg-[#0E2038]/95 text-white shadow-xs">
                  FEATURED
                </span>
              )}
              {property.upiVerified === true && (
                <span className="text-[10px] tracking-wider font-extrabold px-2 py-0.5 rounded-md bg-emerald-700/95 text-white shadow-xs inline-flex items-center gap-1">
                  <ShieldCheck size={11} /> VERIFIED TITLE
                </span>
              )}
            </div>

            <div className="absolute top-2.5 right-2.5 z-10 flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleToggleCompare}
                aria-label={isCompared ? 'Remove from comparison' : 'Add to comparison'}
                aria-pressed={isCompared}
                title={isCompared ? 'Remove from comparison' : 'Compare plot'}
                className={`p-2 rounded-xl backdrop-blur-md shadow-xs hover:scale-105 active:scale-95 transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-teal-500 ${
                  isCompared
                    ? 'bg-teal-600 text-white shadow-sm shadow-teal-600/30'
                    : 'bg-white/95 dark:bg-slate-900/90 text-slate-700 dark:text-slate-200 hover:text-teal-600'
                }`}
              >
                {isCompared ? <Check size={14} /> : <ArrowRightLeft size={14} />}
              </button>

              <button
                type="button"
                onClick={handleToggleFavorite}
                aria-label={favorited ? 'Remove from favorites' : 'Save to favorites'}
                aria-pressed={favorited}
                title={isAuthenticated ? (favorited ? 'Saved in Favorites' : 'Save Favorite') : 'Sign in to save favorites'}
                className={`p-2 rounded-xl backdrop-blur-md shadow-xs hover:scale-105 active:scale-95 transition-all duration-150 cursor-pointer focus:outline-none focus:ring-2 focus:ring-rose-500 ${
                  favorited
                    ? 'bg-rose-50 dark:bg-rose-950/90 text-rose-600'
                    : 'bg-white/95 dark:bg-slate-900/90 text-slate-600 dark:text-slate-300 hover:text-rose-500'
                }`}
              >
                <Heart
                  size={14}
                  className={favorited ? 'fill-rose-500 text-rose-500' : ''}
                />
              </button>
            </div>
          </>
        )}
      </div>

      {/* 2. Content Zone */}
      <div className="p-4 flex flex-col justify-between flex-grow min-w-0">
        <div className="space-y-1.5">
          {/* Prominent Price */}
          <div className="flex justify-between items-baseline gap-2">
            <h3 className="text-base sm:text-lg font-black text-[#0E2038] dark:text-white tracking-tight tabular-nums truncate">
              {formatPrice(property.price, property.priceUsd)}
            </h3>

            {isDashboard && (
              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 shrink-0">
                Active
              </span>
            )}
          </div>

          {/* Title */}
          <h4 className="text-xs sm:text-sm font-bold text-slate-800 dark:text-slate-100 line-clamp-2 min-h-[2.25rem] group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors">
            <Highlight text={property.title} query={highlight} />
          </h4>

          {/* Location (Sector, District) */}
          <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400 text-xs truncate">
            <MapPin size={12} className="text-teal-600 dark:text-teal-400 shrink-0" />
            <span className="truncate">
              <Highlight text={property.location} query={highlight} />
            </span>
          </div>
        </div>

        {/* 3. Footer Section */}
        {isDashboard ? (
          <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/80 mt-3 text-xs">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-semibold tabular-nums">
              <Maximize2 size={12} className="text-slate-400 shrink-0" />
              <span>{formatSize(property.sizeValue, property.sizeUnit)}</span>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onEdit?.(property.id)}
                aria-label="Edit parcel details"
                className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-teal-600 dark:hover:text-teal-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
                title="Edit parcel details"
              >
                <Edit size={13} />
              </button>
              <button
                type="button"
                onClick={() => onDelete?.(property.id)}
                aria-label="Remove listing"
                className="p-1.5 text-slate-600 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors cursor-pointer"
                title="Remove listing"
              >
                <Trash2 size={13} />
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-1.5 text-slate-600 dark:text-slate-400 font-semibold tabular-nums min-w-0">
              <Maximize2 size={12} className="text-slate-400 shrink-0" />
              <span className="truncate">{formatSize(property.sizeValue, property.sizeUnit)}</span>
            </div>

            <span className="font-extrabold text-teal-700 dark:text-teal-400 group-hover:text-teal-800 dark:group-hover:text-teal-300 transition-colors inline-flex items-center gap-1 shrink-0">
              View Details
              <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
            </span>
          </div>
        )}
      </div>
    </article>
  );

  if (isDashboard) {
    return cardContent;
  }

  return (
    <Link
      to={`/properties/${property.slug || property.id}`}
      className="block h-full focus:outline-none focus:ring-2 focus:ring-teal-500 rounded-2xl"
    >
      {cardContent}
    </Link>
  );
};
