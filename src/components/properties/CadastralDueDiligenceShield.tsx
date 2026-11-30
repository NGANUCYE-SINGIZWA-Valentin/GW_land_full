import React, { useState } from 'react';
import {
  ShieldCheck,
  Building,
  Mountain,
  Layers,
  Copy,
  Check,
  Info,
  Compass,
  FileCheck2,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';
import type { PropertyDetail } from '@/types/property';

interface CadastralDueDiligenceShieldProps {
  property: PropertyDetail;
}

const TENURE_COPY: Record<string, { title: string; subtitle: string }> = {
  freehold: { title: 'Freehold Title', subtitle: 'Seller-reported perpetual ownership' },
  leasehold: { title: 'Emphyteutic Lease', subtitle: 'Seller-reported state leasehold' },
  customary: { title: 'Customary Tenure', subtitle: 'Seller-reported customary holding' },
};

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

  const landUse = (property.landUse || 'residential').toLowerCase();

  const zoningProfile = landUse.includes('commercial')
    ? {
        code: 'C1 / Mixed Commercial Core',
        badgeColor: 'bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
        maxHeight: 'G+4 Floors (indicative)',
        coverage: 'Up to 70% Ground Coverage',
        permittedUse: 'Retail, offices, hospitality, upper-floor residential apartments',
      }
    : landUse.includes('agricultural')
    ? {
        code: 'A / Agricultural Protection',
        badgeColor: 'bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
        maxHeight: 'G+1 Farmhouse / Agro-processing',
        coverage: 'Up to 15% Ground Coverage',
        permittedUse: 'Farming, agro-forestry, greenhouse facilities, eco-tourism lodges',
      }
    : landUse.includes('mixed')
    ? {
        code: 'MU / Mixed-Use Corridor',
        badgeColor: 'bg-sky-50 dark:bg-sky-950/40 text-sky-700 dark:text-sky-300 border-sky-200 dark:border-sky-800',
        maxHeight: 'G+3 Mixed Commercial/Residential',
        coverage: 'Up to 60% Ground Coverage',
        permittedUse: 'Ground-floor retail/services with residential units above',
      }
    : {
        code: 'R1 / Low-to-Medium Residential',
        badgeColor: 'bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border-teal-200 dark:border-teal-800',
        maxHeight: 'G+1 to G+2 Single/Multi-Family',
        coverage: 'Up to 50% Ground Coverage',
        permittedUse: 'Single family villa, semi-detached townhouses, guest cottage',
      };

  const tenureMeta = property.tenureType
    ? TENURE_COPY[property.tenureType] ?? {
        title: property.tenureType,
        subtitle: 'Seller-provided tenure record',
      }
    : { title: 'Not Specified', subtitle: 'Confirm deed tenure with seller' };

  return (
    <div className="rounded-2xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-[#0E1726] p-6 shadow-xs space-y-6">
      {/* Title & Verification Distinction Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800/80">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center justify-center font-bold shrink-0">
            <ShieldCheck size={22} />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Cadastral &amp; Title Documentation Summary
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
                  property.upiVerified
                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800'
                    : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800'
                }`}
              >
                {property.upiVerified ? 'Title Docs Platform-Checked' : 'Seller-Submitted Info · Verify Independently'}
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Distinguishes platform document checks from official Rwanda Land Management &amp; Use Authority (RLMUA) records.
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
            <span>{copiedUpi ? 'UPI Copied' : 'Copy Seller UPI'}</span>
          </button>
        )}
      </div>

      {/* Primary Documentation & Verification Pillars Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Cadastral Identifier (UPI) */}
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Cadastral UPI
            </span>
            <span
              className={`w-2 h-2 rounded-full ${
                property.upiVerified
                  ? 'bg-emerald-500'
                  : property.upi
                  ? 'bg-amber-500'
                  : 'bg-slate-300'
              }`}
            />
          </div>
          <p className="font-mono text-xs font-extrabold text-slate-900 dark:text-white truncate">
            {property.upi || 'Not yet provided'}
          </p>
          <span
            className={`inline-block text-[11px] font-semibold ${
              property.upiVerified
                ? 'text-emerald-700 dark:text-emerald-400'
                : property.upi
                ? 'text-amber-700 dark:text-amber-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            {property.upiVerified
              ? 'Platform Document Checked'
              : property.upi
              ? 'Seller-Provided · Unverified'
              : 'Request UPI from Seller'}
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
            {tenureMeta.title}
          </p>
          <span className="inline-block text-[11px] text-slate-500 dark:text-slate-400">
            {tenureMeta.subtitle}
          </span>
        </div>

        {/* 3. Platform Verification vs Official Registry */}
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Official Registry Check
            </span>
            <ExternalLink size={13} className="text-slate-500" />
          </div>
          <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
            Verify via RLMUA / Irembo
          </p>
          <span className="inline-block text-[11px] text-slate-500 dark:text-slate-400">
            Confirm liens &amp; owner directly before payment
          </span>
        </div>

        {/* 4. Seller Verification Status */}
        <div className="p-4 rounded-xl bg-slate-50/70 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800/80 space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              Seller Account Review
            </span>
            {property.isVerifiedSeller ? (
              <ShieldCheck size={13} className="text-emerald-600" />
            ) : (
              <AlertCircle size={13} className="text-amber-500" />
            )}
          </div>
          <p
            className={`text-xs font-extrabold truncate ${
              property.isVerifiedSeller
                ? 'text-emerald-700 dark:text-emerald-400'
                : 'text-slate-800 dark:text-slate-200'
            }`}
          >
            {property.isVerifiedSeller ? 'Verified Account' : 'Standard Seller Account'}
          </p>
          <span className="inline-block text-[11px] text-slate-500 dark:text-slate-400">
            {property.isVerifiedSeller
              ? 'Identity reviewed by GW LAND'
              : 'ID verification not yet completed'}
          </span>
        </div>
      </div>

      {/* Rwanda Master Plan Zoning Guidelines (Indicative) */}
      <div className="p-4 rounded-xl bg-slate-50/50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Building size={16} className="text-teal-600 dark:text-teal-400" />
            <span className="text-xs font-extrabold text-slate-900 dark:text-white">
              Listed Zoning Category:
            </span>
            <span className={`px-2 py-0.5 rounded-md text-xs font-extrabold border ${zoningProfile.badgeColor}`}>
              {zoningProfile.code}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowZoningDetails(!showZoningDetails)}
            className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer self-start sm:self-auto"
          >
            {showZoningDetails ? 'Hide General Guidelines ▲' : 'View Indicative Guidelines ▼'}
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Layers size={14} className="text-slate-400 shrink-0" />
            <span><strong>Typical Height:</strong> {zoningProfile.maxHeight}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Compass size={14} className="text-slate-400 shrink-0" />
            <span><strong>Coverage:</strong> {zoningProfile.coverage}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300">
            <Mountain size={14} className="text-slate-400 shrink-0" />
            <span><strong>Boundaries:</strong> Confirm via site survey</span>
          </div>
        </div>

        {showZoningDetails && (
          <div className="pt-3 border-t border-slate-200/80 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-2">
            <p>
              <strong>Typical Permitted Uses:</strong> {zoningProfile.permittedUse}.
            </p>
            <div className="flex items-start gap-1.5 text-slate-500 text-[11px] pt-1">
              <Info size={12} className="text-teal-600 shrink-0 mt-0.5" />
              <span>
                Zoning guidelines are indicative under the Rwanda National Land Use Master Plan. Always verify parcel-specific boundaries, wetland buffers, and building permits at your District One-Stop Center and RLMUA.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CadastralDueDiligenceShield;
