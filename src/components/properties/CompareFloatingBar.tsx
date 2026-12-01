import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ArrowRightLeft,
  MapPin,
  Zap,
  Droplet,
  Route,
  ExternalLink,
  Trash2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useCompare } from '@/context/CompareContext';
import { useCurrency } from '@/context/CurrencyContext';
import { formatSize, toSqm } from '@/utils/listingAdapters';
import surveyedParcelImg from '@/assets/images/rwandan_surveyed_parcel_1796123953685.jpg';

export const CompareFloatingBar: React.FC = () => {
  const navigate = useNavigate();
  const {
    comparedItems,
    removeFromCompare,
    clearCompare,
    isCompareDrawerOpen,
    setIsCompareDrawerOpen,
  } = useCompare();
  const { formatPrice, convertFromRwf, currency } = useCurrency();

  if (comparedItems.length === 0) return null;

  return (
    <>
      {/* Floating Bottom Bar */}
      <AnimatePresence>
        {!isCompareDrawerOpen && (
          <motion.div
            initial={{ y: 50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 50, opacity: 0 }}
            className="fixed bottom-6 right-6 z-40 flex items-center gap-3 bg-[#0B1526]/95 text-white backdrop-blur-md px-4 py-2.5 rounded-2xl shadow-2xl border border-slate-700/80"
          >
            <div className="flex items-center gap-2">
              <div className="flex -space-x-2">
                {comparedItems.map((item) => (
                  <img
                    key={item.id}
                    src={item.cover_image || item.imageUrl || item.images?.[0] || surveyedParcelImg}
                    alt={item.title}
                    className="w-7 h-7 rounded-full object-cover border-2 border-[#0B1526]"
                  />
                ))}
              </div>
              <span className="text-xs font-bold text-slate-200 tabular-nums">
                {comparedItems.length} {comparedItems.length === 1 ? 'Plot' : 'Plots'} Selected
              </span>
            </div>

            <div className="h-4 w-px bg-slate-700" />

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setIsCompareDrawerOpen(true)}
                className="px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors shadow-xs"
              >
                <ArrowRightLeft size={13} />
                <span>Compare</span>
              </button>

              <button
                type="button"
                onClick={clearCompare}
                aria-label="Clear selected plots"
                className="p-1.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors cursor-pointer"
                title="Clear all"
              >
                <X size={14} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Side-by-Side Comparison Matrix Modal */}
      <AnimatePresence>
        {isCompareDrawerOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-md overflow-y-auto"
            role="dialog"
            aria-modal="true"
            aria-label="Compare Land Plots"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 15 }}
              className="relative bg-white dark:bg-[#0E1726] rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl w-full max-w-5xl overflow-hidden my-auto max-h-[92vh] flex flex-col"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/40 shrink-0">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold shrink-0">
                    <ArrowRightLeft size={18} />
                  </div>
                  <div>
                    <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                      Plot Comparison Matrix ({comparedItems.length}/4)
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Side-by-side comparison of price, location, size, documentation, and facilities
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={clearCompare}
                    className="px-2.5 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Trash2 size={13} /> Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsCompareDrawerOpen(false)}
                    aria-label="Close comparison drawer"
                    className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>
              </div>

              {/* Matrix Table */}
              <div className="p-6 overflow-y-auto overflow-x-auto flex-1 custom-scrollbar">
                <div
                  className="min-w-[650px] grid gap-4"
                  style={{
                    gridTemplateColumns: `180px repeat(${comparedItems.length}, minmax(180px, 1fr))`,
                  }}
                >
                  {/* Left Column: Metric Labels */}
                  <div className="space-y-6 pt-52 font-bold text-xs text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    <div className="h-10 flex items-center">Price ({currency})</div>
                    <div className="h-10 flex items-center">Price / sqm</div>
                    <div className="h-10 flex items-center">Land Size</div>
                    <div className="h-10 flex items-center">District &amp; Sector</div>
                    <div className="h-10 flex items-center">Property Type</div>
                    <div className="h-10 flex items-center">Documentation</div>
                    <div className="h-10 flex items-center">Verification</div>
                    <div className="h-10 flex items-center">Facilities</div>
                    <div className="h-10 flex items-center">Action</div>
                  </div>

                  {/* Compared Property Columns */}
                  {comparedItems.map((prop) => {
                    const priceRwf = Number(prop.price_rwf ?? prop.price ?? 0);
                    const size = Number(prop.size_value ?? prop.sizeValue ?? 0);
                    const unit = (prop.size_unit ?? prop.sizeUnit) === 'hectare' ? 'hectare' : 'sqm';
                    const sqm = toSqm(size, unit);
                    const perSqmConverted = sqm > 0 && priceRwf > 0 ? Math.round(convertFromRwf(priceRwf / sqm)) : 0;
                    const coverImg =
                      prop.cover_image ?? prop.imageUrl ?? prop.images?.[0] ?? surveyedParcelImg;
                    const locationText =
                      prop.sector && prop.district
                        ? `${prop.sector}, ${prop.district}`
                        : prop.location || prop.district || 'Rwanda';

                    return (
                      <div
                        key={prop.id}
                        className="flex flex-col space-y-6 bg-slate-50/50 dark:bg-slate-900/30 rounded-2xl p-3 border border-slate-200/80 dark:border-slate-800/80"
                      >
                        {/* Header Property Card */}
                        <div className="h-48 flex flex-col justify-between p-2 rounded-xl bg-white dark:bg-[#111A29] border border-slate-200/80 dark:border-slate-800">
                          <div className="relative h-28 rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800">
                            <img
                              src={coverImg}
                              alt={prop.title}
                              className="w-full h-full object-cover"
                              referrerPolicy="no-referrer"
                            />
                            <button
                              type="button"
                              onClick={() => removeFromCompare(prop.id)}
                              aria-label="Remove from compare"
                              className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-slate-900/80 hover:bg-rose-600 text-white flex items-center justify-center transition-colors cursor-pointer"
                              title="Remove from compare"
                            >
                              <X size={12} />
                            </button>
                          </div>
                          <span className="text-xs font-bold text-slate-900 dark:text-white line-clamp-2 mt-1">
                            {prop.title}
                          </span>
                        </div>

                        {/* Metric: Price */}
                        <div className="h-10 flex items-center font-black text-sm text-teal-600 dark:text-teal-400 tabular-nums">
                          {formatPrice(priceRwf, prop.price_usd)}
                        </div>

                        {/* Metric: Price / sqm */}
                        <div className="h-10 flex items-center font-bold text-xs text-slate-800 dark:text-slate-200 tabular-nums">
                          {perSqmConverted > 0
                            ? currency === 'RWF'
                              ? `RWF ${perSqmConverted.toLocaleString()} / sqm`
                              : `${perSqmConverted.toLocaleString()} ${currency} / sqm`
                            : '—'}
                        </div>

                        {/* Metric: Parcel Size */}
                        <div className="h-10 flex items-center font-semibold text-xs text-slate-700 dark:text-slate-300 tabular-nums">
                          {size > 0 ? formatSize(size, unit) : '—'}
                        </div>

                        {/* Metric: Location */}
                        <div className="h-10 flex items-center text-xs text-slate-600 dark:text-slate-400 truncate">
                          <MapPin size={12} className="mr-1 shrink-0 text-teal-600" />
                          <span className="truncate">{locationText}</span>
                        </div>

                        {/* Metric: Property Type / Zoning */}
                        <div className="h-10 flex items-center capitalize text-xs font-bold text-slate-800 dark:text-slate-200">
                          {prop.landUse || prop.zoning || prop.category || 'Land'}
                        </div>

                        {/* Metric: Ownership Documentation */}
                        <div className="h-10 flex flex-col justify-center text-xs text-slate-600 dark:text-slate-300">
                          <span className="font-semibold capitalize">{prop.tenureType || 'Standard Title'}</span>
                          <span className="font-mono text-[10px] text-slate-400 truncate">
                            {prop.upi ? `UPI: ${prop.upi}` : 'UPI not listed'}
                          </span>
                        </div>

                        {/* Metric: Verification */}
                        <div className="h-10 flex items-center text-xs">
                          {prop.upiVerified ? (
                            <span className="inline-flex items-center gap-1 font-bold text-emerald-700 dark:text-emerald-400">
                              <ShieldCheck size={13} /> Title Checked
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-semibold text-amber-700 dark:text-amber-400">
                              <AlertCircle size={13} /> Pending Check
                            </span>
                          )}
                        </div>

                        {/* Metric: Infrastructure (Real Flags) */}
                        <div className="h-10 flex items-center gap-2 text-xs font-medium">
                          {prop.hasRoadAccess === undefined && prop.hasWater === undefined && prop.hasElectricity === undefined ? (
                            <span className="text-slate-400">See parcel page</span>
                          ) : !prop.hasRoadAccess && !prop.hasWater && !prop.hasElectricity ? (
                            <span className="text-slate-400">None listed</span>
                          ) : (
                            <div className="flex flex-wrap items-center gap-2 text-emerald-700 dark:text-emerald-400">
                              {prop.hasRoadAccess && (
                                <span className="inline-flex items-center gap-0.5"><Route size={12} /> Road</span>
                              )}
                              {prop.hasWater && (
                                <span className="inline-flex items-center gap-0.5"><Droplet size={12} /> Water</span>
                              )}
                              {prop.hasElectricity && (
                                <span className="inline-flex items-center gap-0.5"><Zap size={12} /> Power</span>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Direct View Action */}
                        <div className="h-10 flex items-center">
                          <button
                            type="button"
                            onClick={() => {
                              setIsCompareDrawerOpen(false);
                              navigate(`/properties/${prop.slug || prop.id}`);
                            }}
                            className="w-full py-2 px-3 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
                          >
                            <span>View Plot</span>
                            <ExternalLink size={12} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default CompareFloatingBar;
