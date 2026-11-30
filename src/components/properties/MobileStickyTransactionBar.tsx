import React from 'react';
import { MessageCircle, Calendar, ArrowRightLeft, Check } from 'lucide-react';
import { useCompare } from '@/context/CompareContext';
import { useCurrency } from '@/context/CurrencyContext';
import type { PropertyDetail } from '@/types/property';

interface MobileStickyTransactionBarProps {
  property: PropertyDetail;
  onOpenSiteVisit: () => void;
}

export const MobileStickyTransactionBar: React.FC<MobileStickyTransactionBarProps> = ({
  property,
  onOpenSiteVisit,
}) => {
  const { addToCompare, removeFromCompare, isInCompare, setIsCompareDrawerOpen } = useCompare();
  const { formatPrice } = useCurrency();

  const isCompared = isInCompare(property.id);

  const handleToggleCompare = () => {
    if (isCompared) {
      removeFromCompare(property.id);
    } else {
      addToCompare({
        id: property.id,
        slug: property.slug,
        title: property.title,
        price: property.price,
        price_rwf: property.price,
        price_usd: property.priceUsd ?? undefined,
        location: property.location,
        sizeValue: property.sizeValue,
        sizeUnit: property.sizeUnit,
        imageUrl: property.imageUrl || property.images?.[0],
        upi: property.upi ?? undefined,
        upiVerified: property.upiVerified,
        isVerifiedSeller: property.isVerifiedSeller,
        category: property.category,
        zoning: property.landUse ?? undefined,
        tenureType: property.tenureType ?? undefined,
        hasRoadAccess: property.hasRoadAccess,
        hasWater: property.hasWater,
        hasElectricity: property.hasElectricity,
      });
      setIsCompareDrawerOpen(true);
    }
  };

  const whatsappNumber = (
    property.seller?.whatsapp ||
    property.seller?.phone ||
    '+250788000000'
  ).replace(/[^0-9]/g, '');

  const whatsappMessage = encodeURIComponent(
    `Muraho! I am inquiring about "${property.title}" in ${property.location} (UPI: ${
      property.upi || 'N/A'
    }) listed on GW Land. Is this parcel available for a site visit?`
  );

  return (
    <div className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0E1726]/95 backdrop-blur-md border-t border-slate-200/90 dark:border-slate-800 px-4 py-2.5 shadow-[0_-4px_20px_rgba(0,0,0,0.08)]">
      <div className="flex items-center justify-between gap-3 max-w-md mx-auto">
        {/* Price & Title */}
        <div className="min-w-0 flex-1">
          <span className="block text-sm font-black text-slate-900 dark:text-white tabular-nums truncate">
            {formatPrice(property.price, property.priceUsd)}
          </span>
          <span className="block text-[11px] text-slate-500 dark:text-slate-400 truncate">
            {property.location}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleCompare}
            title={isCompared ? 'In Compare' : 'Add to Compare'}
            className={`p-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
              isCompared
                ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 border-teal-300 dark:border-teal-700'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
            }`}
          >
            {isCompared ? <Check size={16} /> : <ArrowRightLeft size={16} />}
          </button>

          <button
            type="button"
            onClick={onOpenSiteVisit}
            className="px-3 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-xs hover:bg-slate-800"
          >
            <Calendar size={14} />
            <span>Visit</span>
          </button>

          <a
            href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-3.5 py-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm shadow-emerald-500/20"
          >
            <MessageCircle size={14} />
            <span>WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
};

export default MobileStickyTransactionBar;
