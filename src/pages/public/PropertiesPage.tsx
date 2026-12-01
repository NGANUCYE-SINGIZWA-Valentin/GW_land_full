import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Star,
  X,
  LayoutGrid,
  List,
  Columns2,
  Map,
  MapPin,
  Maximize2,
  ShieldCheck,
  Heart,
  ArrowRightLeft,
  Check,
  ArrowUpDown,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { SEO } from '@/components/seo/SEO';
import { BreadcrumbJsonLd, PropertyItemListJsonLd } from '@/components/seo/JsonLd';
import { BreadcrumbNav } from '@/components/navigation/BreadcrumbNav';
import { Container } from '@/components/ui/Container';
import { PropertyCard } from '@/components/ui/Card';
import { PropertyMap } from '@/components/public/PropertyMap';
import { PropertyGridSkeleton } from '@/components/properties/PropertySkeletons';
import { Skeleton } from '@/components/ui/Skeleton';
import { PropertiesNewsletter } from '@/components/ui/Newsletter';
import { PRICE_RANGES, SIZE_RANGES } from '@/data/filters';
import { useLocations } from '@/hooks/useLocations';
import { useAuth } from '@/components/auth/AuthContext';
import { useFavorites } from '@/components/favorites/FavoritesContext';
import { useCompare } from '@/context/CompareContext';
import { useCurrency } from '@/context/CurrencyContext';
import * as listingsApi from '@/api/listings';
import type { Sector } from '@/api/types';
import { adaptListingSummary, formatSize } from '@/utils/listingAdapters';
import type { Property, PropertyCategory } from '@/types/property';
import { Highlight } from '@/components/ui/Highlight';

export { Highlight };

type SortOption = 'newest' | 'price_asc' | 'price_desc' | 'size_desc';

const LAND_USE_OPTIONS = [
  { value: '', label: 'All Zoning / Uses' },
  { value: 'residential', label: 'Residential' },
  { value: 'commercial', label: 'Commercial' },
  { value: 'mixed', label: 'Mixed-Use' },
  { value: 'agricultural', label: 'Agricultural' },
] as const;

interface FilterFormProps {
  textQuery: string;
  districtId: number | null;
  sectorId: number | null;
  landUse: string;
  priceIdx: number;
  sizeIdx: number;
  featuredOnly: boolean;
  districts: { id: number; name: string; province?: string }[];
  sectors: Sector[];
  sectorsLoading?: boolean;
  onTextQueryChange: (value: string) => void;
  onDistrictChange: (value: number | null) => void;
  onSectorChange: (value: number | null) => void;
  onLandUseChange: (value: string) => void;
  onPriceIdxChange: (value: number) => void;
  onSizeIdxChange: (value: number) => void;
  onFeaturedChange: (value: boolean) => void;
  onClearFilters: () => void;
}

const FilterForm: React.FC<FilterFormProps> = ({
  textQuery,
  districtId,
  sectorId,
  landUse,
  priceIdx,
  sizeIdx,
  featuredOnly,
  districts,
  sectors,
  sectorsLoading,
  onTextQueryChange,
  onDistrictChange,
  onSectorChange,
  onLandUseChange,
  onPriceIdxChange,
  onSizeIdxChange,
  onFeaturedChange,
  onClearFilters,
}) => {
  const { t } = useTranslation();
  return (
    <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-[0_18px_45px_-28px_rgba(10,31,68,0.45)]">
      <div className="mb-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-secondary">
            {t('properties.refineSearch')}
          </p>
        </div>
        <SlidersHorizontal size={18} className="text-[#0a1f44] dark:text-slate-300" />
      </div>

      <div className="space-y-4">
        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
          {t('properties.keyword')}
          <input
            value={textQuery}
            onChange={(event) => onTextQueryChange(event.target.value)}
            placeholder={t('properties.keywordPlaceholder')}
            className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-brand-secondary focus:bg-white dark:focus:bg-slate-800 focus:ring-4 focus:ring-brand-secondary/10"
          />
        </label>

        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
          {t('properties.district')}
          <select
            value={districtId ?? ''}
            onChange={(event) => onDistrictChange(event.target.value ? Number(event.target.value) : null)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/10"
          >
            <option value="">{t('properties.allDistricts')}</option>
            {districts.map((d) => (
              <option key={d.id} value={d.id} className="bg-white dark:bg-slate-900">
                {d.name}{d.province ? ` (${d.province})` : ''}
              </option>
            ))}
          </select>
        </label>

        {districtId !== null && (
          <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
            Sector
            <select
              value={sectorId ?? ''}
              disabled={sectorsLoading || sectors.length === 0}
              onChange={(event) => onSectorChange(event.target.value ? Number(event.target.value) : null)}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/10 disabled:opacity-60"
            >
              <option value="">{sectorsLoading ? 'Loading sectors...' : 'All Sectors'}</option>
              {sectors.map((s) => (
                <option key={s.id} value={s.id} className="bg-white dark:bg-slate-900">
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
          Land Use & Zoning
          <select
            value={landUse}
            onChange={(event) => onLandUseChange(event.target.value)}
            className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/10"
          >
            {LAND_USE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value} className="bg-white dark:bg-slate-900">
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
          {t('properties.price')}
          <select
            value={priceIdx}
            onChange={(event) => onPriceIdxChange(Number(event.target.value))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/10"
          >
            {PRICE_RANGES.map((range, index) => (
              <option key={range.label} value={index} className="bg-white dark:bg-slate-900">
                {range.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block text-xs font-semibold text-slate-600 dark:text-slate-400">
          {t('properties.landSize')}
          <select
            value={sizeIdx}
            onChange={(event) => onSizeIdxChange(Number(event.target.value))}
            className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/10"
          >
            {SIZE_RANGES.map((range, index) => (
              <option key={range.label} value={index} className="bg-white dark:bg-slate-900">
                {range.label}
              </option>
            ))}
          </select>
        </label>

        <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={featuredOnly}
            onChange={(event) => onFeaturedChange(event.target.checked)}
            className="rounded border-slate-300 text-brand-primary focus:ring-brand-primary h-4 w-4"
          />
          <Star size={14} className="text-amber-500" /> {t('properties.featuredOnlyValue')}
        </label>
      </div>

      <button
        type="button"
        onClick={onClearFilters}
        className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-2.5 text-sm font-bold text-slate-700 dark:text-slate-200 transition-all duration-200 hover:bg-brand-primary hover:text-white dark:hover:bg-brand-secondary dark:hover:text-slate-950 shadow-xs cursor-pointer"
      >
        <RotateCcw size={15} /> {t('properties.resetFilters')}
      </button>
    </div>
  );
};

interface PropertyListRowProps {
  property: Property;
  highlight: string;
  isActive: boolean;
  onHover: (id: string | null) => void;
}

const PropertyListRow: React.FC<PropertyListRowProps> = ({ property, highlight, isActive, onHover }) => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const { isFavorited, toggleFavorite } = useFavorites();
  const { addToCompare, removeFromCompare, isInCompare } = useCompare();
  const { formatPrice } = useCurrency();

  const compared = isInCompare(property.id);
  const favorited = isAuthenticated && isFavorited(property.id);

  return (
    <Link
      to={`/properties/${property.slug || property.id}`}
      onMouseEnter={() => onHover(property.id)}
      onMouseLeave={() => onHover(null)}
      className={`group flex flex-col sm:flex-row overflow-hidden rounded-2xl border bg-white dark:bg-[#111A29] transition-all duration-200 ${
        isActive
          ? 'border-teal-500 ring-2 ring-teal-500/25 shadow-md'
          : 'border-slate-200/80 dark:border-slate-800/80 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-md'
      }`}
    >
      <div className="relative h-48 sm:h-auto sm:w-64 shrink-0 overflow-hidden bg-slate-100 dark:bg-slate-800">
        <img
          src={property.imageUrl}
          alt={property.title}
          loading="lazy"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute bottom-2.5 left-2.5 flex flex-wrap gap-1.5">
          {property.tag === 'FEATURED' && (
            <span className="text-[10px] tracking-wider font-extrabold px-2 py-0.5 rounded-md bg-[#0E2038]/95 text-white">
              FEATURED
            </span>
          )}
          {property.upiVerified && (
            <span className="text-[10px] tracking-wider font-extrabold px-2 py-0.5 rounded-md bg-emerald-700/95 text-white inline-flex items-center gap-1">
              <ShieldCheck size={11} /> VERIFIED TITLE
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 p-5 flex flex-col justify-between gap-4 min-w-0">
        <div className="space-y-1.5">
          <div className="flex items-start justify-between gap-3">
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-teal-600 dark:group-hover:text-teal-400 transition-colors line-clamp-1">
              <Highlight text={property.title} query={highlight} />
            </h3>
            <span className="text-base sm:text-lg font-black text-[#0E2038] dark:text-teal-300 tabular-nums shrink-0">
              {formatPrice(property.price, property.priceUsd)}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
            <span className="inline-flex items-center gap-1">
              <MapPin size={13} className="text-teal-600 dark:text-teal-400" />
              <Highlight text={property.location} query={highlight} />
            </span>
            <span className="inline-flex items-center gap-1 tabular-nums font-semibold">
              <Maximize2 size={12} />
              {formatSize(property.sizeValue, property.sizeUnit)}
            </span>
            {property.landUse && (
              <span className="capitalize font-semibold text-slate-600 dark:text-slate-300">
                {property.landUse} zoning
              </span>
            )}
          </div>

          {property.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 pt-1 leading-relaxed">
              {property.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (!isAuthenticated) {
                  navigate('/login');
                  return;
                }
                toggleFavorite(property.id);
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                favorited
                  ? 'border-rose-200 bg-rose-50 dark:bg-rose-950/50 dark:border-rose-900 text-rose-600'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-rose-500'
              }`}
            >
              <Heart size={13} className={favorited ? 'fill-rose-500 text-rose-500' : ''} />
              {favorited ? 'Saved' : 'Save'}
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (compared) removeFromCompare(property.id);
                else {
                  addToCompare({
                    id: property.id,
                    slug: property.slug,
                    title: property.title,
                    price: property.price,
                    price_rwf: property.price,
                    price_usd: property.priceUsd ?? undefined,
                    location: property.location,
                    district: property.district,
                    sector: property.sector,
                    sizeValue: property.sizeValue,
                    sizeUnit: property.sizeUnit,
                    imageUrl: property.imageUrl,
                    upi: property.upi ?? undefined,
                    upiVerified: property.upiVerified,
                    isVerifiedSeller: property.isVerifiedSeller,
                    category: property.category,
                    zoning: property.landUse ?? undefined,
                    landUse: property.landUse ?? undefined,
                    tenureType: property.tenureType ?? undefined,
                    hasRoadAccess: property.hasRoadAccess,
                    hasWater: property.hasWater,
                    hasElectricity: property.hasElectricity,
                  });
                }
              }}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs font-bold transition-colors cursor-pointer ${
                compared
                  ? 'border-teal-500 bg-teal-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:text-teal-600'
              }`}
            >
              {compared ? <Check size={13} /> : <ArrowRightLeft size={13} />}
              {compared ? 'In Compare' : 'Compare'}
            </button>
          </div>

          <span className="text-xs font-extrabold text-teal-700 dark:text-teal-400">
            View Parcel Details →
          </span>
        </div>
      </div>
    </Link>
  );
};

export const PropertiesPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { districts, getSectors } = useLocations();

  const [textQuery, setTextQuery] = useState(searchParams.get('q') ?? '');
  const [districtId, setDistrictId] = useState<number | null>(
    searchParams.get('district_id') ? Number(searchParams.get('district_id')) : null
  );
  const [sectorId, setSectorId] = useState<number | null>(
    searchParams.get('sector_id') ? Number(searchParams.get('sector_id')) : null
  );
  const [sectors, setSectors] = useState<Sector[]>([]);
  const [sectorsLoading, setSectorsLoading] = useState(false);

  const [landUse, setLandUse] = useState(searchParams.get('land_use') ?? '');
  const [sortBy, setSortBy] = useState<SortOption>(
    (searchParams.get('sort') as SortOption) || 'newest'
  );
  const [priceIdx, setPriceIdx] = useState(0);
  const [sizeIdx, setSizeIdx] = useState(0);
  const [featuredOnly, setFeaturedOnly] = useState(searchParams.get('featured') === 'true');
  const [page, setPage] = useState(1);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [properties, setProperties] = useState<Property[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'split' | 'map'>('grid');
  const [hoveredPropertyId, setHoveredPropertyId] = useState<string | null>(null);
  const [activePropertyId, setActivePropertyId] = useState<string | null>(null);
  const mapStripRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [mobileFiltersOpen]);

  // Populate sectors whenever district changes
  useEffect(() => {
    if (!districtId) {
      setSectors([]);
      setSectorId(null);
      return;
    }
    let cancelled = false;
    setSectorsLoading(true);
    getSectors(districtId)
      .then((list) => {
        if (!cancelled) setSectors(list);
      })
      .finally(() => {
        if (!cancelled) setSectorsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [districtId, getSectors]);

  const handleDistrictChange = (nextDistrictId: number | null) => {
    setDistrictId(nextDistrictId);
    setSectorId(null);
  };

  const [selectedCategories, setSelectedCategories] = useState<PropertyCategory[]>([
    'land',
    'house',
    'commercial',
  ]);

  const handleToggleCategory = (category: PropertyCategory) => {
    setSelectedCategories((prev) => {
      if (prev.includes(category)) {
        if (prev.length === 1) return ['land', 'house', 'commercial'];
        return prev.filter((c) => c !== category);
      }
      return [...prev, category];
    });
  };

  const handleResetCategories = () => {
    setSelectedCategories(['land', 'house', 'commercial']);
  };

  const displayProperties = useMemo(() => {
    return properties.filter((p) => {
      const cat = p.category || 'land';
      return selectedCategories.includes(cat);
    });
  }, [properties, selectedCategories]);

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (textQuery.trim()) count++;
    if (districtId !== null) count++;
    if (sectorId !== null) count++;
    if (landUse) count++;
    if (priceIdx > 0) count++;
    if (sizeIdx > 0) count++;
    if (featuredOnly) count++;
    return count;
  }, [textQuery, districtId, sectorId, landUse, priceIdx, sizeIdx, featuredOnly]);

  useEffect(() => {
    const minPrice = searchParams.get('min_price');
    const maxPrice = searchParams.get('max_price');
    if (minPrice || maxPrice) {
      const idx = PRICE_RANGES.findIndex(
        (r) => String(r.min || '') === (minPrice ?? '') && String(r.max === Infinity ? '' : r.max) === (maxPrice ?? '')
      );
      if (idx >= 0) setPriceIdx(idx);
    }
    const minSize = searchParams.get('min_size');
    const maxSize = searchParams.get('max_size');
    if (minSize || maxSize) {
      const idx = SIZE_RANGES.findIndex(
        (r) => String(r.min || '') === (minSize ?? '') && String(r.max === Infinity ? '' : r.max) === (maxSize ?? '')
      );
      if (idx >= 0) setSizeIdx(idx);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setPage(1);
  }, [textQuery, districtId, sectorId, landUse, sortBy, priceIdx, sizeIdx, featuredOnly]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    const price = PRICE_RANGES[priceIdx];
    const sizeRange = SIZE_RANGES[sizeIdx];

    listingsApi
      .getPublicListings({
        page,
        limit: 12,
        q: textQuery.trim() || undefined,
        district_id: districtId ?? undefined,
        sector_id: sectorId ?? undefined,
        land_use: landUse || undefined,
        sort: sortBy,
        min_price: price.min > 0 ? price.min : undefined,
        max_price: price.max !== Infinity ? price.max : undefined,
        min_size: sizeRange.min > 0 ? sizeRange.min : undefined,
        max_size: sizeRange.max !== Infinity ? sizeRange.max : undefined,
        featured: featuredOnly || undefined,
      })
      .then((res) => {
        if (cancelled) return;
        setProperties(res.listings.map(adaptListingSummary));
        setTotalPages(res.total_pages);
        setTotal(res.total);
      })
      .catch(() => {
        if (!cancelled) {
          setProperties([]);
          setTotalPages(1);
          setTotal(0);
        }
      })
      .finally(() => !cancelled && setLoading(false));

    return () => {
      cancelled = true;
    };
  }, [page, textQuery, districtId, sectorId, landUse, sortBy, priceIdx, sizeIdx, featuredOnly]);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (textQuery.trim()) params.q = textQuery.trim();
    if (districtId) params.district_id = String(districtId);
    if (sectorId) params.sector_id = String(sectorId);
    if (landUse) params.land_use = landUse;
    if (sortBy !== 'newest') params.sort = sortBy;
    if (featuredOnly) params.featured = 'true';
    setSearchParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textQuery, districtId, sectorId, landUse, sortBy, featuredOnly]);

  const districtOptions = useMemo(
    () => districts.map((d) => ({ id: d.id, name: d.name, province: d.province })),
    [districts]
  );

  const clearFilters = () => {
    setTextQuery('');
    setDistrictId(null);
    setSectorId(null);
    setLandUse('');
    setSortBy('newest');
    setPriceIdx(0);
    setSizeIdx(0);
    setFeaturedOnly(false);
  };

  const activeDistrictName = districtId
    ? districtOptions.find((d) => d.id === districtId)?.name
    : null;

  const dynamicTitle = useMemo(() => {
    const parts: string[] = [];
    if (featuredOnly) parts.push('Featured');
    if (landUse) parts.push(`${landUse.charAt(0).toUpperCase() + landUse.slice(1)}`);
    if (textQuery.trim()) parts.push(`"${textQuery.trim()}"`);
    if (activeDistrictName) {
      parts.push(`Land & Properties in ${activeDistrictName}`);
    } else {
      parts.push('Browse Land & Properties in Rwanda');
    }
    if (page > 1) parts.push(`— Page ${page}`);
    return `${parts.join(' ')} | GW LAND`;
  }, [featuredOnly, landUse, textQuery, activeDistrictName, page]);

  const dynamicDescription = useMemo(() => {
    const countText = total > 0 ? `${total} verified listings` : 'Browse prime Rwandan land';
    const filterDetails: string[] = [];
    if (activeDistrictName) filterDetails.push(`in ${activeDistrictName} district`);
    if (landUse) filterDetails.push(`${landUse} zoning`);
    if (textQuery.trim()) filterDetails.push(`matching "${textQuery.trim()}"`);
    if (featuredOnly) filterDetails.push('featured parcels');
    const filterString = filterDetails.length > 0 ? ` ${filterDetails.join(', ')}` : ' across Kigali and provinces';
    return `${countText}${filterString}. Compare pricing, plot size in sqm, National Land Authority UPI records, and connect directly with verified landowners on GW LAND.`;
  }, [total, activeDistrictName, landUse, textQuery, featuredOnly]);

  const dynamicKeywords = useMemo(() => {
    const kw = ['Rwanda real estate', 'land for sale Rwanda', 'buy property Kigali', 'plots for sale', 'GW LAND'];
    if (activeDistrictName) {
      kw.push(`${activeDistrictName} land`, `plots in ${activeDistrictName}`, `real estate ${activeDistrictName}`);
    }
    if (textQuery.trim()) kw.push(textQuery.trim());
    return kw;
  }, [activeDistrictName, textQuery]);

  const propertyItemList = useMemo(() => {
    return properties.map((p) => ({
      id: p.id,
      title: p.title,
      url: `/properties/${p.slug}`,
      image: p.imageUrl,
      price: p.price,
      location: p.location,
    }));
  }, [properties]);

  const filterFormProps: FilterFormProps = {
    textQuery,
    districtId,
    sectorId,
    landUse,
    priceIdx,
    sizeIdx,
    featuredOnly,
    districts: districtOptions,
    sectors,
    sectorsLoading,
    onTextQueryChange: setTextQuery,
    onDistrictChange: handleDistrictChange,
    onSectorChange: setSectorId,
    onLandUseChange: setLandUse,
    onPriceIdxChange: setPriceIdx,
    onSizeIdxChange: setSizeIdx,
    onFeaturedChange: setFeaturedOnly,
    onClearFilters: clearFilters,
  };

  return (
    <div className="min-h-screen bg-[#f7f9fb] dark:bg-slate-950 pb-16 overflow-x-clip transition-colors duration-300">
      <SEO
        title={dynamicTitle}
        description={dynamicDescription}
        keywords={dynamicKeywords}
        canonical="/properties"
        twitterData={{
          label1: 'Available Listings',
          data1: total > 0 ? `${total} properties` : 'Browse catalog',
          label2: 'Location Coverage',
          data2: activeDistrictName || 'All Rwanda Districts',
        }}
      />
      <BreadcrumbJsonLd
        items={[
          { label: 'Home', url: '/' },
          { label: 'Properties', url: '/properties' },
          ...(activeDistrictName ? [{ label: activeDistrictName, url: `/properties?district_id=${districtId}` }] : []),
        ]}
      />
      {properties.length > 0 && (
        <PropertyItemListJsonLd
          items={propertyItemList}
          name={activeDistrictName ? `Properties in ${activeDistrictName}` : 'Properties in Rwanda'}
        />
      )}

      <Container>
        <div className="pt-5 -mb-4">
          <BreadcrumbNav
            items={[
              { label: 'Home', href: '/' },
              {
                label: 'Properties',
                href: activeDistrictName || featuredOnly || landUse ? '/properties' : undefined,
                onClick: activeDistrictName || featuredOnly || landUse ? clearFilters : undefined,
              },
              ...(activeDistrictName
                ? [
                    {
                      label: activeDistrictName,
                      href: featuredOnly ? `/properties?district_id=${districtId}` : undefined,
                      onClick: featuredOnly ? () => setFeaturedOnly(false) : undefined,
                    },
                  ]
                : []),
              ...(landUse ? [{ label: `${landUse.charAt(0).toUpperCase() + landUse.slice(1)} Plots` }] : []),
              ...(featuredOnly ? [{ label: 'Featured Parcels' }] : []),
            ]}
          />
        </div>

        <section id="property-results" className="py-8 md:py-12">
          {/* Header & Controls Toolbar */}
          <div className="mb-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800">
            <div>
              <h1 className="text-2xl font-extrabold text-[#0a1f44] dark:text-white md:text-3xl tracking-tight">
                {t('properties.exploreTitle')}
              </h1>
              {loading ? (
                <Skeleton className="mt-1.5 h-4 w-40 rounded-md" />
              ) : (
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 flex items-center gap-2 flex-wrap tabular-nums">
                  <span>{t('properties.listingsFound', { count: total })}</span>
                  {displayProperties.length !== properties.length && (
                    <span className="text-xs font-semibold text-teal-700 dark:text-teal-300 bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-md border border-[#54B5BB]/30">
                      {displayProperties.length} matching category filter
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* Sort Selector + View Mode Switcher */}
            <div className="flex flex-wrap items-center gap-3 self-start lg:self-auto">
              <div className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs">
                <ArrowUpDown size={13} className="text-teal-600 dark:text-teal-400 shrink-0" />
                <select
                  aria-label="Sort listings"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="bg-transparent font-bold text-slate-700 dark:text-slate-200 focus:outline-none cursor-pointer"
                >
                  <option value="newest" className="bg-white dark:bg-slate-900">Sort: Featured &amp; Newest</option>
                  <option value="price_asc" className="bg-white dark:bg-slate-900">Price: Low to High</option>
                  <option value="price_desc" className="bg-white dark:bg-slate-900">Price: High to Low</option>
                  <option value="size_desc" className="bg-white dark:bg-slate-900">Size: Largest First</option>
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700/80 text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setViewMode('grid')}
                  className={`flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-slate-900 text-[#1B395F] dark:text-[#54B5BB] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <LayoutGrid size={14} />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('list')}
                  className={`flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-slate-900 text-[#1B395F] dark:text-[#54B5BB] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <List size={14} />
                  <span>List</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('split')}
                  className={`hidden md:flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'split'
                      ? 'bg-white dark:bg-slate-900 text-[#1B395F] dark:text-[#54B5BB] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Columns2 size={14} />
                  <span>Split Map</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('map')}
                  className={`flex items-center gap-1.5 py-1.5 px-2.5 rounded-lg transition-all cursor-pointer ${
                    viewMode === 'map'
                      ? 'bg-white dark:bg-slate-900 text-[#1B395F] dark:text-[#54B5BB] shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Map size={14} />
                  <span>Map</span>
                </button>
              </div>
            </div>
          </div>

          {/* Mobile Filter & Map Action Bar */}
          <div className="md:hidden mb-6 flex items-center justify-between gap-2 p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
            >
              <SlidersHorizontal size={14} className="text-[#54B5BB]" />
              <span>{t('properties.filters', 'Filter')}</span>
              {activeFiltersCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-md bg-[#54B5BB] text-white text-[10px] font-bold tabular-nums">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'map' ? 'grid' : 'map')}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl font-bold text-xs transition-colors cursor-pointer ${
                viewMode === 'map'
                  ? 'bg-[#0E2038] text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200'
              }`}
            >
              {viewMode === 'map' ? <LayoutGrid size={14} /> : <Map size={14} className="text-[#54B5BB]" />}
              <span>{viewMode === 'map' ? 'Cards View' : 'Map View'}</span>
            </button>

            {activeFiltersCount > 0 && (
              <button
                type="button"
                onClick={clearFilters}
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-red-500 text-xs font-semibold cursor-pointer"
                title={t('properties.reset', 'Reset filters')}
              >
                <RotateCcw size={14} />
              </button>
            )}
          </div>

          {/* Layout by View Mode */}
          {viewMode === 'split' ? (
            <div className="grid items-start gap-6 lg:gap-8 md:grid-cols-[240px_1fr] lg:grid-cols-[240px_1.1fr_1.3fr]">
              <aside className="hidden md:block md:sticky md:top-24">
                <FilterForm {...filterFormProps} />
              </aside>

              <div className="min-w-0">
                {loading ? (
                  <PropertyGridSkeleton count={4} layout="split" />
                ) : displayProperties.length ? (
                  <div className="space-y-4">
                    {displayProperties.map((property) => (
                      <div
                        key={property.id}
                        id={`property-card-${property.id}`}
                        className="min-w-0"
                        onMouseEnter={() => setHoveredPropertyId(property.id)}
                        onMouseLeave={() => setHoveredPropertyId(null)}
                      >
                        <PropertyCard
                          property={property}
                          highlight={textQuery}
                          isActive={property.id === activePropertyId || property.id === hoveredPropertyId}
                          onHover={setHoveredPropertyId}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-16 text-center">
                    <Search size={28} className="mx-auto text-[#3b82a5] dark:text-slate-600" />
                    <p className="mt-3 font-semibold text-[#0a1f44] dark:text-slate-200">No properties in this view</p>
                    <button type="button" onClick={handleResetCategories} className="mt-2 text-xs font-bold text-[#54B5BB] cursor-pointer">
                      Reset category filters
                    </button>
                  </div>
                )}
              </div>

              <div className="hidden lg:block sticky top-24 h-[calc(100vh-7rem)] min-h-[500px]">
                <PropertyMap
                  properties={properties}
                  selectedCategories={selectedCategories}
                  onToggleCategory={handleToggleCategory}
                  onResetCategories={handleResetCategories}
                  hoveredId={hoveredPropertyId}
                  activeId={activePropertyId}
                  onHover={setHoveredPropertyId}
                  onSelect={(id) => {
                    setActivePropertyId(id);
                    const el = document.getElementById(`property-card-${id}`);
                    if (el) {
                      const y = el.getBoundingClientRect().top + window.scrollY - 104;
                      window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
                    }
                  }}
                  showLegend
                  showGeolocation
                  height="100%"
                />
              </div>
            </div>
          ) : viewMode === 'map' ? (
            <div className="grid items-start gap-6 lg:gap-8 md:grid-cols-[260px_1fr] lg:grid-cols-[280px_1fr]">
              <aside className="hidden md:block md:sticky md:top-24">
                <FilterForm {...filterFormProps} />
              </aside>

              <div className="min-w-0 space-y-4">
                <div className="h-[520px] md:h-[620px] lg:h-[680px] w-full">
                  <PropertyMap
                    properties={properties}
                    selectedCategories={selectedCategories}
                    onToggleCategory={handleToggleCategory}
                    onResetCategories={handleResetCategories}
                    hoveredId={hoveredPropertyId}
                    activeId={activePropertyId}
                    onHover={setHoveredPropertyId}
                    onSelect={(id) => {
                      setActivePropertyId(id);
                      const strip = mapStripRef.current;
                      const el = document.getElementById(`map-card-${id}`);
                      if (strip && el) {
                        const stripRect = strip.getBoundingClientRect();
                        const elRect = el.getBoundingClientRect();
                        const targetLeft =
                          strip.scrollLeft +
                          (elRect.left - stripRect.left) -
                          (strip.clientWidth - el.clientWidth) / 2;
                        strip.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
                      }
                    }}
                    showLegend
                    showGeolocation
                    height="100%"
                  />
                </div>

                {loading ? (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Skeleton className="h-4 w-32 rounded-md" />
                      <Skeleton className="h-4 w-32 rounded-md" />
                    </div>
                    <PropertyGridSkeleton count={4} layout="horizontal" />
                  </div>
                ) : (
                  displayProperties.length > 0 && (
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <p className="text-xs font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                          Mapped Listings ({displayProperties.length})
                        </p>
                        <button
                          type="button"
                          onClick={() => setViewMode('grid')}
                          className="text-xs font-semibold text-[#54B5BB] hover:underline cursor-pointer"
                        >
                          Switch to Grid View →
                        </button>
                      </div>
                      <div ref={mapStripRef} className="flex gap-4 overflow-x-auto pb-3 custom-scrollbar snap-x">
                        {displayProperties.map((property) => (
                          <div
                            key={property.id}
                            id={`map-card-${property.id}`}
                            className="w-72 shrink-0 snap-start"
                            onMouseEnter={() => setHoveredPropertyId(property.id)}
                            onMouseLeave={() => setHoveredPropertyId(null)}
                          >
                            <PropertyCard
                              property={property}
                              highlight={textQuery}
                              size="sm"
                              isActive={property.id === activePropertyId || property.id === hoveredPropertyId}
                              onHover={setHoveredPropertyId}
                            />
                          </div>
                        ))}
                      </div>
                    </div>
                  )
                )}
              </div>
            </div>
          ) : (
            /* Default Grid View or List View */
            <div className="grid items-start gap-6 lg:gap-8 md:grid-cols-[260px_1fr] lg:grid-cols-[280px_1fr]">
              <aside className="hidden md:block md:sticky md:top-24">
                <FilterForm {...filterFormProps} />
              </aside>

              <div className="min-w-0">
                {loading ? (
                  <Skeleton className="mb-5 h-[62px] w-full rounded-2xl" animation="wave" />
                ) : (
                  properties.length > 0 && (
                    <div className="mb-5 p-3.5 rounded-2xl bg-gradient-to-r from-slate-100 to-teal-50/70 dark:from-slate-800 dark:to-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between gap-3 shadow-xs">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-xl bg-[#0E2038] text-teal-400">
                          <Map size={16} />
                        </div>
                        <div>
                          <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                            Interactive Rwanda Property Map
                          </p>
                          <p className="text-[11px] text-slate-500 dark:text-slate-400">
                            Inspect plot coordinates across Kigali &amp; all 30 Rwanda districts.
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setViewMode(window.innerWidth >= 1024 ? 'split' : 'map')}
                        className="shrink-0 py-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#1B395F] dark:text-[#54B5BB] text-xs font-bold hover:shadow-xs transition-shadow cursor-pointer"
                      >
                        Explore on Map
                      </button>
                    </div>
                  )
                )}

                {loading ? (
                  <PropertyGridSkeleton count={6} />
                ) : displayProperties.length ? (
                  <>
                    {viewMode === 'list' ? (
                      <div className="space-y-4">
                        {displayProperties.map((property) => (
                          <PropertyListRow
                            key={property.id}
                            property={property}
                            highlight={textQuery}
                            isActive={property.id === activePropertyId || property.id === hoveredPropertyId}
                            onHover={setHoveredPropertyId}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5">
                        {displayProperties.map((property) => (
                          <div
                            key={property.id}
                            id={`property-card-${property.id}`}
                            className="min-w-0"
                            onMouseEnter={() => setHoveredPropertyId(property.id)}
                            onMouseLeave={() => setHoveredPropertyId(null)}
                          >
                            <PropertyCard
                              property={property}
                              highlight={textQuery}
                              isActive={property.id === activePropertyId || property.id === hoveredPropertyId}
                              onHover={setHoveredPropertyId}
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {totalPages > 1 && (
                      <div className="mt-8 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          disabled={page <= 1}
                          onClick={() => {
                            setPage((p) => Math.max(1, p - 1));
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <span className="text-sm font-semibold text-slate-600 dark:text-slate-300 tabular-nums">
                          {t('properties.pageOf', { page, totalPages })}
                        </span>
                        <button
                          type="button"
                          disabled={page >= totalPages}
                          onClick={() => {
                            setPage((p) => Math.min(totalPages, p + 1));
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-20 text-center">
                    <Search size={30} className="mx-auto text-[#3b82a5] dark:text-slate-600" />
                    <p className="mt-4 font-semibold text-[#0a1f44] dark:text-slate-200">
                      {t('properties.noMatchFilters')}
                    </p>
                    <button
                      type="button"
                      onClick={clearFilters}
                      className="mt-3 text-sm font-bold text-brand-secondary cursor-pointer"
                    >
                      {t('properties.resetSearch')}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Mobile Left Sidebar Drawer */}
          <AnimatePresence>
            {mobileFiltersOpen && (
              <div className="fixed inset-0 z-[150] flex md:hidden">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => setMobileFiltersOpen(false)}
                  className="fixed inset-0 bg-black/60 backdrop-blur-xs"
                />
                <motion.div
                  initial={{ x: '-100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '-100%' }}
                  transition={{ type: 'spring', damping: 26, stiffness: 300 }}
                  className="relative z-10 w-[86vw] max-w-sm h-full bg-[#f7f9fb] dark:bg-slate-950 shadow-2xl overflow-y-auto p-4 flex flex-col"
                >
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-white">
                      <SlidersHorizontal size={18} className="text-[#54B5BB]" />
                      <span>{t('properties.filters', 'Filter Properties')}</span>
                      {activeFiltersCount > 0 && (
                        <span className="px-2 py-0.5 rounded-md bg-[#54B5BB] text-white text-xs tabular-nums">
                          {activeFiltersCount}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      <X size={18} />
                    </button>
                  </div>
                  <div className="flex-1">
                    <FilterForm {...filterFormProps} />
                  </div>
                  <div className="pt-4 border-t border-slate-200 dark:border-slate-800 mt-4">
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(false)}
                      className="w-full py-3 rounded-xl bg-brand-primary text-white font-bold text-sm shadow-md"
                    >
                      {t('properties.viewResults', { count: total, defaultValue: `View ${total} Properties` })}
                    </button>
                  </div>
                </motion.div>
              </div>
            )}
          </AnimatePresence>
        </section>

        <section className="pb-10 md:pb-14">
          <PropertiesNewsletter />
        </section>
      </Container>
    </div>
  );
};
