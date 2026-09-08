import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useMap, Marker, Popup, Tooltip } from 'react-leaflet';
import { useNavigate } from 'react-router-dom';
import L from 'leaflet';
import Supercluster from 'supercluster';
import { Property, PropertyCategory } from '@/types/property';
import { formatCompactPrice } from '@/utils/format';
import { formatSize } from '@/utils/listingAdapters';
import { CATEGORY_CONFIG } from './PropertyMap';
import { Sparkles, ShieldCheck } from 'lucide-react';

export type LocatedProperty = Property & { lat: number; lng: number };

export interface MapClusteredMarkersProps {
  properties: LocatedProperty[];
  activeId?: string | null;
  hoveredId?: string | null;
  currency: string;
  onHover?: (id: string | null) => void;
  onSelect?: (id: string) => void;
  clusteringEnabled?: boolean;
}

// Build custom cluster icon with GW Land styling and dynamic badge sizes
const buildClusterIcon = (count: number) => {
  let size = 40;
  let bgClass = 'bg-gradient-to-br from-[#1B395F] to-[#54B5BB]';
  let ringClass = 'ring-4 ring-[#54B5BB]/30';

  if (count >= 50) {
    size = 52;
    bgClass = 'bg-gradient-to-br from-[#0B1A2F] via-[#1B395F] to-[#54B5BB]';
    ringClass = 'ring-4 ring-amber-400/40 animate-pulse';
  } else if (count >= 10) {
    size = 46;
    bgClass = 'bg-gradient-to-br from-[#1B395F] to-[#3B82A5]';
    ringClass = 'ring-4 ring-[#54B5BB]/40';
  }

  const html = `
    <div style="width: ${size}px; height: ${size}px;" class="relative flex items-center justify-center cursor-pointer select-none group transform -translate-x-1/2 -translate-y-1/2">
      <div class="w-full h-full rounded-full ${bgClass} ${ringClass} shadow-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-110 border-2 border-white/90">
        <span class="text-white font-black text-xs sm:text-sm tracking-tight">${count}</span>
      </div>
      <div class="absolute -bottom-1 w-2 h-2 rounded-full bg-white shadow-xs"></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'gw-marker-cluster-pin',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

// Custom individual property pin icon
const buildPropertyPinIcon = (
  property: LocatedProperty,
  isActive: boolean,
  currency: string
) => {
  const cat = property.category || 'land';
  const config = CATEGORY_CONFIG[cat] || CATEGORY_CONFIG.land;
  const pinColor = config.color;

  const displayPrice =
    currency === 'USD' && property.priceUsd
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

export const MapClusteredMarkers: React.FC<MapClusteredMarkersProps> = ({
  properties,
  activeId,
  hoveredId,
  currency,
  onHover,
  onSelect,
  clusteringEnabled = true,
}) => {
  const map = useMap();
  const navigate = useNavigate();

  // Convert properties to GeoJSON Feature collection for Supercluster
  const geojsonPoints = useMemo(() => {
    return properties.map((p) => ({
      type: 'Feature' as const,
      properties: {
        cluster: false,
        propertyId: p.id,
        property: p,
      },
      geometry: {
        type: 'Point' as const,
        coordinates: [p.lng, p.lat] as [number, number],
      },
    }));
  }, [properties]);

  // Supercluster instance
  const supercluster = useMemo(() => {
    const sc = new Supercluster({
      radius: 60,
      maxZoom: 16,
      minPoints: 2,
    });
    sc.load(geojsonPoints);
    return sc;
  }, [geojsonPoints]);

  // Track map bounds and zoom to compute clusters
  const [viewport, setViewport] = useState<{
    bbox: [number, number, number, number];
    zoom: number;
  } | null>(null);

  const updateViewport = useCallback(() => {
    const bounds = map.getBounds();
    const bbox: [number, number, number, number] = [
      bounds.getWest(),
      bounds.getSouth(),
      bounds.getEast(),
      bounds.getNorth(),
    ];
    setViewport({
      bbox,
      zoom: Math.floor(map.getZoom()),
    });
  }, [map]);

  useEffect(() => {
    updateViewport();
    map.on('moveend zoomend', updateViewport);
    return () => {
      map.off('moveend zoomend', updateViewport);
    };
  }, [map, updateViewport]);

  // Compute active clusters
  const clusters = useMemo(() => {
    if (!clusteringEnabled || !viewport) return null;
    return supercluster.getClusters(viewport.bbox, viewport.zoom);
  }, [clusteringEnabled, viewport, supercluster]);

  // Handler to smoothly expand a cluster on click
  const handleClusterClick = useCallback(
    (clusterId: number, lat: number, lng: number) => {
      const expansionZoom = Math.min(
        supercluster.getClusterExpansionZoom(clusterId),
        18
      );
      map.flyTo([lat, lng], expansionZoom, {
        animate: true,
        duration: 0.6,
      });
    },
    [map, supercluster]
  );

  // If clustering is disabled or map hasn't loaded viewport yet, render standard pins
  if (!clusteringEnabled || !clusters) {
    return (
      <>
        {properties.map((property) => (
          <SinglePropertyMarker
            key={property.id}
            property={property}
            isHighlighted={property.id === activeId || property.id === hoveredId}
            currency={currency}
            onHover={onHover}
            onSelect={onSelect}
            navigate={navigate}
          />
        ))}
      </>
    );
  }

  return (
    <>
      {clusters.map((cluster) => {
        const [lng, lat] = cluster.geometry.coordinates;
        const isCluster = cluster.properties.cluster;

        if (isCluster) {
          const clusterId = cluster.id as number ?? cluster.properties.cluster_id;
          const pointCount = cluster.properties.point_count as number;

          return (
            <Marker
              key={`cluster-${clusterId}-${lat.toFixed(4)}-${lng.toFixed(4)}`}
              position={[lat, lng]}
              icon={buildClusterIcon(pointCount)}
              eventHandlers={{
                click: () => handleClusterClick(clusterId, lat, lng),
              }}
            >
              <Tooltip direction="top" offset={[0, -18]} opacity={0.95}>
                <div className="text-center font-sans">
                  <span className="font-extrabold text-xs text-slate-800 dark:text-white">
                    {pointCount} Properties
                  </span>
                  <p className="text-[10px] text-slate-500 font-medium">
                    Click to zoom in
                  </p>
                </div>
              </Tooltip>
            </Marker>
          );
        }

        // Single unclustered property pin
        const property = cluster.properties.property as LocatedProperty;
        const isHighlighted = property.id === activeId || property.id === hoveredId;

        return (
          <SinglePropertyMarker
            key={property.id}
            property={property}
            isHighlighted={isHighlighted}
            currency={currency}
            onHover={onHover}
            onSelect={onSelect}
            navigate={navigate}
          />
        );
      })}
    </>
  );
};

// Subcomponent for rendering individual property pin and detail popup
const SinglePropertyMarker: React.FC<{
  property: LocatedProperty;
  isHighlighted: boolean;
  currency: string;
  onHover?: (id: string | null) => void;
  onSelect?: (id: string) => void;
  navigate: (path: string) => void;
}> = ({ property, isHighlighted, currency, onHover, onSelect, navigate }) => {
  const cat = property.category || 'land';
  const catInfo = CATEGORY_CONFIG[cat] || CATEGORY_CONFIG.land;
  const IconComp = catInfo.icon;

  return (
    <Marker
      position={[property.lat, property.lng]}
      icon={buildPropertyPinIcon(property, isHighlighted, currency)}
      zIndexOffset={isHighlighted ? 1000 : 1}
      eventHandlers={{
        mouseover: () => onHover?.(property.id),
        mouseout: () => onHover?.(null),
        click: () => onSelect?.(property.id),
      }}
      {...({ propertyId: property.id, alt: 'property-pin' } as any)}
    >
      <Popup closeButton={false} className="gw-property-popup">
        <div className="w-64 sm:w-72 overflow-hidden rounded-2xl bg-white dark:bg-slate-900 shadow-xl border border-slate-200 dark:border-slate-800">
          {/* Property Image & Badges */}
          <div className="relative h-36 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
            <img
              src={property.imageUrl}
              alt={property.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
            />
            <div className="absolute top-2.5 left-2.5 flex flex-wrap gap-1.5 z-10">
              <span
                className="flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold text-white shadow-xs"
                style={{ backgroundColor: catInfo.color }}
              >
                <IconComp size={10} />
                {catInfo.label}
              </span>
              {property.tag === 'FEATURED' && (
                <span className="flex items-center gap-1 rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                  <Sparkles size={10} /> Featured
                </span>
              )}
            </div>
            {property.isVerifiedSeller && (
              <div className="absolute top-2.5 right-2.5 z-10">
                <span className="flex items-center gap-1 rounded-full bg-[#1B395F]/90 backdrop-blur-xs px-2 py-0.5 text-[10px] font-semibold text-white">
                  <ShieldCheck size={11} className="text-[#54B5BB]" /> Verified
                </span>
              </div>
            )}
          </div>

          {/* Property Details */}
          <div className="p-3.5 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <div className="font-extrabold text-[#1B395F] dark:text-[#54B5BB] text-base leading-tight">
                {currency === 'USD' && property.priceUsd ? (
                  <span>${property.priceUsd.toLocaleString()}</span>
                ) : (
                  <span>RWF {property.price.toLocaleString()}</span>
                )}
              </div>
              <div className="text-[11px] font-bold text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-md">
                {formatSize(property.sizeValue, property.sizeUnit)}
              </div>
            </div>

            <p className="line-clamp-1 text-xs font-bold text-slate-800 dark:text-slate-100">
              {property.title}
            </p>
            <p className="line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
              📍 {property.location}
            </p>

            <button
              type="button"
              onClick={() => navigate(`/properties/${property.slug || property.id}`)}
              className="mt-2.5 flex w-full items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#1B395F] to-[#54B5BB] py-2 px-3 text-xs font-bold text-white shadow-xs hover:opacity-95 transition-opacity cursor-pointer"
            >
              <span>View Parcel Details</span>
            </button>
          </div>
        </div>
      </Popup>
    </Marker>
  );
};
