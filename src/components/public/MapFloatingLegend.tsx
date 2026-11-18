import React, { useState } from 'react';
import {
  Layers,
  ChevronDown,
  ChevronUp,
  RotateCcw,
  Navigation,
  MapPin,
  Ruler,
  Check,
  CircleDot,
  Info,
  Sparkles,
  Trees,
} from 'lucide-react';
import { PropertyCategory } from '../../types/property';
import { CATEGORY_CONFIG, CATEGORY_KEYS } from '@/constants/propertyCategories';

export interface MapFloatingLegendProps {
  // Category state
  activeCategories: PropertyCategory[];
  onToggleCategory: (category: PropertyCategory) => void;
  onResetCategories: () => void;
  categoryCounts: Record<PropertyCategory, number>;
  totalPropertiesCount: number;
  visiblePropertiesCount: number;

  // Additional active filters & tools context
  clusteringEnabled?: boolean;
  onToggleClustering?: () => void;
  isMeasuring?: boolean;
  onToggleMeasuring?: () => void;
  activeSearchQuery?: string | null;

  // Controlled or uncontrolled expansion state
  isExpanded?: boolean;
  onToggleExpanded?: (expanded: boolean) => void;
  defaultExpanded?: boolean;
  className?: string;
}

const CATEGORY_DESCRIPTIONS: Record<PropertyCategory, string> = {
  land: 'Residential, agricultural, and mixed-use plots',
  house: 'Residential homes, duplexes, and apartments',
  commercial: 'Offices, retail complexes, and warehouses',
};

export const MapFloatingLegend: React.FC<MapFloatingLegendProps> = ({
  activeCategories = ['land', 'house', 'commercial'],
  onToggleCategory,
  onResetCategories,
  categoryCounts = { land: 0, house: 0, commercial: 0 },
  totalPropertiesCount = 0,
  visiblePropertiesCount = 0,
  clusteringEnabled,
  onToggleClustering,
  isMeasuring,
  onToggleMeasuring,
  activeSearchQuery,
  isExpanded: controlledExpanded,
  onToggleExpanded,
  defaultExpanded = false,
  className = '',
}) => {
  const [internalExpanded, setInternalExpanded] = useState(defaultExpanded);
  const isExpanded = controlledExpanded !== undefined ? controlledExpanded : internalExpanded;

  const setExpanded = (expanded: boolean) => {
    if (onToggleExpanded) {
      onToggleExpanded(expanded);
    } else {
      setInternalExpanded(expanded);
    }
  };

  const [activeTab, setActiveTab] = useState<'types' | 'symbols'>('types');

  const safeActiveCategories = activeCategories || ['land', 'house', 'commercial'];
  const isFilterActive = safeActiveCategories.length < 3 || Boolean(activeSearchQuery);
  const hiddenCount = Math.max(0, 3 - safeActiveCategories.length);

  return (
    <div
      className={`absolute bottom-3 left-3 sm:bottom-4 sm:left-4 z-[1000] select-none ${className}`}
    >
      {!isExpanded ? (
        /* Collapsed Floating Pill */
        <button
          type="button"
          onClick={() => setExpanded(true)}
          className="group flex items-center gap-2.5 px-3 py-2 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xl hover:shadow-2xl transition-all cursor-pointer hover:border-[#54B5BB]/60 text-slate-800 dark:text-slate-100"
          title="Open Map Legend and Marker Meanings"
          aria-expanded="false"
        >
          <div className="flex items-center justify-center w-6 h-6 rounded-xl bg-gradient-to-tr from-[#1B395F] to-[#54B5BB] text-white shadow-xs">
            <Layers size={13} />
          </div>

          <div className="flex flex-col items-start text-left">
            <div className="flex items-center gap-1.5 text-xs font-bold leading-tight">
              <span>Map Legend</span>
              {/* Category Color Dots */}
              <div className="flex items-center gap-1 ml-0.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white/50" />
                <span className="w-2 h-2 rounded-full bg-blue-500 ring-1 ring-white/50" />
                <span className="w-2 h-2 rounded-full bg-purple-500 ring-1 ring-white/50" />
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-slate-400 font-medium">
              <span>{visiblePropertiesCount} visible</span>
              {isFilterActive && (
                <span className="text-amber-600 dark:text-amber-400 font-semibold flex items-center gap-0.5">
                  • Filter active
                </span>
              )}
            </div>
          </div>

          <ChevronUp
            size={14}
            className="text-slate-400 group-hover:text-[#54B5BB] group-hover:-translate-y-0.5 transition-all ml-1"
          />
        </button>
      ) : (
        /* Expanded Floating Legend Card */
        <div className="w-[310px] sm:w-[350px] max-w-[calc(100vw-2rem)] bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-2xl ring-1 ring-black/5 overflow-hidden transition-all animate-in fade-in zoom-in-95 duration-150">
          {/* Legend Header */}
          <div className="px-3.5 py-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/60 dark:bg-slate-800/40">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-6 h-6 rounded-lg bg-gradient-to-tr from-[#1B395F] to-[#54B5BB] text-white">
                <Layers size={13} />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                  Map Legend & Guide
                </h4>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-medium">
                  {visiblePropertiesCount} of {totalPropertiesCount} parcels showing
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              {isFilterActive && (
                <button
                  type="button"
                  onClick={onResetCategories}
                  title="Reset all category filters"
                  className="flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold text-[#54B5BB] hover:bg-[#54B5BB]/10 transition-colors cursor-pointer"
                >
                  <RotateCcw size={10} />
                  <span>Reset</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setExpanded(false)}
                title="Minimize Legend"
                aria-label="Minimize Legend"
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <ChevronDown size={14} />
              </button>
            </div>
          </div>

          {/* Tab Navigation for Types vs. Marker Symbols */}
          <div className="flex items-center border-b border-slate-100 dark:border-slate-800 text-xs font-bold bg-slate-50/30 dark:bg-slate-900/50 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('types')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'types'
                  ? 'bg-white dark:bg-slate-800 text-[#1B395F] dark:text-[#54B5BB] shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <CircleDot size={12} />
              <span>Property Types</span>
              {hiddenCount > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
              )}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('symbols')}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-xl transition-all cursor-pointer ${
                activeTab === 'symbols'
                  ? 'bg-white dark:bg-slate-800 text-[#1B395F] dark:text-[#54B5BB] shadow-xs'
                  : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              <Info size={12} />
              <span>Marker Icons</span>
            </button>
          </div>

          {/* Tab Content 1: Property Types & Active Filters */}
          {activeTab === 'types' && (
            <div className="p-3 space-y-2 max-h-[250px] overflow-y-auto custom-scrollbar">
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 font-medium px-0.5">
                <span>Filter by clicking a category:</span>
                <span className="text-[10px] text-slate-400">
                  {safeActiveCategories.length}/3 active
                </span>
              </div>

              <div className="space-y-1.5">
                {CATEGORY_KEYS.map((catKey) => {
                  const config = CATEGORY_CONFIG[catKey];
                  const IconComp = config.icon;
                  const isSelected = safeActiveCategories.includes(catKey);
                  const count = categoryCounts[catKey] || 0;
                  const description = CATEGORY_DESCRIPTIONS[catKey];

                  return (
                    <button
                      key={catKey}
                      type="button"
                      onClick={() => onToggleCategory(catKey)}
                      className={`w-full flex items-center justify-between p-2 rounded-xl text-left border transition-all cursor-pointer ${
                        isSelected
                          ? 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 shadow-xs'
                          : 'opacity-40 hover:opacity-75 border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 text-slate-400'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {/* Mini Marker Visual */}
                        <div
                          className="w-7 h-7 rounded-xl flex items-center justify-center shrink-0 shadow-xs"
                          style={{
                            backgroundColor: isSelected ? `${config.color}18` : 'transparent',
                            color: config.color,
                            border: `1.5px solid ${isSelected ? config.color : '#94A3B8'}`,
                          }}
                        >
                          <IconComp size={14} />
                        </div>

                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-xs font-bold truncate ${
                                isSelected
                                  ? 'text-slate-900 dark:text-slate-100'
                                  : 'text-slate-500 dark:text-slate-400'
                              }`}
                            >
                              {config.label}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 dark:text-slate-500 truncate">
                            {description}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 ml-2 shrink-0">
                        <span
                          className={`text-xs font-bold px-1.5 py-0.5 rounded-md ${
                            isSelected
                              ? 'bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-200'
                              : 'bg-transparent text-slate-400'
                          }`}
                        >
                          {count}
                        </span>
                        <div
                          className={`w-4 h-4 rounded-md flex items-center justify-center border transition-colors ${
                            isSelected
                              ? 'bg-[#54B5BB] border-[#54B5BB] text-white'
                              : 'border-slate-300 dark:border-slate-600 bg-transparent'
                          }`}
                        >
                          {isSelected && <Check size={11} strokeWidth={3} />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Status footer for active filters */}
              {hiddenCount > 0 && (
                <div className="mt-2 p-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/50 flex items-center justify-between text-[11px] text-amber-800 dark:text-amber-300 font-medium">
                  <span>{hiddenCount} category filtered out</span>
                  <button
                    type="button"
                    onClick={onResetCategories}
                    className="underline font-bold hover:text-amber-900 dark:hover:text-amber-200 cursor-pointer"
                  >
                    Show all
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tab Content 2: Map Symbols & Icons Meanings */}
          {activeTab === 'symbols' && (
            <div className="p-3 space-y-2.5 max-h-[250px] overflow-y-auto custom-scrollbar text-xs">
              {/* Cluster Marker */}
              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-[#1B395F] to-[#54B5BB] text-white font-extrabold text-[11px] flex items-center justify-center shadow-xs shrink-0 ring-2 ring-white dark:ring-slate-800">
                  5+
                </div>
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-100 leading-tight">
                    Clustered Group
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Multiple properties close together. Click or zoom in to expand individual parcels.
                  </p>
                </div>
              </div>

              {/* Active / Focused Marker */}
              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div className="w-7 h-7 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-xs shrink-0 ring-2 ring-[#54B5BB] ring-offset-1">
                  <Trees size={13} />
                </div>
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-100 leading-tight">
                    Active / Selected Parcel
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Highlighted with cyan ring. Displays popup card with price and quick detail link.
                  </p>
                </div>
              </div>

              {/* User Geolocation Radar */}
              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div className="w-7 h-7 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center shrink-0 border border-blue-400">
                  <span className="w-3 h-3 rounded-full bg-blue-600 ring-2 ring-white" />
                </div>
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-100 leading-tight flex items-center gap-1">
                    <span>GPS Current Location</span>
                    <Navigation size={10} className="text-blue-500" />
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Pulsing blue indicator showing your current position via device GPS.
                  </p>
                </div>
              </div>

              {/* Searched Location Pin */}
              <div className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                <div className="w-7 h-7 rounded-xl bg-[#0F172A] text-[#54B5BB] flex items-center justify-center shrink-0 border border-[#54B5BB]">
                  <MapPin size={13} />
                </div>
                <div>
                  <div className="font-bold text-slate-800 dark:text-slate-100 leading-tight">
                    Search Target Pin
                  </div>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                    Target district, sector, or street address chosen from the search bar.
                  </p>
                </div>
              </div>

              {/* Distance Ruler */}
              {onToggleMeasuring && (
                <div className="flex items-start gap-2.5 p-2 rounded-xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800">
                  <div className="w-7 h-7 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center shrink-0 border border-emerald-400">
                    <Ruler size={13} />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 dark:text-slate-100 leading-tight">
                        Distance Ruler
                      </span>
                      <button
                        type="button"
                        onClick={onToggleMeasuring}
                        className={`text-[10px] font-bold px-1.5 py-0.5 rounded cursor-pointer ${
                          isMeasuring
                            ? 'bg-emerald-600 text-white'
                            : 'text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950'
                        }`}
                      >
                        {isMeasuring ? 'Active' : 'Enable'}
                      </button>
                    </div>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">
                      Click or drag anywhere on the map to calculate distance in km/meters.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick Tools Footer */}
          <div className="px-3 py-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-800/40 flex items-center justify-between text-[11px]">
            <span className="text-slate-500 dark:text-slate-400 flex items-center gap-1 font-medium">
              <Sparkles size={11} className="text-[#54B5BB]" />
              <span>Interactive Map</span>
            </span>

            {onToggleClustering && (
              <button
                type="button"
                onClick={onToggleClustering}
                className="text-[10px] font-bold text-slate-600 dark:text-slate-300 hover:text-[#54B5BB] transition-colors cursor-pointer flex items-center gap-1"
                title={clusteringEnabled ? 'Disable marker clustering' : 'Enable marker clustering'}
              >
                <span>Clustering:</span>
                <span className={clusteringEnabled ? 'text-emerald-600 font-extrabold' : 'text-slate-400'}>
                  {clusteringEnabled ? 'ON' : 'OFF'}
                </span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
