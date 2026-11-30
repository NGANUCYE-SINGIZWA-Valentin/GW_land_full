import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { useAuth } from '@/components/auth/AuthContext';
import * as favoritesApi from '@/api/favorites';

interface FavoritesContextValue {
  favoriteIds: Set<string>;
  loadingFavorites: boolean;
  isFavorited: (listingId: string) => boolean;
  toggleFavorite: (listingId: string) => Promise<boolean>;
  refreshFavorites: () => Promise<void>;
}

const FavoritesContext = createContext<FavoritesContextValue | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loadingFavorites, setLoadingFavorites] = useState(false);

  const refreshFavorites = useCallback(async () => {
    if (!isAuthenticated) {
      setFavoriteIds(new Set());
      return;
    }
    setLoadingFavorites(true);
    try {
      const res = await favoritesApi.getFavorites();
      setFavoriteIds(new Set((res?.favorites || []).map((f) => f.id)));
    } catch {
      /* retain previous set on transient network error */
    } finally {
      setLoadingFavorites(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refreshFavorites();
  }, [refreshFavorites]);

  const isFavorited = useCallback((listingId: string) => favoriteIds.has(listingId), [favoriteIds]);

  const toggleFavorite = useCallback(
    async (listingId: string): Promise<boolean> => {
      if (!isAuthenticated) return false;
      const wasFavorited = favoriteIds.has(listingId);

      // Optimistic update — prevents duplicates via Set and reverts if request fails
      setFavoriteIds((prev) => {
        const next = new Set(prev);
        if (wasFavorited) next.delete(listingId);
        else next.add(listingId);
        return next;
      });

      try {
        if (wasFavorited) await favoritesApi.removeFavorite(listingId);
        else await favoritesApi.addFavorite(listingId);
        window.dispatchEvent(new CustomEvent('gw:favorites-updated'));
        return true;
      } catch {
        setFavoriteIds((prev) => {
          const next = new Set(prev);
          if (wasFavorited) next.add(listingId);
          else next.delete(listingId);
          return next;
        });
        return false;
      }
    },
    [favoriteIds, isAuthenticated]
  );

  return (
    <FavoritesContext.Provider
      value={{ favoriteIds, loadingFavorites, isFavorited, toggleFavorite, refreshFavorites }}
    >
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error('useFavorites must be used within a FavoritesProvider');
  return ctx;
};
