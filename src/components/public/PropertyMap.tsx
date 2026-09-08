import React, { useEffect, useMemo, useState, useCallback, useRef } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap, Circle } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { Property, PropertyCategory } from '@/types/property';
import { formatCompactPrice } from '@/utils/format';
import { formatSize } from '@/utils/listingAdapters';
import { useCurrency } from '@/context/CurrencyContext';
import {
  Navigation,
  Layers,
  Maximize2,
  Minimize2,
  Trees,
  Home,
  Building2,
  Check,
  AlertCircle,
  ShieldCheck,
  ArrowRight,
  Sparkles,
  Map as MapIcon,
  Globe,
  Plus,
  Minus,
  Crosshair,
  X,
  Ruler,
} from 'lucide-react';
import { MapMeasureTool } from './MapMeasureTool';
import { MapClusteredMarkers, LocatedProperty } from './MapClusteredMarkers';

export interface PropertyMapProps {
  properties: Property[];
  activeId?: string | null;
  hoveredId?: string | null;
  onHover?: (id: string | null) => void;
  onSelect?: (id: string) => void;
  selectedCategories?: PropertyCategory[];
  onToggleCategory?: (category: PropertyCategory) => void;
  onResetCategories?: () => void;
  showLegend?: boolean;
  defaultLegendOpen?: boolean;
  showGeolocation?: boolean;
  enableClustering?: boolean;
  enableMeasureTool?: boolean;
  className?: string;
  height?: string;
}

// Rwanda default center (Central Kigali)
const RWANDA_CENTER: [number, number] = [-1.9441, 30.0619];

// Category color mappings
export const CATEGORY_CONFIG: Record<PropertyCategory, {
  label: string;
  color: string;
  badgeBg: string;
  badgeText: string;
  borderColor: string;
  icon: typeof Trees;
}> = {
  land: {
    label: 'Land',
    color: '#10B981', // Emerald green
    badgeBg: 'bg-emerald-50 dark:bg-emerald-950/50',
    badgeText: 'text-emerald-700 dark:text-emerald-300',
    borderColor: 'border-emerald-500',
    icon: Trees,
  },
  house: {
    label: 'House',
    color: '#54B5BB', // GW Land Teal
    badgeBg: 'bg-teal-50 dark:bg-teal-950/50',
    badgeText: 'text-[#127277] dark:text-[#54B5BB]',
    borderColor: 'border-[#54B5BB]',
    icon: Home,
  },
  commercial: {
    label: 'Commercial',
    color: '#1B395F', // GW Land Navy
    badgeBg: 'bg-indigo-50 dark:bg-indigo-950/50',
    badgeText: 'text-[#1B395F] dark:text-indigo-300',
    borderColor: 'border-[#1B395F]',
    icon: Building2,
  },
};

// Generate custom modern HTML pin icon for map
const buildCustomPinIcon = (
  property: LocatedProperty,
  isActive: boolean,
  currency: string
) => {
  const cat = property.category || 'land';
  const config = CATEGORY_CONFIG[cat] || CATEGORY_CONFIG.land;
  const pinColor = config.color;

  const displayPrice = currency === 'USD' && property.priceUsd
    ? `$${formatCompactPrice(property.priceUsd)}`
    : `${formatCompactPrice(property.price)} RWF`;

  const borderStyle = isActive
    ? `border: 3px solid #ffffff; box-shadow: 0 0 0 4px ${pinColor}, 0 10px 20px -3px rgba(0,0,0,0.4); transform: translate(-50%, -100%) scale(1.18);`
    : `border: 2px solid #ffffff; box-shadow: 0 4px 12px rgba(15,23,42,0.25); transform: translate(-50%, -100%) scale(1);`;

  return L.divIcon({
    className: 'custom-property-pin-wrapper',
    html: `
      <div style="display:inline-flex;flex-direction:column;align-items:center;transition:all 0.25s cubic-bezier(0.34,1.56,0.64,1);cursor:pointer;${borderStyle}" class="group">
        <div style="background:${pinColor};color:#ffffff;padding:4px 9px;border-radius:9999px;font-size:11px;font-weight:700;display:flex;align-items:center;gap:4px;letter-spacing:0.02em;white-space:nowrap;user-select:none;">
          <span>${displayPrice}</span>
        </div>
        <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${pinColor};margin-top:-1px;"></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
    popupAnchor: [0, -28],
  });
};

// User Location radar pulse icon
const buildUserLocationIcon = () => {
  return L.divIcon({
    className: 'custom-user-location-pin',
    html: `
      <div style="position:relative;width:24px;height:24px;display:flex;align-items:center;justify-content:center;transform:translate(-50%,-50%);">
        <div class="user-radar-pulse" style="position:absolute;width:28px;height:28px;border-radius:50%;background:rgba(59,130,246,0.35);border:1.5px solid rgba(59,130,246,0.6);"></div>
        <div style="width:14px;height:14px;background:#2563EB;border:3px solid #ffffff;border-radius:50%;box-shadow:0 2px 8px rgba(37,99,235,0.6);z-index:2;"></div>
      </div>
    `,
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

// Map auto-fitter when visible points update
const FitToMarkers: React.FC<{ points: [number, number][]; userPosition: [number, number] | null }> = ({ points, userPosition }) => {
  const map = useMap();
  const allPoints = useMemo(() => {
    return userPosition ? [...points, userPosition] : points;
  }, [points, userPosition]);

  const key = allPoints.map(([lat, lng]) => `${lat.toFixed(4)},${lng.toFixed(4)}`).join(';');

  useEffect(() => {
    if (allPoints.length === 0) {
      map.setView(RWANDA_CENTER, 11);
      return;
    }
    if (allPoints.length === 1) {
      map.setView(allPoints[0], 13);
    } else {
      map.fitBounds(L.latLngBounds(allPoints), { padding: [50, 50], maxZoom: 15 });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  return null;
};

// Captures leaflet map instance for imperative controls (zoom, bounds, invalidateSize)
const MapInstanceCapture: React.FC<{ onMapReady: (map: L.Map) => void }> = ({ onMapReady }) => {
  const map = useMap();
  useEffect(() => {
    onMapReady(map);
  }, [map, onMapReady]);
  return null;
};

// Controls resize invalidation when view modes or fullscreen switch
const InvalidateSizeController: React.FC<{ isFullscreen?: boolean }> = ({ isFullscreen }) => {
  const map = useMap();
  useEffect(() => {
    const timer = setTimeout(() => {
      map.invalidateSize();
    }, 200);

    const handleResize = () => {
      map.invalidateSize();
    };

    window.addEventListener('resize', handleResize);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('resize', handleResize);
    };
  }, [map]);

  useEffect(() => {
    const t1 = setTimeout(() => map.invalidateSize(), 50);
    const t2 = setTimeout(() => map.invalidateSize(), 200);
    const t3 = setTimeout(() => map.invalidateSize(), 450);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [isFullscreen, map]);

  return null;
};

// Hover synchronizer between list and map popups
const HoverController: React.FC<{
  hoveredId: string | null | undefined;
  markers: LocatedProperty[];
}> = ({ hoveredId, markers }) => {
  const map = useMap();

  useEffect(() => {
    map.eachLayer((layer) => {
      if (layer instanceof L.Marker && (layer as any).options?.alt === 'property-pin') {
        const markerPropId = (layer as any).options?.propertyId;
        if (hoveredId && markerPropId === hoveredId) {
          layer.openPopup();
        }
      }
    });
  }, [hoveredId, markers, map]);

  return null;
};

// Geolocation trigger component rendered inside MapContainer
const GeolocationHandler: React.FC<{
  panToUserRequested: boolean;
  onPanCompleted: () => void;
  userCoords: [number, number] | null;
}> = ({ panToUserRequested, onPanCompleted, userCoords }) => {
  const map = useMap();

  useEffect(() => {
    if (panToUserRequested && userCoords) {
      map.flyTo(userCoords, 14, { animate: true, duration: 1.2 });
      onPanCompleted();
    }
  }, [panToUserRequested, userCoords, map, onPanCompleted]);

  return null;
};

export const PropertyMap: React.FC<PropertyMapProps> = ({
  properties,
  activeId,
  hoveredId,
  onHover,
  onSelect,
  selectedCategories: propSelectedCategories,
  onToggleCategory: propOnToggleCategory,
  onResetCategories: propOnResetCategories,
  showLegend = true,
  defaultLegendOpen = false,
  showGeolocation = true,
  enableClustering = true,
  enableMeasureTool = true,
  className = '',
  height = '100%',
}) => {
  const navigate = useNavigate();
  const { currency } = useCurrency();

  // Category legend open/closed state (defaults to false so it does not distract the map)
  const [isLegendOpen, setIsLegendOpen] = useState(defaultLegendOpen);

  // Distance Measurement / Ruler Tool state
  const [isMeasuring, setIsMeasuring] = useState(false);

  // Marker Clustering state (enabled by default for optimal performance and clutter reduction)
  const [clusteringEnabled, setClusteringEnabled] = useState(enableClustering);

  // Keep internal clustering state synced with prop
  useEffect(() => {
    setClusteringEnabled(enableClustering);
  }, [enableClustering]);

  // Internal category filtering state if not controlled externally
  const [internalCategories, setInternalCategories] = useState<PropertyCategory[]>([
    'land',
    'house',
    'commercial',
  ]);

  const activeCategories = propSelectedCategories ?? internalCategories;

  const handleToggleCategory = (category: PropertyCategory) => {
    if (propOnToggleCategory) {
      propOnToggleCategory(category);
    } else {
      setInternalCategories((prev) => {
        if (prev.includes(category)) {
          // If only 1 remains, don't allow 0; reset to all
          if (prev.length === 1) return ['land', 'house', 'commercial'];
          return prev.filter((c) => c !== category);
        }
        return [...prev, category];
      });
    }
  };

  const handleResetAllCategories = () => {
    if (propOnResetCategories) {
      propOnResetCategories();
    } else {
      setInternalCategories(['land', 'house', 'commercial']);
    }
  };

  // Map Tile Style ('street' | 'satellite')
  const [mapStyle, setMapStyle] = useState<'street' | 'satellite'>('street');

  // Fullscreen state & map instance tracking
  const [isFullscreen, setIsFullscreen] = useState(false);
  const mapInstanceRef = useRef<L.Map | null>(null);

  const handleMapReady = useCallback((map: L.Map) => {
    mapInstanceRef.current = map;
    (window as any)._gwLandMap = map;
  }, []);

  // Fullscreen toggle handler with HTML5 API + CSS fixed viewport fallback
  const toggleFullscreen = useCallback(() => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) {
        if (mapContainerRef.current?.requestFullscreen && !document.fullscreenElement) {
          mapContainerRef.current.requestFullscreen().catch(() => {
            // Native fullscreen may be restricted in sandbox iframe; CSS fixed viewport works seamlessly
          });
        }
      } else {
        if (document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
      }
      return next;
    });
  }, []);

  // Listen for native fullscreen changes & Escape key
  useEffect(() => {
    const handleFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        if (document.fullscreenElement) {
          document.exitFullscreen?.().catch(() => {});
        }
        setIsFullscreen(false);
      }
    };

    document.addEventListener('fullscreenchange', handleFsChange);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('fullscreenchange', handleFsChange);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isFullscreen]);

  // Lock background scroll when fullscreen is active
  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);

  // Geolocation states
  const [userCoords, setUserCoords] = useState<[number, number] | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [geoNotice, setGeoNotice] = useState<string | null>(null);
  const [panToUserTrigger, setPanToUserTrigger] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Compute category counts
  const categoryCounts = useMemo(() => {
    const counts: Record<PropertyCategory, number> = {
      land: 0,
      house: 0,
      commercial: 0,
    };
    properties.forEach((p) => {
      const cat = p.category || 'land';
      if (counts[cat] !== undefined) {
        counts[cat]++;
      }
    });
    return counts;
  }, [properties]);

  // Filter properties by coordinates and active categories
  const locatedProperties = useMemo(() => {
    return properties.filter((p): p is LocatedProperty => {
      const hasCoords = typeof p.lat === 'number' && typeof p.lng === 'number';
      const cat = p.category || 'land';
      const isCatActive = activeCategories.includes(cat);
      return hasCoords && isCatActive;
    });
  }, [properties, activeCategories]);

  const points: [number, number][] = useMemo(
    () => locatedProperties.map((p) => [p.lat, p.lng]),
    [locatedProperties]
  );

  const defaultCenter: [number, number] = points[0] ?? RWANDA_CENTER;

  // Find Near Me Geolocation Handler
  const handleFindNearMe = useCallback(() => {
    if (!navigator.geolocation) {
      setGeoNotice('Geolocation is not supported by your browser.');
      setTimeout(() => setGeoNotice(null), 4000);
      return;
    }

    setIsLocating(true);
    setGeoNotice(null);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserCoords(coords);
        setIsLocating(false);
        setPanToUserTrigger(true);
        setGeoNotice('Location found! Panned to your position.');
        setTimeout(() => setGeoNotice(null), 3500);
      },
      (err) => {
        console.warn('Geolocation error:', err.message);
        setIsLocating(false);
        // Fallback: Centering to central Kigali
        setUserCoords(RWANDA_CENTER);
        setPanToUserTrigger(true);
        setGeoNotice('GPS permission unavailable. Panned to central Kigali.');
        setTimeout(() => setGeoNotice(null), 4000);
      },
      {
        enableHighAccuracy: true,
        timeout: 9000,
        maximumAge: 60000,
      }
    );
  }, []);

  return (
    <div
      ref={mapContainerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-[9999] w-screen h-screen bg-slate-900 transition-all select-none'
          : `relative w-full overflow-hidden rounded-3xl border border-slate-200 dark:border-slate-800 shadow-md ${className}`
      }
      style={{ height: isFullscreen ? '100vh' : height }}
    >
      {/* 🗺️ React Leaflet Map */}
      <MapContainer
        center={defaultCenter}
        zoom={11}
        scrollWheelZoom
        zoomControl={false}
        className="w-full h-full z-0"
      >
        {mapStyle === 'street' ? (
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            maxZoom={19}
          />
        ) : (
          <>
            <TileLayer
              attribution='Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community'
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              maxZoom={18}
            />
            {/* High-legibility road and boundary label overlay over satellite imagery */}
            <TileLayer
              attribution='&copy; <a href="https://carto.com/attributions">CARTO</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager_only_labels/{z}/{x}/{y}{r}.png"
              maxZoom={18}
              opacity={0.88}
            />
          </>
        )}

        <MapInstanceCapture onMapReady={handleMapReady} />
        <FitToMarkers points={points} userPosition={userCoords} />
        <InvalidateSizeController isFullscreen={isFullscreen} />
        <HoverController hoveredId={hoveredId} markers={locatedProperties} />
        <GeolocationHandler
          panToUserRequested={panToUserTrigger}
          userCoords={userCoords}
          onPanCompleted={() => setPanToUserTrigger(false)}
        />

        {/* User Location Marker */}
        {userCoords && (
          <>
            <Circle
              center={userCoords}
              radius={250}
              pathOptions={{
                color: '#3B82F6',
                fillColor: '#3B82F6',
                fillOpacity: 0.15,
                weight: 1.5,
              }}
            />
            <Marker position={userCoords} icon={buildUserLocationIcon()}>
              <Popup>
                <div className="p-2 text-center text-xs">
                  <p className="font-bold text-blue-600 flex items-center justify-center gap-1">
                    <Navigation size={13} className="text-blue-600 animate-pulse" />
                    Your Current Location
                  </p>
                  <p className="text-slate-500 mt-0.5 text-[11px]">
                    {userCoords[0].toFixed(4)}, {userCoords[1].toFixed(4)}
                  </p>
                </div>
              </Popup>
            </Marker>
          </>
        )}

        {/* Clustered Property Markers */}
        <MapClusteredMarkers
          properties={locatedProperties}
          activeId={activeId}
          hoveredId={hoveredId}
          currency={currency}
          onHover={onHover}
          onSelect={onSelect}
          clusteringEnabled={clusteringEnabled}
        />

        {/* 📏 Interactive Distance Measurement & Ruler Tool */}
        <MapMeasureTool
          isActive={isMeasuring}
          onClose={() => setIsMeasuring(false)}
        />
      </MapContainer>

      {/* 📺 Immersive Fullscreen Top Status Banner */}
      {isFullscreen && (
        <div className="absolute top-4 left-4 z-[1001] flex items-center gap-3 bg-slate-950/90 backdrop-blur-md text-white px-4 py-2.5 rounded-2xl shadow-2xl border border-slate-700/80">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-[#54B5BB] animate-pulse" />
            <span className="font-extrabold text-sm tracking-tight text-white">Full View Experience</span>
          </div>
          <span className="hidden sm:inline text-xs text-slate-400 font-medium">
            ({locatedProperties.length} parcel{locatedProperties.length === 1 ? '' : 's'} displayed)
          </span>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="ml-1 sm:ml-2 flex items-center gap-1.5 text-xs font-bold bg-white/10 hover:bg-white/20 text-white px-3 py-1.5 rounded-xl transition-all cursor-pointer border border-white/15 hover:border-white/30"
            title="Exit Fullscreen (Esc)"
          >
            <Minimize2 size={13} />
            <span>Exit Fullscreen</span>
            <kbd className="hidden md:inline-block text-[10px] bg-black/50 px-1.5 py-0.5 rounded text-slate-300 font-mono">
              Esc
            </kbd>
          </button>
        </div>
      )}

      {/* 🧭 Top-Right Map Controls Toolbar */}
      <div className="absolute top-3 right-3 z-[1000] flex flex-col items-end gap-2">
        {/* Primary Row: Satellite vs. Street View Layer Toggle & Fullscreen Button */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Satellite vs. Street View Layer Toggle Control */}
          <div
            className="flex items-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 rounded-2xl p-1 shadow-md text-xs font-bold"
            role="group"
            aria-label="Map style layer switcher"
          >
            <button
              type="button"
              onClick={() => setMapStyle('street')}
              aria-pressed={mapStyle === 'street'}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                mapStyle === 'street'
                  ? 'bg-gradient-to-r from-[#1B395F] to-[#54B5BB] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title="Switch to Street Map view"
            >
              <MapIcon size={13} />
              <span>Street</span>
            </button>
            <button
              type="button"
              onClick={() => setMapStyle('satellite')}
              aria-pressed={mapStyle === 'satellite'}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
                mapStyle === 'satellite'
                  ? 'bg-gradient-to-r from-[#1B395F] to-[#54B5BB] text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
              title="Switch to Satellite Aerial Imagery view"
            >
              <Globe size={13} />
              <span>Satellite</span>
            </button>
          </div>

          {/* Categories Filter Option Toggle */}
          {showLegend && (
            <button
              type="button"
              onClick={() => setIsLegendOpen((prev) => !prev)}
              title={isLegendOpen ? 'Hide Categories Filter' : 'Filter by Category (Land, House, Commercial)'}
              aria-pressed={isLegendOpen}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-2xl text-xs font-bold transition-all cursor-pointer shadow-md ${
                isLegendOpen
                  ? 'bg-gradient-to-r from-[#1B395F] to-[#54B5BB] text-white shadow-lg ring-2 ring-white/40'
                  : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 hover:text-[#54B5BB] border border-slate-200/90 dark:border-slate-700/80'
              }`}
            >
              <Layers size={13} className={isLegendOpen ? 'text-white' : 'text-[#54B5BB]'} />
              <span className="hidden sm:inline">Categories</span>
              {activeCategories.length < 3 && (
                <span
                  className="w-2 h-2 rounded-full bg-amber-400 shrink-0"
                  title="Filtered category view active"
                />
              )}
            </button>
          )}

          {/* 📏 Measure Distance / Ruler Tool Toggle */}
          {enableMeasureTool && (
            <button
              type="button"
              onClick={() => setIsMeasuring((prev) => !prev)}
              title={
                isMeasuring
                  ? 'Exit Distance Measurement (Esc)'
                  : 'Measure Distance — Click or drag on map to estimate distances between properties & landmarks'
              }
              aria-pressed={isMeasuring}
              className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-2xl text-xs font-bold transition-all cursor-pointer shadow-md ${
                isMeasuring
                  ? 'bg-emerald-600 text-white shadow-lg ring-2 ring-emerald-400/50'
                  : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 hover:text-emerald-600 border border-slate-200/90 dark:border-slate-700/80'
              }`}
            >
              <Ruler
                size={13}
                className={isMeasuring ? 'text-white' : 'text-emerald-600 dark:text-emerald-400'}
              />
              <span className="hidden sm:inline">Measure</span>
            </button>
          )}

          {/* Fullscreen Expansion Button */}
          <button
            type="button"
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit Fullscreen (Esc)' : 'Expand to Fullscreen (immersive view)'}
            aria-label={isFullscreen ? 'Exit Fullscreen' : 'Expand to Fullscreen'}
            className={`p-2 sm:p-2.5 rounded-2xl shadow-md transition-all flex items-center justify-center cursor-pointer ${
              isFullscreen
                ? 'bg-gradient-to-r from-[#1B395F] to-[#54B5BB] text-white shadow-lg ring-2 ring-white/40'
                : 'bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 hover:text-[#54B5BB] border border-slate-200/90 dark:border-slate-700/80'
            }`}
          >
            {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
          </button>
        </div>

        {/* Secondary Row: Find Near Me, Fit Markers, and Zoom Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          {/* Find Near Me Geolocation Button */}
          {showGeolocation && (
            <button
              type="button"
              onClick={handleFindNearMe}
              disabled={isLocating}
              title="Find Near Me — Pan map to your current GPS position"
              className={`flex items-center gap-1.5 px-3 py-2 rounded-2xl text-xs font-bold shadow-md transition-all cursor-pointer ${
                userCoords
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-white/95 dark:bg-slate-900/95 text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800 border border-slate-200/90 dark:border-slate-700/80'
              }`}
            >
              <Navigation
                size={14}
                className={`${isLocating ? 'animate-spin text-blue-500' : userCoords ? 'text-white' : 'text-blue-600 dark:text-blue-400'}`}
              />
              <span className="hidden sm:inline">
                {isLocating ? 'Locating...' : userCoords ? 'Near Me' : 'Find Near Me'}
              </span>
            </button>
          )}

          {/* Fit All Visible Markers */}
          {points.length > 0 && (
            <button
              type="button"
              onClick={() => {
                if (points.length) {
                  mapInstanceRef.current?.fitBounds(L.latLngBounds(points), { padding: [50, 50], maxZoom: 15 });
                }
              }}
              title="Fit all parcels in view"
              aria-label="Fit all parcels in view"
              className="p-2 sm:p-2.5 rounded-2xl bg-white/95 dark:bg-slate-900/95 text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800 hover:text-[#54B5BB] border border-slate-200/90 dark:border-slate-700/80 shadow-md transition-colors flex items-center justify-center cursor-pointer"
            >
              <Crosshair size={15} />
            </button>
          )}

          {/* Zoom In & Out Controls */}
          <div className="flex flex-col bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-700/80 rounded-2xl shadow-md overflow-hidden">
            <button
              type="button"
              onClick={() => mapInstanceRef.current?.zoomIn()}
              title="Zoom In"
              aria-label="Zoom In"
              className="p-2 sm:p-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#54B5BB] transition-colors flex items-center justify-center cursor-pointer border-b border-slate-100 dark:border-slate-800"
            >
              <Plus size={13} />
            </button>
            <button
              type="button"
              onClick={() => mapInstanceRef.current?.zoomOut()}
              title="Zoom Out"
              aria-label="Zoom Out"
              className="p-2 sm:p-2.5 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#54B5BB] transition-colors flex items-center justify-center cursor-pointer"
            >
              <Minus size={13} />
            </button>
          </div>
        </div>
      </div>

      {/* 🏷️ Optional Category Legend (Only shown when explicitly toggled open so it does not distract the map) */}
      {showLegend && isLegendOpen && (
        <div className="absolute top-14 right-3 z-[1000] w-[310px] sm:w-[360px] max-w-[calc(100vw-2rem)]">
          <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 rounded-2xl p-3 shadow-xl ring-1 ring-black/5">
            <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Layers size={13} className="text-[#54B5BB]" />
                <span>Categories</span>
                <span className="text-[10px] font-semibold text-slate-400">
                  ({locatedProperties.length} mapped)
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleResetAllCategories}
                  className="text-[11px] font-semibold text-[#54B5BB] hover:underline cursor-pointer"
                >
                  Show All
                </button>
                <button
                  type="button"
                  onClick={() => setIsLegendOpen(false)}
                  title="Close categories filter"
                  aria-label="Close categories filter"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {/* Interactive Toggle Buttons */}
            <div className="flex flex-wrap sm:flex-nowrap gap-1.5">
              {(['land', 'house', 'commercial'] as PropertyCategory[]).map((catKey) => {
                const config = CATEGORY_CONFIG[catKey];
                const IconComp = config.icon;
                const isSelected = activeCategories.includes(catKey);
                const count = categoryCounts[catKey];

                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => handleToggleCategory(catKey)}
                    className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'border shadow-xs'
                        : 'opacity-40 hover:opacity-75 bg-slate-100 dark:bg-slate-800 border-transparent text-slate-500 dark:text-slate-400'
                    }`}
                    style={
                      isSelected
                        ? {
                            backgroundColor: `${config.color}15`,
                            borderColor: config.color,
                            color: config.color,
                          }
                        : undefined
                    }
                    title={`Click to ${isSelected ? 'hide' : 'show'} ${config.label} (${count})`}
                  >
                    <span
                      className="w-2 h-2 rounded-full shrink-0"
                      style={{ backgroundColor: config.color }}
                    />
                    <IconComp size={12} className="shrink-0" />
                    <span>{config.label}</span>
                    <span className="text-[10px] opacity-75 font-semibold">({count})</span>
                    {isSelected && <Check size={11} className="ml-0.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* 🔔 Geolocation Notice Toast */}
      {geoNotice && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-[1001] bg-slate-900/95 text-white backdrop-blur-md px-3.5 py-2 rounded-xl text-xs font-semibold shadow-xl border border-slate-700 flex items-center gap-2 animate-fade-in">
          <AlertCircle size={14} className="text-[#54B5BB]" />
          <span>{geoNotice}</span>
        </div>
      )}
    </div>
  );
};
