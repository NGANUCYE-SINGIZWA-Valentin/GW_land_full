import React, { useState, useEffect } from 'react';
import {
  X,
  Calculator,
  TrendingUp,
  MapPin,
  CheckCircle2,
  Building,
  Zap,
  Droplet,
  Route,
  Coins,
  ShieldAlert,
  ArrowRight,
} from 'lucide-react';
import { estimateLandValuation, ValuationResult } from '@/api/valuation';

interface LandValuationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDistrict?: string;
  initialSector?: string;
  initialSize?: number;
  initialLandUse?: string;
}

const DISTRICT_OPTIONS = [
  'Gasabo',
  'Kicukiro',
  'Nyarugenge',
  'Bugesera',
  'Musanze',
  'Rubavu',
  'Rwamagana',
  'Huye',
];

export const LandValuationModal: React.FC<LandValuationModalProps> = ({
  isOpen,
  onClose,
  initialDistrict = 'Gasabo',
  initialSector = 'Kibagabaga',
  initialSize = 500,
  initialLandUse = 'residential',
}) => {
  const [district, setDistrict] = useState(initialDistrict);
  const [sector, setSector] = useState(initialSector);
  const [sizeSqm, setSizeSqm] = useState<number>(initialSize);
  const [landUse, setLandUse] = useState<any>(initialLandUse);
  const [roadType, setRoadType] = useState<any>('paved_asphalt');
  const [hasWater, setHasWater] = useState(true);
  const [hasElectricity, setHasElectricity] = useState(true);
  const [topography, setTopography] = useState<any>('gentle_slope');
  const [tenureType, setTenureType] = useState<any>('leasehold');

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ValuationResult | null>(null);

  const runValuation = async () => {
    setLoading(true);
    try {
      const res = await estimateLandValuation({
        districtName: district,
        sectorName: sector,
        sizeSqm,
        landUse,
        roadType,
        hasWater,
        hasElectricity,
        topography,
        tenureType,
      });
      setResult(res);
    } catch {
      /* fallback graceful display */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      runValuation();
    }
  }, [isOpen, district, sector, sizeSqm, landUse, roadType, hasWater, hasElectricity, topography, tenureType]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
      <div className="relative bg-white dark:bg-[#0E1726] rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl w-full max-w-4xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-900/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
              <Calculator size={20} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Automated Land Valuation Model (AVM)
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Institutional land appraisal calibrated with Kigali &amp; Rwanda cadastral registry transaction data
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Body Grid: Controls vs Results */}
        <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 custom-scrollbar">
          {/* Left Column: Parameter Form (5 Cols) */}
          <div className="lg:col-span-5 space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-slate-400">
              Parcel Characteristics
            </h4>

            {/* District & Sector */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  District
                </label>
                <select
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                >
                  {DISTRICT_OPTIONS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Sector / Corridor
                </label>
                <input
                  type="text"
                  value={sector}
                  onChange={(e) => setSector(e.target.value)}
                  placeholder="e.g. Kibagabaga"
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                />
              </div>
            </div>

            {/* Parcel Size */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                Parcel Size (m²)
              </label>
              <input
                type="number"
                min="50"
                step="50"
                value={sizeSqm}
                onChange={(e) => setSizeSqm(Number(e.target.value))}
                className="w-full px-3 py-2 text-xs font-bold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 tabular-nums"
              />
            </div>

            {/* Zoning Land Use */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                Master Plan Zoning
              </label>
              <select
                value={landUse}
                onChange={(e) => setLandUse(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              >
                <option value="residential">Residential (R1/R2)</option>
                <option value="commercial">Commercial Core (C1/C2)</option>
                <option value="mixed">Mixed-Use Commercial &amp; Residential</option>
                <option value="industrial">Industrial &amp; Logistics (I)</option>
                <option value="agricultural">Agricultural / Agro-Forestry (A)</option>
              </select>
            </div>

            {/* Road Access */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                Road Frontage
              </label>
              <select
                value={roadType}
                onChange={(e) => setRoadType(e.target.value)}
                className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
              >
                <option value="paved_asphalt">Paved Tarmac / Asphalt Road (+25%)</option>
                <option value="murram_graded">Graded Murram / Laterite Road (Standard)</option>
                <option value="dirt_track">Dirt Track / Secondary Access (-15%)</option>
              </select>
            </div>

            {/* Utilities */}
            <div>
              <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-2">
                Municipal Utilities
              </label>
              <div className="flex gap-4">
                <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasWater}
                    onChange={(e) => setHasWater(e.target.checked)}
                    className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                  />
                  <span>WASAC Water</span>
                </label>

                <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hasElectricity}
                    onChange={(e) => setHasElectricity(e.target.checked)}
                    className="w-4 h-4 rounded text-teal-600 focus:ring-teal-500"
                  />
                  <span>REG Power</span>
                </label>
              </div>
            </div>

            {/* Topography & Tenure */}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Slope Gradient
                </label>
                <select
                  value={topography}
                  onChange={(e) => setTopography(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                >
                  <option value="flat">Flat Plateau (+5%)</option>
                  <option value="gentle_slope">Gentle Slope (0%)</option>
                  <option value="steep_hill">Steep Hill (-15%)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-400 mb-1">
                  Tenure
                </label>
                <select
                  value={tenureType}
                  onChange={(e) => setTenureType(e.target.value)}
                  className="w-full px-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200"
                >
                  <option value="leasehold">Emphyteutic Lease</option>
                  <option value="freehold">Freehold Title (+12%)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Right Column: Live Appraisal Results (7 Cols) */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
            {result ? (
              <div className="space-y-4">
                {/* Hero Appraisal Card */}
                <div className="p-5 rounded-3xl bg-gradient-to-br from-[#0B1526] via-[#102038] to-[#1A3860] text-white shadow-xl relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-black tracking-wider uppercase text-teal-400">
                      Estimated Market Valuation
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-500/20 text-teal-300 border border-teal-500/30">
                      {result.benchmark.confidenceScorePct}% Confidence Score
                    </span>
                  </div>

                  <div className="mt-3">
                    <h2 className="text-2xl sm:text-3xl font-black tracking-tight tabular-nums text-white">
                      RWF {result.currencyRwf.median.toLocaleString()}
                    </h2>
                    <p className="text-xs text-slate-300 font-semibold mt-0.5">
                      ≈ ${result.currencyUsd.median.toLocaleString()} USD ·{' '}
                      <span className="text-teal-300 font-extrabold">
                        RWF {result.currencyRwf.pricePerSqm.toLocaleString()} / m²
                      </span>
                    </p>
                  </div>

                  {/* Valuation Range (Min - Max) */}
                  <div className="mt-4 pt-3 border-t border-slate-700/60 grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">
                        Conservative Floor
                      </span>
                      <span className="font-extrabold text-slate-200 tabular-nums">
                        RWF {result.currencyRwf.low.toLocaleString()}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] uppercase font-bold">
                        High Watermark
                      </span>
                      <span className="font-extrabold text-teal-300 tabular-nums">
                        RWF {result.currencyRwf.high.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Economic Benchmarks Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold mb-1">
                      <TrendingUp size={13} className="text-teal-600" />
                      <span>Annual Appreciation</span>
                    </div>
                    <p className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                      +{result.benchmark.annualAppreciationPct}% YoY
                    </p>
                    <span className="text-[10px] text-slate-500">Historical corridor gain</span>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800">
                    <div className="flex items-center gap-1.5 text-xs text-slate-400 font-bold mb-1">
                      <Coins size={13} className="text-teal-600" />
                      <span>Estimated Annual Land Tax</span>
                    </div>
                    <p className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                      RWF {result.benchmark.estimatedAnnualTaxRwf.toLocaleString()} / yr
                    </p>
                    <span className="text-[10px] text-slate-500">
                      RWF {result.benchmark.taxPerSqm} / m² (Law N° 027/2023)
                    </span>
                  </div>
                </div>

                {/* Key Valuation Drivers */}
                <div className="p-4 rounded-2xl bg-slate-50/70 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 space-y-2">
                  <h5 className="text-xs font-black uppercase tracking-wider text-slate-700 dark:text-slate-300">
                    Key Valuation Drivers
                  </h5>
                  <ul className="space-y-1.5">
                    {result.valuationDrivers.map((driver, idx) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-slate-600 dark:text-slate-300">
                        <CheckCircle2 size={13} className="text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                        <span>{driver}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="h-full flex items-center justify-center text-xs text-slate-400">
                Calculating valuation…
              </div>
            )}

            <p className="text-[11px] text-slate-400 dark:text-slate-500 italic text-center">
              * Valuations represent mathematical market estimates based on recent registry deeds and cannot substitute for an on-site physical appraisal by a certified member of the Institute of Real Property Valuers in Rwanda (IRPV).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandValuationModal;
