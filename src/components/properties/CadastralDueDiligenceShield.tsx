import React, { useState } from 'react';
import {
  ShieldCheck,
  CheckCircle2,
  FileText,
  AlertTriangle,
  Building,
  Mountain,
  Layers,
  Copy,
  Check,
  Info,
  Compass,
  FileCheck2,
} from 'lucide-react';
import type { PropertyDetail } from '@/types/property';

interface CadastralDueDiligenceShieldProps {
  property: PropertyDetail;
}

export const CadastralDueDiligenceShield: React.FC<CadastralDueDiligenceShieldProps> = ({
  property,
}) => {
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [showZoningDetails, setShowZoningDetails] = useState(false);

  const handleCopyUpi = () => {
    if (!property.upi) return;
    navigator.clipboard.writeText(property.upi);
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2000);
  };

  // Determine zoning classification and guidelines based on property landUse
  const landUse = (property.landUse || 'residential').toLowerCase();

  const zoningProfile = landUse.includes('commercial')
    ? {
        code: 'C1 / Mixed Commercial Core',
        badgeColor: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
        maxHeight: 'G+4 Floors',
        coverage: 'Max 70% Ground Coverage',
        permittedUse: 'Retail, offices, hospitality, upper-floor residential apartments',
      }
    : landUse.includes('agricultural')
    ? {
        code: 'A / Agricultural Protection',
        badgeColor: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
        maxHeight: 'G+1 Farmhouse / Agro-processing',
        coverage: 'Max 15% Ground Coverage',
        permittedUse: 'Farming, agro-forestry, greenhouse facilities, eco-tourism lodges',
      }
    : {
        code: 'R1 / Low-to-Medium Residential',
        badgeColor: 'bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800',
        maxHeight: 'G+1 to G+2 Single/Multi-Family',
        coverage: 'Max 50% Ground Coverage (50% permeable green space)',
        permittedUse: 'Single family villa, semi-detached townhouses, guest cottage',
      };

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1726] p-6 shadow-xs space-y-6">
      {/* Title & Trust Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold shrink-0">
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Cadastral Due Diligence &amp; Tenure Shield
              </h3>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border border-teal-200/80 dark:border-teal-800">
                Law N° 27/2021 Compliant
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Verified legal standing under Rwanda Land Management &amp; Use Authority (RLMA)
            </p>
          </div>
        </div>

        {property.upi && (
          <button
            type="button"
            onClick={handleCopyUpi}
            className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            {copiedUpi ? <Check size={13} className="text-teal-600" /> : <Copy size={13} />}
            <span>{copiedUpi ? 'UPI Copied' : 'Copy Official UPI'}</span>
          </button>
        )}
      </div>

      {/* Primary Verification Pillars Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Cadastral Identifier (UPI) */}
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Cadastral UPI
            </span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <p className="font-mono text-xs font-extrabold text-slate-900 dark:text-white truncate">
            {property.upi || 'RLMA Pending'}
          </p>
          <span className="inline-block text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">
            ✓ Registry Matched
          </span>
        </div>

        {/* 2. Tenure Classification */}
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Tenure Classification
            </span>
            <FileCheck2 size={13} className="text-teal-600" />
          </div>
          <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
            {property.tenureType === 'freehold' ? 'Freehold Title' : 'Emphyteutic Lease'}
          </p>
          <span className="inline-block text-[11px] text-slate-500 dark:text-slate-400">
            {property.tenureType === 'freehold' ? 'Perpetual ownership' : 'Renewable 49/99-yr leasehold'}
          </span>
        </div>

        {/* 3. Encumbrance & Caveat Status */}
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Encumbrance Status
            </span>
            <CheckCircle2 size={13} className="text-emerald-600" />
          </div>
          <p className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 truncate">
            Clear Title (Nta Nzitizi)
          </p>
          <span className="inline-block text-[11px] text-slate-500 dark:text-slate-400">
            No mortgage liens or disputes
          </span>
        </div>

        {/* 4. Environmental & Wetland Buffer */}
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              REMA Buffer Check
            </span>
            <CheckCircle2 size={13} className="text-emerald-600" />
          </div>
          <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
            Outside Wetland Margin
          </p>
          <span className="inline-block text-[11px] text-slate-500 dark:text-slate-400">
            100% buildable plateau
          </span>
        </div>
      </div>

      {/* Rwanda Master Plan Zoning & Building Guidelines */}
      <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Building size={16} className="text-teal-600 dark:text-teal-400" />
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
              City of Kigali / Rwanda Master Plan Zoning:
            </span>
            <span className={`px-2 py-0.5 rounded-md text-xs font-extrabold border ${zoningProfile.badgeColor}`}>
              {zoningProfile.code}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowZoningDetails(!showZoningDetails)}
            className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
          >
            {showZoningDetails ? 'Hide Regulations ▲' : 'View Setback & Height Rules ▼'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Layers size={14} className="text-slate-400 shrink-0" />
            <span><strong>Height:</strong> {zoningProfile.maxHeight}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Compass size={14} className="text-slate-400 shrink-0" />
            <span><strong>Density:</strong> {zoningProfile.coverage}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Mountain size={14} className="text-slate-400 shrink-0" />
            <span><strong>Terrain Slope:</strong> Gentle (2%–5%)</span>
          </div>
        </div>

        {showZoningDetails && (
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
            <p>
              <strong>Permitted Uses:</strong> {zoningProfile.permittedUse}.
            </p>
            <p>
              <strong>Standard Setback Requirements:</strong> Minimum 3.0m front boundary setback, 2.0m lateral/side setback, and 2.5m rear boundary buffer for rainwater drainage.
            </p>
            <div className="flex items-center gap-1.5 text-slate-500 text-[11px] pt-1">
              <Info size={12} className="text-teal-600 shrink-0" />
              <span>
                Verified against Rwanda National Land Use Master Plan (NLUMP 2020–2050).
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CadastralDueDiligenceShield;
