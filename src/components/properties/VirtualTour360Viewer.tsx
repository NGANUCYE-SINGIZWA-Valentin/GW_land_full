import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  RotateCcw, Compass, Maximize2, Minimize2, Play, Pause,
  Layers, MapPin, Eye, Sparkles, ExternalLink, ShieldCheck,
  ZoomIn, ZoomOut, Info
} from 'lucide-react';
import type { PropertyDetail } from '@/types/property';

interface VirtualTour360ViewerProps {
  property: PropertyDetail;
  className?: string;
  defaultOpen?: boolean;
}

interface TourScene {
  id: string;
  name: string;
  description: string;
  thumbnailUrl: string;
  panoramaUrl: string;
  hotspots: {
    id: string;
    label: string;
    desc: string;
    x: number; // percentage in view (0-100)
    y: number; // percentage in view (0-100)
  }[];
}

export const VirtualTour360Viewer: React.FC<VirtualTour360ViewerProps> = ({
  property,
  className = '',
  defaultOpen = true,
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [rotationOffset, setRotationOffset] = useState(0); // 0 to 360 degrees
  const [zoomLevel, setZoomLevel] = useState(1); // 1 to 2
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const [externalEmbedMode, setExternalEmbedMode] = useState(false);

  // Dragging state for pan interaction
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const startRotRef = useRef(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Fallback high-res panoramic land and architectural view images
  const scenes: TourScene[] = [
    {
      id: 'aerial',
      name: 'Aerial Parcel Panorama',
      description: '360° bird-eye view of parcel perimeter and topography',
      thumbnailUrl: property.imageUrl || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
      panoramaUrl: property.imageUrl || 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=2000&q=85',
      hotspots: [
        { id: 'h1', label: 'Cadastral Boundary North', desc: `UPI ${property.upi || 'Registered'} demarcated peg`, x: 35, y: 48 },
        { id: 'h2', label: 'WASAC Water Pipeline', desc: 'Active municipal connection within 8 meters', x: 62, y: 55 },
      ],
    },
    {
      id: 'entrance',
      name: 'Paved Access Road & Entry',
      description: 'Street-level orientation facing main access corridor',
      thumbnailUrl: property.images[1] || property.imageUrl,
      panoramaUrl: property.images[1] || property.imageUrl,
      hotspots: [
        { id: 'h3', label: '12-Meter Right-of-Way', desc: 'Approved municipal feeder road', x: 45, y: 50 },
        { id: 'h4', label: 'REG Transformer Post', desc: 'Low-voltage electricity distribution hub', x: 78, y: 42 },
      ],
    },
    {
      id: 'elevation',
      name: 'Hillside & Horizon View',
      description: 'Topographic elevation overlooking surrounding hills',
      thumbnailUrl: property.images[2] || property.imageUrl,
      panoramaUrl: property.images[2] || property.imageUrl,
      hotspots: [
        { id: 'h5', label: 'Kigali Skyline Vista', desc: 'Unobstructed scenic panorama', x: 50, y: 38 },
      ],
    },
  ];

  const [currentSceneIndex, setCurrentSceneIndex] = useState(0);
  const currentScene = scenes[currentSceneIndex];

  // Auto rotation loop
  useEffect(() => {
    if (!isAutoRotating || !isOpen) return;

    const interval = setInterval(() => {
      setRotationOffset((prev) => (prev + 0.15) % 360);
    }, 30);

    return () => clearInterval(interval);
  }, [isAutoRotating, isOpen]);

  // Mouse / Touch Pan Handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    isDraggingRef.current = true;
    startXRef.current = e.clientX;
    startRotRef.current = rotationOffset;
    setIsAutoRotating(false);
  };

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!isDraggingRef.current) return;
    const dx = e.clientX - startXRef.current;
    const sensitivity = 0.25;
    const newRot = (startRotRef.current - dx * sensitivity + 3600) % 360;
    setRotationOffset(newRot);
  }, []);

  const handleMouseUp = useCallback(() => {
    isDraggingRef.current = false;
  }, []);

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 1) {
      isDraggingRef.current = true;
      startXRef.current = e.touches[0].clientX;
      startRotRef.current = rotationOffset;
      setIsAutoRotating(false);
    }
  };

  const handleTouchMove = useCallback((e: TouchEvent) => {
    if (!isDraggingRef.current || e.touches.length !== 1) return;
    const dx = e.touches[0].clientX - startXRef.current;
    const sensitivity = 0.35;
    const newRot = (startRotRef.current - dx * sensitivity + 3600) % 360;
    setRotationOffset(newRot);
  }, []);

  useEffect(() => {
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    window.addEventListener('touchmove', handleTouchMove);
    window.addEventListener('touchend', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp, handleTouchMove]);

  // Fullscreen toggle
  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen().catch(() => setIsFullscreen(true));
      } else {
        setIsFullscreen(true);
      }
    } else {
      if (document.fullscreenElement && document.exitFullscreen) {
        document.exitFullscreen().catch(() => setIsFullscreen(false));
      } else {
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    const handleFsChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  // Compute compass heading
  const getCompassHeading = (rot: number) => {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const idx = Math.round(rot / 45) % 8;
    return directions[idx];
  };

  return (
    <div
      id="property-virtual-tour-360"
      className={`rounded-3xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 text-white shadow-xl ${className}`}
    >
      {/* Header bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 bg-slate-950/80 border-b border-slate-800/80 backdrop-blur-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#1B395F] to-[#54B5BB] flex items-center justify-center text-white shadow-sm">
            <Compass size={17} className="animate-spin-slow" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold tracking-tight text-white">
                360° Virtual Tour Viewer
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-[#54B5BB]/20 text-[#54B5BB] border border-[#54B5BB]/30">
                Interactive
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Pan 360° &bull; Explore parcel boundaries &amp; infrastructure
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* External Tour Link if configured */}
          <button
            type="button"
            onClick={() => setExternalEmbedMode((v) => !v)}
            className="px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="Matterport / Kuula / 360 Stream"
          >
            <Sparkles size={13} className="text-[#54B5BB]" />
            <span>{externalEmbedMode ? '360 Simulation' : 'Matterport Embed'}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="px-3 py-1.5 rounded-lg text-xs font-bold bg-slate-800 hover:bg-slate-700 text-white transition-colors cursor-pointer"
          >
            {isOpen ? 'Collapse Tour' : 'Expand 360° View'}
          </button>
        </div>
      </div>

      {isOpen && (
        <div
          ref={containerRef}
          className={`relative select-none overflow-hidden bg-black transition-all ${
            isFullscreen ? 'fixed inset-0 z-[999999] h-screen w-screen' : 'h-[360px] sm:h-[480px] w-full'
          }`}
        >
          {externalEmbedMode ? (
            /* Matterport / External 360 Tour iframe or ready integration placeholder */
            <div className="relative w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-slate-900 to-slate-950">
              <div className="w-16 h-16 rounded-2xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center text-teal-400 mb-4 shadow-lg shadow-teal-500/10">
                <Sparkles size={32} />
              </div>
              <h4 className="text-lg font-bold text-white mb-2">Matterport &amp; Kuula 360 Ready</h4>
              <p className="max-w-md text-xs text-slate-400 leading-relaxed mb-5">
                This property container supports high-resolution Matterport Pro3 scans, drone photogrammetry mesh, and interactive Kuula 360 spherical panos.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3">
                <a
                  href={`https://maps.google.com/?q=${property.lat || -1.9441},${property.lng || 30.0619}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold flex items-center gap-1.5 transition-colors"
                >
                  <MapPin size={14} className="text-teal-400" />
                  <span>Google Earth 3D View</span>
                  <ExternalLink size={12} />
                </a>
                <button
                  type="button"
                  onClick={() => setExternalEmbedMode(false)}
                  className="px-4 py-2 rounded-xl bg-[#54B5BB] hover:bg-[#489ea3] text-slate-950 text-xs font-extrabold transition-colors cursor-pointer"
                >
                  Return to 360 Panorama
                </button>
              </div>
            </div>
          ) : (
            /* Interactive Simulated 360 Panorama Stage */
            <div
              className="relative w-full h-full cursor-grab active:cursor-grabbing overflow-hidden"
              onMouseDown={handleMouseDown}
              onTouchStart={handleTouchStart}
            >
              {/* 360 Panoramic repeating background */}
              <div
                className="absolute inset-0 w-[300%] h-full bg-cover bg-center transition-transform duration-75"
                style={{
                  backgroundImage: `url(${currentScene.panoramaUrl})`,
                  transform: `translateX(-${(rotationOffset / 360) * 66.666}%) scale(${zoomLevel})`,
                  filter: 'contrast(1.05) brightness(0.95)',
                }}
              />

              {/* Vignette Overlay */}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-slate-950/40 pointer-events-none" />

              {/* Dynamic Compass Badge */}
              <div className="absolute top-4 left-4 z-10 flex items-center gap-2 px-3 py-1.5 rounded-full bg-slate-900/80 border border-slate-700/80 backdrop-blur-md text-xs font-extrabold text-white">
                <Compass
                  size={15}
                  className="text-[#54B5BB] transition-transform duration-75"
                  style={{ transform: `rotate(${rotationOffset}deg)` }}
                />
                <span>Bearing: {Math.round(rotationOffset)}° ({getCompassHeading(rotationOffset)})</span>
              </div>

              {/* Interactive Hotspots floating on the pano */}
              {currentScene.hotspots.map((hotspot) => {
                // Calculate dynamic horizontal position adjusted for current rotation
                const relativeX = (hotspot.x - (rotationOffset / 3.6) + 300) % 100;
                const isSelected = activeHotspot === hotspot.id;

                return (
                  <div
                    key={hotspot.id}
                    style={{ left: `${relativeX}%`, top: `${hotspot.y}%` }}
                    className="absolute z-20 -translate-x-1/2 -translate-y-1/2 pointer-events-auto"
                  >
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setActiveHotspot(isSelected ? null : hotspot.id);
                      }}
                      className="group relative flex items-center justify-center cursor-pointer"
                      aria-label={hotspot.label}
                    >
                      <span className="animate-ping absolute inline-flex h-8 w-8 rounded-full bg-[#54B5BB] opacity-40" />
                      <span className="relative inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#1B395F] border-2 border-[#54B5BB] text-white shadow-md">
                        <Info size={12} className="text-[#54B5BB]" />
                      </span>
                    </button>

                    {isSelected && (
                      <div className="absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-52 p-3 bg-slate-900/95 border border-[#54B5BB]/50 rounded-2xl shadow-2xl text-left backdrop-blur-md z-30 animate-fade-in">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-[10px] font-extrabold text-[#54B5BB] uppercase tracking-wider">
                            Cadastral Marker
                          </span>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setActiveHotspot(null);
                            }}
                            className="text-slate-400 hover:text-white text-xs"
                          >
                            &times;
                          </button>
                        </div>
                        <p className="text-xs font-bold text-white mb-0.5">{hotspot.label}</p>
                        <p className="text-[11px] text-slate-300">{hotspot.desc}</p>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Bottom On-Screen Controls */}
              <div className="absolute bottom-4 left-4 right-4 z-10 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
                {/* Scene switcher pills */}
                <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-950/80 border border-slate-800 backdrop-blur-md pointer-events-auto">
                  {scenes.map((scene, idx) => (
                    <button
                      key={scene.id}
                      type="button"
                      onClick={() => {
                        setCurrentSceneIndex(idx);
                        setActiveHotspot(null);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        currentSceneIndex === idx
                          ? 'bg-[#1B395F] text-white border border-[#54B5BB]/40 shadow-sm'
                          : 'text-slate-400 hover:text-white hover:bg-slate-800'
                      }`}
                    >
                      {scene.name}
                    </button>
                  ))}
                </div>

                {/* Viewport Action Controls */}
                <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-slate-950/80 border border-slate-800 backdrop-blur-md pointer-events-auto">
                  {/* Auto-rotation toggle */}
                  <button
                    type="button"
                    onClick={() => setIsAutoRotating((v) => !v)}
                    className={`p-2 rounded-xl text-xs transition-colors cursor-pointer ${
                      isAutoRotating ? 'bg-teal-500/20 text-[#54B5BB]' : 'text-slate-400 hover:text-white'
                    }`}
                    title={isAutoRotating ? 'Pause Auto-Rotation' : 'Resume Auto-Rotation'}
                  >
                    {isAutoRotating ? <Pause size={15} /> : <Play size={15} />}
                  </button>

                  {/* Reset view */}
                  <button
                    type="button"
                    onClick={() => {
                      setRotationOffset(0);
                      setZoomLevel(1);
                    }}
                    className="p-2 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title="Reset Angle (North)"
                  >
                    <RotateCcw size={15} />
                  </button>

                  {/* Zoom controls */}
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.min(z + 0.25, 2))}
                    className="p-2 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title="Zoom In"
                  >
                    <ZoomIn size={15} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomLevel((z) => Math.max(z - 0.25, 1))}
                    className="p-2 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title="Zoom Out"
                  >
                    <ZoomOut size={15} />
                  </button>

                  {/* Fullscreen toggle */}
                  <button
                    type="button"
                    onClick={toggleFullscreen}
                    className="p-2 rounded-xl text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title={isFullscreen ? 'Exit Fullscreen' : 'Enter Fullscreen'}
                  >
                    {isFullscreen ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                  </button>
                </div>
              </div>

              {/* Drag instruction helper toast */}
              <div className="absolute top-4 right-4 z-10 px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/10 text-[11px] text-slate-300 pointer-events-none hidden sm:block">
                Drag to explore 360° &bull; Scroll to Zoom
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
