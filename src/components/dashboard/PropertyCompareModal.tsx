import React, { useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Check,
  ArrowRightLeft,
  MapPin,
  ShieldCheck,
  AlertCircle,
  ExternalLink,
  Trash2,
  Route,
  Droplet,
  Zap,
} from 'lucide-react';
import { useCompare, type ComparedPropertyItem } from '@/context/CompareContext';
import { useCurrency } from '@/context/CurrencyContext';
import { formatSize, toSqm } from '@/utils/listingAdapters';
import type { Property } from '@/types/property';
import surveyedParcelImg from '@/assets/images/rwandan_surveyed_parcel_1796123953685.jpg';

interface PropertyCompareModalProps {
  isOpen: boolean;
  onClose: () => void;
  availableProperties?: Property[];
}

function toCompareItem(p: Property): ComparedPropertyItem {
  return {
    id: p.id,
    slug: p.slug,
    title: p.title,
    price: p.price,
    price_rwf: p.price,
    price_usd: p.priceUsd ?? undefined,
    location: p.location,
    district: p.district,
    sector: p.sector,
    sizeValue: p.sizeValue,
    sizeUnit: p.sizeUnit,
    imageUrl: p.imageUrl,
    upi: p.upi ?? undefined,
    upiVerified: p.upiVerified,
    isVerifiedSeller: p.isVerifiedSeller,
    category: p.category,
    zoning: p.landUse ?? p.category ?? undefined,
    landUse: p.landUse ?? undefined,
    tenureType: p.tenureType ?? undefined,
    hasRoadAccess: p.hasRoadAccess,
    hasWater: p.hasWater,
    hasElectricity: p.hasElectricity,
  };
}

function extractLocationParts(item: ComparedPropertyItem): { district: string; sector: string } {
  const parts = (item.location || '').split(',').map((s) => s.trim()).filter(Boolean);
  const sector = item.sector || (parts.length > 1 ? parts[0] : '—');
  const district = item.district || (parts.length > 1 ? parts[1] : parts[0] || '—');
  return { district, sector };
}

function formatTenure(tenure?: string): string {
  if (!tenure) return 'Seller Documented';
  if (tenure === 'freehold') return 'Freehold Title';
  if (tenure === 'leasehold') return 'Emphyteutic Lease';
  if (tenure === 'customary') return 'Customary Tenure';
  return tenure;
}

function formatFacilities(item: ComparedPropertyItem): string[] {
  const items: string[] = [];
  if (item.hasRoadAccess) items.push('Road Access');
  if (item.hasWater) items.push('WASAC Water');
  if (item.hasElectricity) items.push('REG Power');
  return items;
}

export const PropertyCompareModal: React.FC<PropertyCompareModalProps> = ({
  isOpen,
  onClose,
  availableProperties = [],
}) => {
  const navigate = useNavigate();
  const { comparedItems, addToCompare, removeFromCompare, clearCompare, isInCompare } = useCompare();
  const { formatPrice, convertFromRwf, currency } = useCurrency();

  const selectablePool = useMemo(() => {
    const map = new Map<string, ComparedPropertyItem>();
    comparedItems.forEach((item) => map.set(item.id, item));
    availableProperties.forEach((prop) => {
      const existing = map.get(prop.id);
      const adapted = toCompareItem(prop);
      map.set(prop.id, existing ? { ...adapted, ...existing } : adapted);
    });
    return Array.from(map.values());
  }, [comparedItems, availableProperties]);

  const activeCompared = useMemo(() => {
    return comparedItems.map((item) => {
      const full = selectablePool.find((p) => p.id === item.id);
      return full ? { ...full, ...item } : item;
    });
  }, [comparedItems, selectablePool]);

  const rowDiffers = useMemo(() => {
    const differs = (values: string[]) => new Set(values).size > 1;
    return {
      price: differs(activeCompared.map((p) => String(p.price_rwf ?? p.price ?? 0))),
      district: differs(activeCompared.map((p) => extractLocationParts(p).district)),
      sector: differs(activeCompared.map((p) => extractLocationParts(p).sector)),
      size: differs(
        activeCompared.map((p) =>
          String(
            toSqm(
              Number(p.sizeValue ?? p.size_value ?? 0),
              ((p.sizeUnit ?? p.size_unit) === 'hectare' ? 'hectare' : 'sqm')
            )
          )
        )
      ),
      type: differs(activeCompared.map((p) => `${p.category || 'land'}:${p.landUse || p.zoning || ''}`)),
      docs: differs(activeCompared.map((p) => `${p.tenureType || ''}:${p.upi || ''}`)),
      verified: differs(activeCompared.map((p) => String(Boolean(p.upiVerified)))),
      facilities: differs(activeCompared.map((p) => formatFacilities(p).join('|'))),
    };
  }, [activeCompared]);

  if (!isOpen) return null;

  const toggleProperty = (item: ComparedPropertyItem) => {
    if (isInCompare(item.id)) {
      removeFromCompare(item.id);
    } else {
      addToCompare(item);
    }
  };

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-md overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="compare-modal-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-5xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
                <ArrowRightLeft size={20} />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 id="compare-modal-title" className="text-lg font-extrabold text-slate-800 dark:text-white">
                    Compare Land Plots
                  </h3>
                  <span className="px-2 py-0.5 rounded-md bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 text-xs font-extrabold tabular-nums">
                    {activeCompared.length} / 4 Selected
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Side-by-side comparison of price, location, land size, documentation, and utilities
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {activeCompared.length > 0 && (
                <button
                  type="button"
                  onClick={clearCompare}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Trash2 size={13} /> Clear All
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close comparison"
                className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
          </div>

          {/* Plot Selector Bar */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800/60 bg-slate-50/40 dark:bg-slate-950/40 flex items-center gap-2 overflow-x-auto no-scrollbar flex-shrink-0">
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider px-2 flex-shrink-0">
              Select Plots (Max 4):
            </span>
            {selectablePool.length === 0 ? (
              <span className="text-xs text-slate-400 italic px-2">
                No listings available yet. Use the Compare button on any plot card.
              </span>
            ) : (
              selectablePool.map((p) => {
                const isSelected = isInCompare(p.id);
                const disabledAdd = !isSelected && activeCompared.length >= 4;
                return (
                  <button
                    key={p.id}
                    type="button"
                    disabled={disabledAdd}
                    onClick={() => toggleProperty(p)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 flex-shrink-0 border cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'bg-[#1B395F] text-white border-[#1B395F] shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                    }`}
                  >
                    {isSelected && <Check size={12} />}
                    <span className="truncate max-w-[150px]">{p.title || 'Untitled Property'}</span>
                  </button>
                );
              })
            )}
          </div>

          {/* Comparison Table */}
          <div className="p-5 sm:p-6 overflow-y-auto overflow-x-auto flex-1 custom-scrollbar">
            {activeCompared.length === 0 ? (
              <div className="p-12 text-center space-y-2">
                <ArrowRightLeft size={28} className="mx-auto text-slate-300" />
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">No plots selected yet</p>
                <p className="text-xs text-slate-400">
                  Select up to 4 plots above or tap the compare icon on any listing card.
                </p>
              </div>
            ) : (
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr>
                    <th className="w-44 align-bottom pb-4 pr-4 text-xs font-extrabold uppercase tracking-wider text-slate-400">
                      Comparison Metric
                    </th>
                    {activeCompared.map((prop) => {
                      const coverImg = prop.cover_image ?? prop.imageUrl ?? prop.images?.[0] ?? surveyedParcelImg;
                      return (
                        <th key={prop.id} className="align-top pb-4 px-2 min-w-[180px]">
                          <div className="relative rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 p-2.5 space-y-2">
                            <div className="relative h-24 rounded-xl overflow-hidden bg-slate-200 dark:bg-slate-700">
                              <img
                                src={coverImg}
                                alt={prop.title}
                                className="w-full h-full object-cover"
                                referrerPolicy="no-referrer"
                              />
                              <button
                                type="button"
                                onClick={() => removeFromCompare(prop.id)}
                                aria-label={`Remove ${prop.title} from comparison`}
                                className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/80 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                              >
                                <X size={12} />
                              </button>
                            </div>
                            <p className="text-xs font-bold text-slate-800 dark:text-white line-clamp-2 min-h-[2rem]">
                              {prop.title}
                            </p>
                          </div>
                        </th>
                      );
                    })}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                  {/* Price */}
                  <tr className={rowDiffers.price ? 'bg-amber-50/40 dark:bg-amber-950/10' : ''}>
                    <td className="py-3.5 pr-4 font-bold text-slate-500 uppercase tracking-wider">
                      Price ({currency})
                      {rowDiffers.price && <span className="ml-1.5 text-[10px] text-amber-600 normal-case">· Differs</span>}
                    </td>
                    {activeCompared.map((prop) => {
                      const rwf = Number(prop.price_rwf ?? prop.price ?? 0);
                      const unit = (prop.sizeUnit ?? prop.size_unit) === 'hectare' ? 'hectare' : 'sqm';
                      const sqm = toSqm(Number(prop.sizeValue ?? prop.size_value ?? 0), unit);
                      const perSqmConverted = rwf > 0 && sqm > 0 ? Math.round(convertFromRwf(rwf / sqm)) : 0;
                      return (
                        <td key={prop.id} className="py-3.5 px-2">
                          <div className="font-black text-sm text-[#0E2038] dark:text-teal-400 tabular-nums">
                            {formatPrice(rwf, prop.price_usd)}
                          </div>
                          {perSqmConverted > 0 && (
                            <div className="text-[11px] text-slate-400 tabular-nums">
                              {currency === 'RWF'
                                ? `RWF ${perSqmConverted.toLocaleString()} / sqm`
                                : `${perSqmConverted.toLocaleString()} ${currency} / sqm`}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>

                  {/* District */}
                  <tr className={rowDiffers.district ? 'bg-amber-50/40 dark:bg-amber-950/10' : ''}>
                    <td className="py-3.5 pr-4 font-bold text-slate-500 uppercase tracking-wider">
                      District
                      {rowDiffers.district && <span className="ml-1.5 text-[10px] text-amber-600 normal-case">· Differs</span>}
                    </td>
                    {activeCompared.map((prop) => (
                      <td key={prop.id} className="py-3.5 px-2 font-semibold text-slate-700 dark:text-slate-200">
                        <span className="inline-flex items-center gap-1">
                          <MapPin size={12} className="text-teal-600 shrink-0" />
                          {extractLocationParts(prop).district}
                        </span>
                      </td>
                    ))}
                  </tr>

                  {/* Sector */}
                  <tr className={rowDiffers.sector ? 'bg-amber-50/40 dark:bg-amber-950/10' : ''}>
                    <td className="py-3.5 pr-4 font-bold text-slate-500 uppercase tracking-wider">
                      Sector
                      {rowDiffers.sector && <span className="ml-1.5 text-[10px] text-amber-600 normal-case">· Differs</span>}
                    </td>
                    {activeCompared.map((prop) => (
                      <td key={prop.id} className="py-3.5 px-2 font-medium text-slate-700 dark:text-slate-300">
                        {extractLocationParts(prop).sector}
                      </td>
                    ))}
                  </tr>

                  {/* Land Size */}
                  <tr className={rowDiffers.size ? 'bg-amber-50/40 dark:bg-amber-950/10' : ''}>
                    <td className="py-3.5 pr-4 font-bold text-slate-500 uppercase tracking-wider">
                      Land Size
                      {rowDiffers.size && <span className="ml-1.5 text-[10px] text-amber-600 normal-case">· Differs</span>}
                    </td>
                    {activeCompared.map((prop) => {
                      const val = Number(prop.sizeValue ?? prop.size_value ?? 0);
                      const unit = (prop.sizeUnit ?? prop.size_unit) === 'hectare' ? 'hectare' : 'sqm';
                      return (
                        <td key={prop.id} className="py-3.5 px-2 font-bold text-slate-800 dark:text-slate-200 tabular-nums">
                          {val > 0 ? formatSize(val, unit) : '—'}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Property Type / Zoning */}
                  <tr className={rowDiffers.type ? 'bg-amber-50/40 dark:bg-amber-950/10' : ''}>
                    <td className="py-3.5 pr-4 font-bold text-slate-500 uppercase tracking-wider">
                      Property Type
                      {rowDiffers.type && <span className="ml-1.5 text-[10px] text-amber-600 normal-case">· Differs</span>}
                    </td>
                    {activeCompared.map((prop) => (
                      <td key={prop.id} className="py-3.5 px-2 capitalize text-slate-700 dark:text-slate-200 font-semibold">
                        {(prop.landUse || prop.zoning || prop.category || 'Land').toString()}
                      </td>
                    ))}
                  </tr>

                  {/* Ownership Documentation */}
                  <tr className={rowDiffers.docs ? 'bg-amber-50/40 dark:bg-amber-950/10' : ''}>
                    <td className="py-3.5 pr-4 font-bold text-slate-500 uppercase tracking-wider">
                      Documentation
                      {rowDiffers.docs && <span className="ml-1.5 text-[10px] text-amber-600 normal-case">· Differs</span>}
                    </td>
                    {activeCompared.map((prop) => (
                      <td key={prop.id} className="py-3.5 px-2 space-y-0.5">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {formatTenure(prop.tenureType)}
                        </div>
                        <div className="font-mono text-[11px] text-slate-400">
                          {prop.upi ? `UPI: ${prop.upi}` : 'UPI not listed'}
                        </div>
                      </td>
                    ))}
                  </tr>

                  {/* Verification Status */}
                  <tr className={rowDiffers.verified ? 'bg-amber-50/40 dark:bg-amber-950/10' : ''}>
                    <td className="py-3.5 pr-4 font-bold text-slate-500 uppercase tracking-wider">
                      Verification
                      {rowDiffers.verified && <span className="ml-1.5 text-[10px] text-amber-600 normal-case">· Differs</span>}
                    </td>
                    {activeCompared.map((prop) => (
                      <td key={prop.id} className="py-3.5 px-2">
                        {prop.upiVerified ? (
                          <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                            <ShieldCheck size={14} /> Title Docs Checked
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                            <AlertCircle size={14} /> Pending RLMUA Check
                          </span>
                        )}
                      </td>
                    ))}
                  </tr>

                  {/* Facilities */}
                  <tr className={rowDiffers.facilities ? 'bg-amber-50/40 dark:bg-amber-950/10' : ''}>
                    <td className="py-3.5 pr-4 font-bold text-slate-500 uppercase tracking-wider">
                      Facilities
                      {rowDiffers.facilities && <span className="ml-1.5 text-[10px] text-amber-600 normal-case">· Differs</span>}
                    </td>
                    {activeCompared.map((prop) => {
                      const hasAnyInfo =
                        prop.hasRoadAccess !== undefined ||
                        prop.hasWater !== undefined ||
                        prop.hasElectricity !== undefined;
                      const list = formatFacilities(prop);
                      return (
                        <td key={prop.id} className="py-3.5 px-2">
                          {!hasAnyInfo ? (
                            <span className="text-slate-400">Details on parcel page</span>
                          ) : list.length === 0 ? (
                            <span className="text-slate-400">None reported</span>
                          ) : (
                            <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                              {prop.hasRoadAccess && (
                                <span className="inline-flex items-center gap-1">
                                  <Route size={12} className="text-teal-600" /> Road
                                </span>
                              )}
                              {prop.hasWater && (
                                <span className="inline-flex items-center gap-1">
                                  <Droplet size={12} className="text-sky-600" /> Water
                                </span>
                              )}
                              {prop.hasElectricity && (
                                <span className="inline-flex items-center gap-1">
                                  <Zap size={12} className="text-amber-500" /> Power
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>

                  {/* Action */}
                  <tr>
                    <td className="py-3.5 pr-4 font-bold text-slate-500 uppercase tracking-wider">Action</td>
                    {activeCompared.map((prop) => (
                      <td key={prop.id} className="py-3.5 px-2">
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            navigate(`/properties/${prop.slug || prop.id}`);
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                        >
                          <span>View Plot</span>
                          <ExternalLink size={12} />
                        </button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
