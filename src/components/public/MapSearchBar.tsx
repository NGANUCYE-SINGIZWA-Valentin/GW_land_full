import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import {
  Search,
  X,
  MapPin,
  Building,
  Home,
  Trees,
  Compass,
  Navigation,
  ArrowRight,
  Clock,
  Loader2,
  Sparkles,
} from 'lucide-react';
import { Property, PropertyCategory } from '@/types/property';
import { formatCompactPrice } from '@/utils/format';

export interface LocationSuggestion {
  id: string;
  title: string;
  subtitle: string;
  type: 'district' | 'sector' | 'landmark' | 'property' | 'geocode';
  coords: [number, number];
  zoom: number;
  category?: PropertyCategory;
  price?: number;
  imageUrl?: string;
  propertyId?: string;
}

// Comprehensive database of Rwandan Districts, Major Sectors & Key Landmarks with accurate geographic centroids
const RWANDA_LOCATIONS: LocationSuggestion[] = [
  // --- Kigali City Districts ---
  {
    id: 'dist-gasabo',
    title: 'Gasabo District',
    subtitle: 'Kigali City, Rwanda',
    type: 'district',
    coords: [-1.8890, 30.1333],
    zoom: 13,
  },
  {
    id: 'dist-kicukiro',
    title: 'Kicukiro District',
    subtitle: 'Kigali City, Rwanda',
    type: 'district',
    coords: [-1.9900, 30.1080],
    zoom: 13,
  },
  {
    id: 'dist-nyarugenge',
    title: 'Nyarugenge District',
    subtitle: 'Kigali City, Rwanda',
    type: 'district',
    coords: [-1.9800, 30.0400],
    zoom: 13,
  },

  // --- Prominent Kigali Sectors & Neighborhoods ---
  {
    id: 'sec-kimironko',
    title: 'Kimironko',
    subtitle: 'Gasabo District, Kigali City',
    type: 'sector',
    coords: [-1.9489, 30.1264],
    zoom: 15,
  },
  {
    id: 'sec-remera',
    title: 'Remera',
    subtitle: 'Gasabo District, Kigali City',
    type: 'sector',
    coords: [-1.9587, 30.1113],
    zoom: 15,
  },
  {
    id: 'sec-kacyiru',
    title: 'Kacyiru',
    subtitle: 'Gasabo District, Kigali City (Embassy & Gov zone)',
    type: 'sector',
    coords: [-1.9360, 30.0827],
    zoom: 15,
  },
  {
    id: 'sec-gisozi',
    title: 'Gisozi',
    subtitle: 'Gasabo District, Kigali City',
    type: 'sector',
    coords: [-1.9217, 30.0638],
    zoom: 15,
  },
  {
    id: 'sec-nyarutarama',
    title: 'Nyarutarama',
    subtitle: 'Gasabo District, Kigali City (Prime Residential)',
    type: 'sector',
    coords: [-1.9369, 30.1008],
    zoom: 15,
  },
  {
    id: 'sec-kibagabaga',
    title: 'Kibagabaga',
    subtitle: 'Gasabo District, Kigali City',
    type: 'sector',
    coords: [-1.9333, 30.1167],
    zoom: 15,
  },
  {
    id: 'sec-kagugu',
    title: 'Kagugu',
    subtitle: 'Gasabo District, Kigali City',
    type: 'sector',
    coords: [-1.9056, 30.0889],
    zoom: 15,
  },
  {
    id: 'sec-kinyinya',
    title: 'Kinyinya',
    subtitle: 'Gasabo District, Kigali City',
    type: 'sector',
    coords: [-1.9167, 30.1000],
    zoom: 15,
  },
  {
    id: 'sec-rusororo',
    title: 'Rusororo (Intare / Kabuga)',
    subtitle: 'Gasabo District, Kigali City',
    type: 'sector',
    coords: [-1.9694, 30.1986],
    zoom: 14,
  },
  {
    id: 'sec-ndera',
    title: 'Ndera',
    subtitle: 'Gasabo District, Kigali City',
    type: 'sector',
    coords: [-1.9500, 30.1800],
    zoom: 14,
  },
  {
    id: 'sec-bumbogo',
    title: 'Bumbogo',
    subtitle: 'Gasabo District, Kigali City',
    type: 'sector',
    coords: [-1.9000, 30.1500],
    zoom: 14,
  },
  {
    id: 'sec-kiyovu',
    title: 'Kiyovu',
    subtitle: 'Nyarugenge District, Kigali City (Central Prime)',
    type: 'sector',
    coords: [-1.9567, 30.0617],
    zoom: 15,
  },
  {
    id: 'sec-nyamirambo',
    title: 'Nyamirambo',
    subtitle: 'Nyarugenge District, Kigali City',
    type: 'sector',
    coords: [-1.9847, 30.0483],
    zoom: 15,
  },
  {
    id: 'sec-muhima',
    title: 'Muhima',
    subtitle: 'Nyarugenge District, Kigali City',
    type: 'sector',
    coords: [-1.9450, 30.0550],
    zoom: 15,
  },
  {
    id: 'sec-kimisagara',
    title: 'Kimisagara',
    subtitle: 'Nyarugenge District, Kigali City',
    type: 'sector',
    coords: [-1.9550, 30.0350],
    zoom: 15,
  },
  {
    id: 'sec-kanombe',
    title: 'Kanombe',
    subtitle: 'Kicukiro District, Kigali City',
    type: 'sector',
    coords: [-1.9778, 30.1550],
    zoom: 15,
  },
  {
    id: 'sec-kicukiro-center',
    title: 'Kicukiro (Centre)',
    subtitle: 'Kicukiro District, Kigali City',
    type: 'sector',
    coords: [-1.9860, 30.1040],
    zoom: 15,
  },
  {
    id: 'sec-niboye',
    title: 'Niboye',
    subtitle: 'Kicukiro District, Kigali City',
    type: 'sector',
    coords: [-1.9750, 30.1000],
    zoom: 15,
  },
  {
    id: 'sec-kagarama',
    title: 'Kagarama',
    subtitle: 'Kicukiro District, Kigali City',
    type: 'sector',
    coords: [-1.9850, 30.0900],
    zoom: 15,
  },
  {
    id: 'sec-gikondo',
    title: 'Gikondo',
    subtitle: 'Kicukiro District, Kigali City',
    type: 'sector',
    coords: [-1.9722, 30.0768],
    zoom: 15,
  },
  {
    id: 'sec-gatenga',
    title: 'Gatenga',
    subtitle: 'Kicukiro District, Kigali City',
    type: 'sector',
    coords: [-1.9800, 30.0750],
    zoom: 15,
  },
  {
    id: 'sec-gahanga',
    title: 'Gahanga',
    subtitle: 'Kicukiro District, Kigali City (Cricket Stadium)',
    type: 'sector',
    coords: [-2.0300, 30.1000],
    zoom: 14,
  },
  {
    id: 'sec-masaka',
    title: 'Masaka',
    subtitle: 'Kicukiro District, Kigali City (Hospital area)',
    type: 'sector',
    coords: [-1.9964, 30.2117],
    zoom: 14,
  },

  // --- Major Districts & Secondary Cities Across Rwanda ---
  {
    id: 'dist-rubavu',
    title: 'Rubavu (Gisenyi)',
    subtitle: 'Western Province, Lake Kivu shoreline',
    type: 'district',
    coords: [-1.6886, 29.2614],
    zoom: 13,
  },
  {
    id: 'dist-musanze',
    title: 'Musanze (Ruhengeri)',
    subtitle: 'Northern Province, Volcanoes gateway',
    type: 'district',
    coords: [-1.5000, 29.6333],
    zoom: 13,
  },
  {
    id: 'dist-bugesera',
    title: 'Bugesera (Nyamata)',
    subtitle: 'Eastern Province, Near New Airport',
    type: 'district',
    coords: [-2.1489, 30.0883],
    zoom: 13,
  },
  {
    id: 'dist-rwamagana',
    title: 'Rwamagana',
    subtitle: 'Eastern Province, Lake Muhazi corridor',
    type: 'district',
    coords: [-1.9500, 30.4333],
    zoom: 13,
  },
  {
    id: 'dist-huye',
    title: 'Huye (Butare)',
    subtitle: 'Southern Province, University City',
    type: 'district',
    coords: [-2.6000, 29.7400],
    zoom: 13,
  },
  {
    id: 'dist-muhanga',
    title: 'Muhanga (Gitarama)',
    subtitle: 'Southern Province, Central hub',
    type: 'district',
    coords: [-2.0800, 29.7556],
    zoom: 13,
  },
  {
    id: 'dist-karongi',
    title: 'Karongi (Kibuye)',
    subtitle: 'Western Province, Lake Kivu resorts',
    type: 'district',
    coords: [-2.0600, 29.3500],
    zoom: 13,
  },
  {
    id: 'dist-rusizi',
    title: 'Rusizi (Cyangugu)',
    subtitle: 'Western Province, Lake Kivu & border',
    type: 'district',
    coords: [-2.4833, 28.9000],
    zoom: 13,
  },
  {
    id: 'dist-kayonza',
    title: 'Kayonza',
    subtitle: 'Eastern Province, Akagera gateway',
    type: 'district',
    coords: [-1.9333, 30.5500],
    zoom: 13,
  },
  {
    id: 'dist-gicumbi',
    title: 'Gicumbi (Byumba)',
    subtitle: 'Northern Province, Highlands',
    type: 'district',
    coords: [-1.6000, 30.0833],
    zoom: 13,
  },
  {
    id: 'dist-nyagatare',
    title: 'Nyagatare',
    subtitle: 'Eastern Province, Farmland & Ranches',
    type: 'district',
    coords: [-1.2983, 30.3250],
    zoom: 13,
  },
  {
    id: 'dist-kamonyi',
    title: 'Kamonyi',
    subtitle: 'Southern Province, Near Nyabarongo',
    type: 'district',
    coords: [-1.9833, 29.9167],
    zoom: 13,
  },

  // --- Iconic Landmarks & Anchors ---
  {
    id: 'lm-kcc',
    title: 'Kigali Convention Centre',
    subtitle: 'KG 2 Roundabout, Kimihurura, Kigali',
    type: 'landmark',
    coords: [-1.9536, 30.0934],
    zoom: 16,
  },
  {
    id: 'lm-arena',
    title: 'BK Arena & Amahoro Stadium',
    subtitle: 'Remera Sports District, Kigali',
    type: 'landmark',
    coords: [-1.9533, 30.1147],
    zoom: 16,
  },
  {
    id: 'lm-airport',
    title: 'Kigali International Airport (KGL)',
    subtitle: 'Kanombe, Kigali',
    type: 'landmark',
    coords: [-1.9686, 30.1394],
    zoom: 15,
  },
  {
    id: 'lm-golf',
    title: 'Kigali Golf Club Resort',
    subtitle: 'Nyarutarama, Gasabo, Kigali',
    type: 'landmark',
    coords: [-1.9385, 30.1040],
    zoom: 16,
  },
];

const POPULAR_SEARCH_PILLS = [
  { name: 'Gasabo', id: 'dist-gasabo' },
  { name: 'Kicukiro', id: 'dist-kicukiro' },
  { name: 'Nyarugenge', id: 'dist-nyarugenge' },
  { name: 'Kimironko', id: 'sec-kimironko' },
  { name: 'Nyarutarama', id: 'sec-nyarutarama' },
  { name: 'Rubavu', id: 'dist-rubavu' },
  { name: 'Musanze', id: 'dist-musanze' },
  { name: 'Bugesera', id: 'dist-bugesera' },
];

export interface MapSearchBarProps {
  onLocationSelect: (coords: [number, number], zoom: number, label: string, propertyId?: string) => void;
  properties?: Property[];
  className?: string;
  placeholder?: string;
}

export const MapSearchBar: React.FC<MapSearchBarProps> = ({
  onLocationSelect,
  properties = [],
  className = '',
  placeholder = 'Search location, district, sector, or property...',
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isGeocoding, setIsGeocoding] = useState(false);
  const [externalResults, setExternalResults] = useState<LocationSuggestion[]>([]);
  const [recentSearches, setRecentSearches] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('gw_recent_map_searches');
      return stored ? JSON.parse(stored).slice(0, 4) : ['Gasabo', 'Kimironko', 'Kicukiro'];
    } catch {
      return ['Gasabo', 'Kimironko', 'Kicukiro'];
    }
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  // Keyboard shortcut listener: Focus search with "/" or "Ctrl+K" / "Cmd+K"
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        (e.key === '/' && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') ||
        ((e.metaKey || e.ctrlKey) && e.key === 'k')
      ) {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Live matching against local Rwandan locations dataset
  const localMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return RWANDA_LOCATIONS.filter((loc) => {
      return loc.title.toLowerCase().includes(q) || loc.subtitle.toLowerCase().includes(q);
    }).slice(0, 6);
  }, [query]);

  // Live matching against listed properties currently mapped
  const propertyMatches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return properties
      .filter((p) => {
        if (typeof p.lat !== 'number' || typeof p.lng !== 'number') return false;
        const text = `${p.title} ${p.location} ${p.slug || ''} ${p.category || ''}`.toLowerCase();
        return text.includes(q);
      })
      .slice(0, 4)
      .map(
        (p): LocationSuggestion => ({
          id: `prop-${p.id}`,
          title: p.title,
          subtitle: `${p.location} • ${formatCompactPrice(p.price)} RWF`,
          type: 'property',
          coords: [p.lat!, p.lng!],
          zoom: 16,
          category: p.category,
          price: p.price,
          imageUrl: p.imageUrl,
          propertyId: p.id,
        })
      );
  }, [query, properties]);

  // Debounced OpenStreetMap Nominatim geocoding fallback for specific Rwandan addresses/places
  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setExternalResults([]);
      setIsGeocoding(false);
      return;
    }

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    const timeout = setTimeout(async () => {
      setIsGeocoding(true);
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          trimmed
        )}&countrycodes=rw&limit=4&addressdetails=1`;
        const res = await fetch(url, {
          signal: controller.signal,
          headers: {
            'Accept-Language': 'en,fr,rw',
          },
        });
        if (!res.ok) throw new Error('Geocode failed');
        const data = await res.json();
        if (Array.isArray(data)) {
          const suggestions: LocationSuggestion[] = data.map((item: any, idx: number) => {
            const displayName = item.display_name || '';
            const parts = displayName.split(',').map((s: string) => s.trim());
            const primaryTitle = parts[0] || trimmed;
            const subtitle = parts.slice(1, 4).join(', ') || 'Rwanda';

            return {
              id: `geo-${item.place_id || idx}`,
              title: primaryTitle,
              subtitle,
              type: 'geocode',
              coords: [parseFloat(item.lat), parseFloat(item.lon)],
              zoom: 15,
            };
          });
          setExternalResults(suggestions);
        }
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          setExternalResults([]);
        }
      } finally {
        setIsGeocoding(false);
      }
    }, 280);

    return () => {
      clearTimeout(timeout);
      controller.abort();
    };
  }, [query]);

  // Combined list of suggestions
  const allSuggestions = useMemo(() => {
    const combined: LocationSuggestion[] = [];
    const seen = new Set<string>();

    const addIfNew = (item: LocationSuggestion) => {
      const key = `${item.coords[0].toFixed(3)},${item.coords[1].toFixed(3)}`;
      if (!seen.has(key)) {
        seen.add(key);
        combined.push(item);
      }
    };

    propertyMatches.forEach(addIfNew);
    localMatches.forEach(addIfNew);
    externalResults.forEach(addIfNew);

    return combined.slice(0, 8);
  }, [propertyMatches, localMatches, externalResults]);

  // Reset selected index when suggestions update
  useEffect(() => {
    setSelectedIndex(0);
  }, [allSuggestions]);

  const handleSelectSuggestion = useCallback(
    (item: LocationSuggestion) => {
      setQuery(item.title);
      setIsOpen(false);
      inputRef.current?.blur();

      // Save to recent searches
      setRecentSearches((prev) => {
        const updated = [item.title, ...prev.filter((p) => p !== item.title)].slice(0, 5);
        try {
          localStorage.setItem('gw_recent_map_searches', JSON.stringify(updated));
        } catch {
          // ignore localStorage errors
        }
        return updated;
      });

      onLocationSelect(item.coords, item.zoom, item.title, item.propertyId);
    },
    [onLocationSelect]
  );

  const handleClear = () => {
    setQuery('');
    setIsOpen(true);
    setExternalResults([]);
    inputRef.current?.focus();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!isOpen) setIsOpen(true);
      else setSelectedIndex((prev) => (prev + 1) % (allSuggestions.length || 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev - 1 + (allSuggestions.length || 1)) % (allSuggestions.length || 1));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (allSuggestions[selectedIndex]) {
        handleSelectSuggestion(allSuggestions[selectedIndex]);
      } else if (localMatches[0]) {
        handleSelectSuggestion(localMatches[0]);
      }
    } else if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
    }
  };

  const getSuggestionIcon = (type: LocationSuggestion['type'], category?: PropertyCategory) => {
    switch (type) {
      case 'district':
        return <Compass size={15} className="text-teal-600 dark:text-teal-400 shrink-0" />;
      case 'sector':
        return <MapPin size={15} className="text-[#54B5BB] shrink-0" />;
      case 'landmark':
        return <Building size={15} className="text-blue-600 dark:text-blue-400 shrink-0" />;
      case 'property':
        if (category === 'house') {
          return <Home size={15} className="text-teal-600 shrink-0" />;
        }
        if (category === 'commercial') {
          return <Building size={15} className="text-indigo-600 shrink-0" />;
        }
        return <Trees size={15} className="text-emerald-600 shrink-0" />;
      default:
        return <Navigation size={15} className="text-slate-500 shrink-0" />;
    }
  };

  const getTypeBadge = (type: LocationSuggestion['type']) => {
    switch (type) {
      case 'district':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 text-[#127277] dark:text-[#54B5BB] border border-teal-200/50 dark:border-teal-800/40">
            District
          </span>
        );
      case 'sector':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
            Sector
          </span>
        );
      case 'landmark':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300">
            Landmark
          </span>
        );
      case 'property':
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200/50">
            Listing
          </span>
        );
      default:
        return (
          <span className="text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-500">
            Place
          </span>
        );
    }
  };

  return (
    <div
      ref={containerRef}
      className={`relative z-[1000] w-full max-w-[280px] sm:max-w-[340px] md:max-w-[380px] select-none font-sans ${className}`}
    >
      {/* 🔍 Search Input Bar */}
      <div className="relative flex items-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-200 focus-within:ring-2 focus-within:ring-[#54B5BB]/60 focus-within:border-[#54B5BB]">
        <div className="pl-3.5 pr-1.5 flex items-center pointer-events-none text-slate-400 dark:text-slate-500">
          {isGeocoding ? (
            <Loader2 size={16} className="animate-spin text-[#54B5BB]" />
          ) : (
            <Search size={16} className="text-slate-500 dark:text-slate-400" />
          )}
        </div>

        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          aria-label="Predictive location search"
          aria-autocomplete="list"
          aria-expanded={isOpen}
          className="w-full bg-transparent py-2.5 pr-9 text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none"
        />

        {query ? (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-2.5 p-1 rounded-full text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            title="Clear search"
          >
            <X size={14} />
          </button>
        ) : (
          <div className="hidden sm:flex items-center absolute right-2.5 pointer-events-none">
            <kbd className="text-[10px] font-mono px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded text-slate-400 dark:text-slate-400">
              /
            </kbd>
          </div>
        )}
      </div>

      {/* 📋 Autocomplete Suggestions Dropdown */}
      {isOpen && (
        <div className="absolute top-full mt-2 left-0 w-full max-h-[380px] overflow-y-auto rounded-2xl bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 shadow-2xl p-2 z-[1010] animate-in fade-in slide-in-from-top-2 duration-150 custom-scrollbar">
          {query.trim().length === 0 ? (
            /* Empty state: Quick popular Rwandan locations pills & recent searches */
            <div className="p-2 space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2 px-1">
                  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <Sparkles size={12} className="text-amber-500" />
                    Popular Locations
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_SEARCH_PILLS.map((pill) => {
                    const match = RWANDA_LOCATIONS.find((loc) => loc.id === pill.id);
                    if (!match) return null;
                    return (
                      <button
                        key={pill.id}
                        type="button"
                        onClick={() => handleSelectSuggestion(match)}
                        className="flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-semibold bg-slate-100 dark:bg-slate-800/80 hover:bg-[#54B5BB]/15 text-slate-700 dark:text-slate-200 hover:text-[#127277] dark:hover:text-[#54B5BB] border border-slate-200/60 dark:border-slate-700/60 transition-colors cursor-pointer"
                      >
                        <MapPin size={11} className="text-[#54B5BB]" />
                        <span>{pill.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {recentSearches.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center gap-1 mb-1.5 px-1">
                    <Clock size={12} />
                    Recent Searches
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {recentSearches.map((name) => {
                      const match = RWANDA_LOCATIONS.find(
                        (loc) => loc.title.toLowerCase().includes(name.toLowerCase())
                      );
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => {
                            if (match) {
                              handleSelectSuggestion(match);
                            } else {
                              setQuery(name);
                            }
                          }}
                          className="flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          <span>{name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          ) : allSuggestions.length > 0 ? (
            /* Results List */
            <div className="space-y-0.5">
              <div className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center justify-between">
                <span>Matching Places ({allSuggestions.length})</span>
                <span className="text-[10px] text-slate-400 font-normal">Press Enter to re-center</span>
              </div>
              {allSuggestions.map((item, idx) => {
                const isSelected = idx === selectedIndex;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handleSelectSuggestion(item)}
                    onMouseEnter={() => setSelectedIndex(idx)}
                    className={`w-full flex items-center gap-2.5 p-2 rounded-xl text-left transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-slate-100 dark:bg-slate-800/90 text-slate-900 dark:text-white'
                        : 'text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 shrink-0">
                      {getSuggestionIcon(item.type, item.category)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs sm:text-sm truncate">
                          {item.title}
                        </span>
                        {getTypeBadge(item.type)}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.subtitle}
                      </p>
                    </div>

                    <ArrowRight
                      size={14}
                      className={`shrink-0 transition-transform ${
                        isSelected ? 'translate-x-0.5 text-[#54B5BB]' : 'text-slate-300 dark:text-slate-600'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          ) : (
            /* No results state */
            <div className="p-4 text-center">
              <Compass size={22} className="mx-auto text-slate-400 mb-1.5 opacity-60" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                No location match for "{query}"
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Try searching a district (e.g. Gasabo, Kicukiro, Rubavu) or sector (e.g. Kimironko, Kacyiru).
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
