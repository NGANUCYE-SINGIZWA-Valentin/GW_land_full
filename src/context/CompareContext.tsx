import React, { createContext, useContext, useState, useEffect } from 'react';

export interface ComparedPropertyItem {
  id: string;
  slug?: string;
  title: string;
  price?: number;
  price_rwf?: number;
  price_usd?: number;
  location: string;
  district?: string;
  sector?: string;
  sizeValue?: number;
  size_value?: number;
  sizeUnit?: string;
  size_unit?: string;
  imageUrl?: string;
  cover_image?: string;
  images?: string[];
  upi?: string;
  upiVerified?: boolean;
  isVerifiedSeller?: boolean;
  category?: string;
  zoning?: string;
  landUse?: string;
  tenureType?: string;
  hasRoadAccess?: boolean;
  hasWater?: boolean;
  hasElectricity?: boolean;
}

interface CompareContextType {
  comparedItems: ComparedPropertyItem[];
  addToCompare: (property: ComparedPropertyItem) => boolean;
  removeFromCompare: (id: string) => void;
  clearCompare: () => void;
  isInCompare: (id: string) => boolean;
  isCompareDrawerOpen: boolean;
  setIsCompareDrawerOpen: (open: boolean) => void;
}

const CompareContext = createContext<CompareContextType | undefined>(undefined);

const STORAGE_KEY = 'gw_land_compare_items';

export const CompareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [comparedItems, setComparedItems] = useState<ComparedPropertyItem[]>(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const [isCompareDrawerOpen, setIsCompareDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(comparedItems));
    } catch {
      /* ignore storage errors */
    }
  }, [comparedItems]);

  const addToCompare = (property: ComparedPropertyItem): boolean => {
    if (comparedItems.some((item) => item.id === property.id)) {
      return false; // Already in compare
    }
    if (comparedItems.length >= 4) {
      return false; // Max 4 items allowed
    }
    setComparedItems((prev) => [...prev, property]);
    return true;
  };

  const removeFromCompare = (id: string) => {
    setComparedItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCompare = () => {
    setComparedItems([]);
    setIsCompareDrawerOpen(false);
  };

  const isInCompare = (id: string) => {
    return comparedItems.some((item) => item.id === id);
  };

  return (
    <CompareContext.Provider
      value={{
        comparedItems,
        addToCompare,
        removeFromCompare,
        clearCompare,
        isInCompare,
        isCompareDrawerOpen,
        setIsCompareDrawerOpen,
      }}
    >
      {children}
    </CompareContext.Provider>
  );
};

export const useCompare = () => {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error('useCompare must be used within a CompareProvider');
  }
  return context;
};
