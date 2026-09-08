import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useMap, Marker, Polyline, Tooltip } from 'react-leaflet';
import L from 'leaflet';
import {
  Ruler,
  Footprints,
  Car,
  RotateCcw,
  Check,
  X,
  Move,
  MapPin,
} from 'lucide-react';

export interface MapMeasureToolProps {
  isActive: boolean;
  onClose: () => void;
}

// Great-circle Haversine distance calculator in meters
export function calculateDistanceMeters(
  p1: [number, number],
  p2: [number, number]
): number {
  const [lat1, lon1] = p1;
  const [lat2, lon2] = p2;
  const R = 6371e3; // Earth radius in meters
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

// User-friendly distance formatter (metric with imperial equivalent)
export function formatMeasureDistance(meters: number): {
  primary: string;
  secondary: string;
} {
  if (meters < 1000) {
    const m = Math.round(meters);
    const ft = Math.round(meters * 3.28084);
    return {
      primary: `${m} m`,
      secondary: `${ft} ft`,
    };
  }
  const km = (meters / 1000).toFixed(2);
  const mi = (meters / 1609.34).toFixed(2);
  return {
    primary: `${km} km`,
    secondary: `${mi} mi`,
  };
}

// Build custom pinpoint icon for measured endpoints (Point A, B, etc.)
const buildMeasurePinIcon = (label: string, isStart: boolean) => {
  const bgColor = isStart ? '#10B981' : '#F59E0B'; // Green for start, Amber for end/waypoint
  const shadowColor = isStart ? 'rgba(16, 185, 129, 0.45)' : 'rgba(245, 158, 11, 0.45)';

  const html = `
    <div style="position:relative;display:flex;flex-direction:column;align-items:center;transform:translate(-50%, -100%);cursor:grab;user-select:none;">
      <div style="background:${bgColor};color:#ffffff;width:28px;height:28px;border-radius:50%;border:2.5px solid #ffffff;display:flex;align-items:center;justify-content:center;font-weight:900;font-size:12px;box-shadow:0 6px 14px ${shadowColor};">
        ${label}
      </div>
      <div style="width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:6px solid ${bgColor};margin-top:-1px;"></div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'gw-measure-pin',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

// Build subtle midpoint distance badge icon
const buildMidpointBadgeIcon = (text: string) => {
  const html = `
    <div style="transform:translate(-50%, -50%);user-select:none;pointer-events:none;">
      <div style="background:rgba(15, 23, 42, 0.92);color:#38BDF8;padding:2px 8px;border-radius:9999px;font-size:11px;font-weight:800;border:1px solid rgba(56,189,248,0.4);box-shadow:0 4px 10px rgba(0,0,0,0.35);display:flex;align-items:center;gap:4px;white-space:nowrap;">
        <span>📏</span>
        <span>${text}</span>
      </div>
    </div>
  `;

  return L.divIcon({
    html,
    className: 'gw-midpoint-badge',
    iconSize: [0, 0],
    iconAnchor: [0, 0],
  });
};

export const MapMeasureTool: React.FC<MapMeasureToolProps> = ({
  isActive,
  onClose,
}) => {
  const map = useMap();
  const [points, setPoints] = useState<[number, number][]>([]);
  const [cursorPos, setCursorPos] = useState<[number, number] | null>(null);
  const [dragOrigin, setDragOrigin] = useState<[number, number] | null>(null);
  const [isDraggingNewSegment, setIsDraggingNewSegment] = useState(false);

  // Manage crosshair cursor and double-click zoom on map container
  useEffect(() => {
    const container = map.getContainer();
    if (isActive) {
      container.classList.add('cursor-crosshair');
      map.doubleClickZoom.disable();
    } else {
      container.classList.remove('cursor-crosshair');
      map.doubleClickZoom.enable();
      setPoints([]);
      setCursorPos(null);
      setDragOrigin(null);
      setIsDraggingNewSegment(false);
    }

    return () => {
      container.classList.remove('cursor-crosshair');
      map.doubleClickZoom.enable();
    };
  }, [isActive, map]);

  // Handle map interactions: click, drag, and live mouse move
  useEffect(() => {
    if (!isActive) return;

    const handleMouseMove = (e: L.LeafletMouseEvent) => {
      const current: [number, number] = [e.latlng.lat, e.latlng.lng];
      setCursorPos(current);
    };

    const handleMouseDown = (e: L.LeafletMouseEvent) => {
      // Primary mouse button only
      if (e.originalEvent.button !== 0) return;
      const clicked: [number, number] = [e.latlng.lat, e.latlng.lng];
      setDragOrigin(clicked);
      setIsDraggingNewSegment(true);
    };

    const handleMouseUp = (e: L.LeafletMouseEvent) => {
      if (!isDraggingNewSegment || !dragOrigin) return;
      const current: [number, number] = [e.latlng.lat, e.latlng.lng];
      const dragDist = calculateDistanceMeters(dragOrigin, current);

      // If user performed a deliberate drag (> 25 meters), create 2-point measurement
      if (dragDist > 25) {
        if (points.length === 0) {
          setPoints([dragOrigin, current]);
        } else {
          setPoints((prev) => [...prev, current]);
        }
      }
      setIsDraggingNewSegment(false);
      setDragOrigin(null);
    };

    const handleClick = (e: L.LeafletMouseEvent) => {
      // Avoid handling if user was dragging a marker
      const target = e.originalEvent.target as HTMLElement;
      if (target.closest('.gw-measure-pin') || target.closest('.leaflet-popup')) {
        return;
      }

      const clicked: [number, number] = [e.latlng.lat, e.latlng.lng];
      setPoints((prev) => {
        // If 2 points already exist and clicking fresh, we can extend or start anew
        if (prev.length >= 6) {
          return [clicked];
        }
        return [...prev, clicked];
      });
    };

    map.on('mousemove', handleMouseMove);
    map.on('mousedown', handleMouseDown);
    map.on('mouseup', handleMouseUp);
    map.on('click', handleClick);

    return () => {
      map.off('mousemove', handleMouseMove);
      map.off('mousedown', handleMouseDown);
      map.off('mouseup', handleMouseUp);
      map.off('click', handleClick);
    };
  }, [isActive, map, isDraggingNewSegment, dragOrigin, points.length]);

  // Handle escape key to exit measurement
  useEffect(() => {
    if (!isActive) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (points.length > 0) {
          setPoints([]);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isActive, points.length, onClose]);

  // Total distance calculation
  const totalMeters = useMemo(() => {
    if (points.length < 2) return 0;
    let sum = 0;
    for (let i = 0; i < points.length - 1; i++) {
      sum += calculateDistanceMeters(points[i], points[i + 1]);
    }
    return sum;
  }, [points]);

  // Live preview distance if hovering with 1 or more points
  const liveSegmentMeters = useMemo(() => {
    if (points.length === 0 || !cursorPos) return 0;
    const lastPoint = points[points.length - 1];
    return calculateDistanceMeters(lastPoint, cursorPos);
  }, [points, cursorPos]);

  // Mobility estimates
  const formattedTotal = useMemo(() => formatMeasureDistance(totalMeters), [totalMeters]);
  const formattedLive = useMemo(() => formatMeasureDistance(liveSegmentMeters), [liveSegmentMeters]);

  const walkingMinutes = useMemo(() => {
    const dist = totalMeters > 0 ? totalMeters : liveSegmentMeters;
    if (dist <= 0) return 0;
    return Math.max(1, Math.round((dist / 1000 / 4.8) * 60));
  }, [totalMeters, liveSegmentMeters]);

  const drivingMinutes = useMemo(() => {
    const dist = totalMeters > 0 ? totalMeters : liveSegmentMeters;
    if (dist <= 0) return 0;
    return Math.max(1, Math.round((dist / 1000 / 32) * 60));
  }, [totalMeters, liveSegmentMeters]);

  // Handler for dragging existing measurement endpoints
  const handleMarkerDrag = useCallback((index: number, newPos: [number, number]) => {
    setPoints((prev) => {
      const next = [...prev];
      next[index] = newPos;
      return next;
    });
  }, []);

  const handleReset = () => {
    setPoints([]);
    setCursorPos(null);
  };

  if (!isActive) return null;

  return (
    <>
      {/* 🟢 Render Completed Measurement Polyline */}
      {points.length >= 2 && (
        <>
          {/* Underglow for high contrast on satellite/street */}
          <Polyline
            positions={points}
            pathOptions={{
              color: '#065F46',
              weight: 8,
              opacity: 0.35,
              lineCap: 'round',
            }}
          />
          <Polyline
            positions={points}
            pathOptions={{
              color: '#10B981',
              weight: 4,
              dashArray: '8, 8',
              opacity: 0.95,
              lineCap: 'round',
            }}
          />
        </>
      )}

      {/* 🔵 Live Rubberband preview line from last point to cursor */}
      {points.length >= 1 && cursorPos && (
        <Polyline
          positions={[points[points.length - 1], cursorPos]}
          pathOptions={{
            color: '#38BDF8',
            weight: 3,
            dashArray: '4, 6',
            opacity: 0.85,
          }}
        />
      )}

      {/* 🏷️ Midpoint Distance Badges for each segment */}
      {points.length >= 2 &&
        points.slice(0, -1).map((p1, idx) => {
          const p2 = points[idx + 1];
          const midLat = (p1[0] + p2[0]) / 2;
          const midLng = (p1[1] + p2[1]) / 2;
          const segmentDist = calculateDistanceMeters(p1, p2);
          const formatted = formatMeasureDistance(segmentDist);

          return (
            <Marker
              key={`segment-${idx}-${midLat.toFixed(5)}`}
              position={[midLat, midLng]}
              icon={buildMidpointBadgeIcon(formatted.primary)}
              interactive={false}
            />
          );
        })}

      {/* 📌 Draggable Endpoint Pins (Point A, B, etc.) */}
      {points.map((pt, idx) => {
        const label = String.fromCharCode(65 + idx); // A, B, C...
        const isStart = idx === 0;

        return (
          <Marker
            key={`measure-pt-${idx}`}
            position={pt}
            draggable
            icon={buildMeasurePinIcon(label, isStart)}
            eventHandlers={{
              drag: (e) => {
                const latlng = e.target.getLatLng();
                handleMarkerDrag(idx, [latlng.lat, latlng.lng]);
              },
            }}
          >
            <Tooltip direction="top" offset={[0, -28]} opacity={0.95}>
              <div className="text-center font-sans">
                <span className="font-black text-xs text-slate-800 dark:text-white">
                  Point {label} {isStart ? '(Start)' : ''}
                </span>
                <p className="text-[10px] text-slate-500">Drag to adjust position</p>
              </div>
            </Tooltip>
          </Marker>
        );
      })}

      {/* 📏 Floating Measurement HUD Card */}
      <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-[1001] w-[92%] max-w-lg animate-in fade-in slide-in-from-bottom-3 duration-200">
        <div className="bg-slate-900/95 text-white backdrop-blur-md border border-slate-700/80 rounded-2xl p-3 sm:p-4 shadow-2xl ring-1 ring-white/10">
          <div className="flex items-center justify-between gap-3 pb-2.5 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                <Ruler size={15} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-100 flex items-center gap-1.5">
                  <span>Measure Distance Tool</span>
                  <span className="text-[10px] text-slate-400 font-medium">
                    (Click & drag or click points)
                  </span>
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {points.length > 0 && (
                <button
                  type="button"
                  onClick={handleReset}
                  title="Clear measurement points"
                  className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <RotateCcw size={12} />
                  <span>Reset</span>
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                title="Done / Exit measure tool (Esc)"
                className="flex items-center gap-1 px-3 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer shadow-xs"
              >
                <Check size={13} />
                <span>Done</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                title="Close"
                className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer ml-0.5"
              >
                <X size={14} />
              </button>
            </div>
          </div>

          {/* HUD Content / Stats */}
          <div className="pt-2.5">
            {points.length === 0 ? (
              <p className="text-xs text-slate-300 flex items-center gap-1.5">
                <MapPin size={13} className="text-emerald-400 shrink-0" />
                <span>Click anywhere on the map or drag between properties to start measuring.</span>
              </p>
            ) : points.length === 1 ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                <p className="text-slate-300">
                  Point A placed. Move mouse and click Point B, or drag to destination.
                </p>
                {cursorPos && liveSegmentMeters > 0 && (
                  <span className="font-extrabold text-sky-400 text-sm whitespace-nowrap">
                    {formattedLive.primary} ({formattedLive.secondary})
                  </span>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-3">
                  <div className="flex items-baseline gap-2">
                    <span className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">
                      Total Distance:
                    </span>
                    <span className="text-base font-black text-emerald-400">
                      {formattedTotal.primary}
                    </span>
                    <span className="text-xs font-medium text-slate-400">
                      ({formattedTotal.secondary})
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <Move size={12} className="text-slate-500" />
                    <span>Pins are draggable</span>
                  </div>
                </div>

                {/* Rwandan Mobility Estimates */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs font-semibold text-slate-200">
                    <Footprints size={13} className="text-teal-400" />
                    <span>~{walkingMinutes} min walk</span>
                    <span className="text-[10px] text-slate-400 font-normal">(4.8 km/h)</span>
                  </div>

                  <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-800/80 border border-slate-700/60 text-xs font-semibold text-slate-200">
                    <Car size={13} className="text-blue-400" />
                    <span>~{drivingMinutes} min drive</span>
                    <span className="text-[10px] text-slate-400 font-normal">(urban speed)</span>
                  </div>

                  <span className="text-[10px] text-slate-400 ml-auto hidden sm:inline">
                    {points.length} waypoints mapped
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};
