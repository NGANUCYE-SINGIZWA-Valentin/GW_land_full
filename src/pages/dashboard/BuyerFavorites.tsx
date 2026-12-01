import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Heart, RefreshCw, Search, ArrowUpDown } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { PropertyCard } from '@/components/ui/Card';
import { PropertyGridSkeleton } from '@/components/properties/PropertySkeletons';
import { useFavorites } from '@/components/favorites/FavoritesContext';
import * as favoritesApi from '@/api/favorites';
import { ApiError } from '@/api/client';
import { adaptListingSummary, toSqm } from '@/utils/listingAdapters';
import type { Property } from '@/types/property';

type FavSort = 'recent' | 'price_asc' | 'price_desc' | 'size_desc';

export const BuyerFavorites: React.FC = () => {
  const navigate = useNavigate();
  const { favoriteIds, refreshFavorites } = useFavorites();
  const [favorites, setFavorites] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [sortBy, setSortBy] = useState<FavSort>('recent');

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

  const visibleFavorites = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = favorites.filter((p) => {
      if (!favoriteIds.has(p.id)) return false;
      if (!q) return true;
      return (
        p.title.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q) ||
        (p.upi || '').toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price_asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price_desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'size_desc') {
      return [...list].sort((a, b) => toSqm(b.sizeValue, b.sizeUnit) - toSqm(a.sizeValue, a.sizeUnit));
    }
    return list;
  }, [favorites, favoriteIds, query, sortBy]);

  return (
    <div className="w-full min-w-0 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
            Saved Favorites
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
            Land parcels bookmarked to compare or schedule site visits ({visibleFavorites.length}).
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/properties')}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-[#0E2038] dark:bg-teal-600 text-white text-xs font-bold hover:opacity-95 transition-opacity cursor-pointer"
        >
          Browse More Parcels
        </button>
      </div>

      {/* Filter & Sort Bar */}
      {!loading && favorites.length > 0 && (
        <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between p-3.5 rounded-2xl bg-white dark:bg-[#111A29] border border-slate-200/80 dark:border-slate-800/80">
          <div className="relative flex-1 max-w-sm">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search saved parcels by title, district, or UPI..."
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-xs font-medium text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/40"
            />
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 px-3 py-2 text-xs">
            <ArrowUpDown size={13} className="text-teal-600 dark:text-teal-400 shrink-0" />
            <select
              aria-label="Sort saved parcels"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as FavSort)}
              className="bg-transparent font-bold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
            >
              <option value="recent" className="bg-white dark:bg-slate-900">Recently Saved</option>
              <option value="price_asc" className="bg-white dark:bg-slate-900">Price: Low to High</option>
              <option value="price_desc" className="bg-white dark:bg-slate-900">Price: High to Low</option>
              <option value="size_desc" className="bg-white dark:bg-slate-900">Size: Largest First</option>
            </select>
          </div>
        </div>
      )}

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
          <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto">
            <Heart size={20} className="text-slate-400" />
          </div>
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            {query ? 'No saved parcels match your search' : 'No saved favorites yet'}
          </p>
          <p className="text-xs text-slate-400 max-w-sm mx-auto">
            {query
              ? 'Try clearing your search filter to view all bookmarked properties.'
              : 'Tap the heart icon on any land parcel to save it here for quick access and comparison.'}
          </p>
          <button
            type="button"
            onClick={() => (query ? setQuery('') : navigate('/properties'))}
            className="mt-2 px-4 py-2 rounded-xl bg-teal-600 text-white text-xs font-bold hover:bg-teal-700 transition-colors cursor-pointer"
          >
            {query ? 'Reset Search' : 'Explore Rwanda Land Catalog'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {visibleFavorites.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      )}
    </div>
  );
};
