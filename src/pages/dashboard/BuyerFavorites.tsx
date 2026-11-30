import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Heart, RefreshCw } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PropertyCard } from '@/components/ui/Card';
import { PropertyGridSkeleton } from '@/components/properties/PropertySkeletons';
import { useFavorites } from '@/components/favorites/FavoritesContext';
import * as favoritesApi from '@/api/favorites';
import { ApiError } from '@/api/client';
import { adaptListingSummary } from '@/utils/listingAdapters';
import type { Property } from '@/types/property';

export const BuyerFavorites: React.FC = () => {
  const navigate = useNavigate();
  const { favoriteIds, refreshFavorites } = useFavorites();
  const [favorites, setFavorites] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadFavorites = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await favoritesApi.getFavorites();
      setFavorites((res?.favorites || []).map(adaptListingSummary));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to load saved properties.');
      setFavorites([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFavorites();
    refreshFavorites();
  }, [loadFavorites, refreshFavorites]);

  // Filter live by favoriteIds so removing a heart removes the card right away
  const visibleFavorites = useMemo(
    () => favorites.filter((p) => favoriteIds.has(p.id)),
    [favorites, favoriteIds]
  );

  return (
    <div className="p-1 sm:p-6 lg:p-8 bg-slate-50/50 dark:bg-transparent min-h-screen w-full min-w-0 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">Saved Favorites</h2>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
            Land parcels you&apos;ve bookmarked to compare or revisit later ({visibleFavorites.length}).
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/properties')}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[#1B395F] text-white text-xs font-bold hover:bg-[#152d4b] transition-colors cursor-pointer"
        >
          Browse More Parcels
        </button>
      </div>

      {error && (
        <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 flex items-center justify-between gap-3">
          <p className="text-xs font-semibold text-red-700 dark:text-red-300">{error}</p>
          <button
            type="button"
            onClick={loadFavorites}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-red-600 text-white text-xs font-bold hover:bg-red-700 cursor-pointer shrink-0"
          >
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}

      {loading ? (
        <PropertyGridSkeleton
          count={3}
          columnsClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
        />
      ) : visibleFavorites.length === 0 ? (
        <div className="bg-white dark:bg-[#111A29] rounded-2xl border border-slate-200 dark:border-slate-800 p-12 text-center space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto">
            <Heart size={20} className="text-slate-400" />
          </div>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">No saved favorites yet</p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            Tap the heart icon on any land parcel to save it here for quick access and comparison.
          </p>
          <button
            type="button"
            onClick={() => navigate('/properties')}
            className="mt-2 px-4 py-2 rounded-xl bg-[#54B5BB] text-white text-xs font-bold hover:opacity-95 transition-opacity cursor-pointer"
          >
            Explore Rwanda Land Catalog
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleFavorites.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
};
