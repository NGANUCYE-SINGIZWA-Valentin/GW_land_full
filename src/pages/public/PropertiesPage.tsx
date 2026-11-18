import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight, RotateCcw, Search, SlidersHorizontal, Star, X, LayoutGrid, Columns2, Map } from 'lucide-react';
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
import * as listingsApi from '@/api/listings';
import { adaptListingSummary } from '@/utils/listingAdapters';
import type { Property, PropertyCategory } from '@/types/property';

import { Highlight } from '@/components/ui/Highlight';
export { Highlight };

interface FilterFormProps {
  textQuery: string;
  districtId: number | null;
  priceIdx: number;
  sizeIdx: number;
  featuredOnly: boolean;
  districts: { id: number; name: string; province?: string }[];
  onTextQueryChange: (value: string) => void;
  onDistrictChange: (value: number | null) => void;
  onPriceIdxChange: (value: number) => void;
  onSizeIdxChange: (value: number) => void;
  onFeaturedChange: (value: boolean) => void;
  onClearFilters: () => void;
}

const FilterForm: React.FC<FilterFormProps> = ({
  textQuery, districtId, priceIdx, sizeIdx, featuredOnly, districts,
  onTextQueryChange, onDistrictChange, onPriceIdxChange, onSizeIdxChange, onFeaturedChange, onClearFilters,
}) => {
  const { t } = useTranslation();
  return (
  <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-[0_18px_45px_-28px_rgba(10,31,68,0.5)]">
    <div className="mb-5 flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-brand-secondary">{t('properties.refineSearch')}</p>
      </div>
      <SlidersHorizontal size={20} className="text-[#0a1f44] dark:text-slate-350" />
    </div>
    <div className="space-y-4">
      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
        {t('properties.keyword')}
        <input
          value={textQuery}
          onChange={(event) => onTextQueryChange(event.target.value)}
          placeholder={t('properties.keywordPlaceholder')}
          className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/10"
        />
      </label>
      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
        {t('properties.district')}
        <select
          value={districtId ?? ''}
          onChange={(event) => onDistrictChange(event.target.value ? Number(event.target.value) : null)}
          className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/10"
        >
          <option value="">{t('properties.allDistricts')}</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id} className="bg-white dark:bg-slate-900">{d.name}{d.province ? ` (${d.province})` : ''}</option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
        {t('properties.price')}
        <select
          value={priceIdx}
          onChange={(event) => onPriceIdxChange(Number(event.target.value))}
          className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/10"
        >
          {PRICE_RANGES.map((range, index) => (
            <option key={range.label} value={index} className="bg-white dark:bg-slate-900">{range.label}</option>
          ))}
        </select>
      </label>
      <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400">
        {t('properties.landSize')}
        <select
          value={sizeIdx}
          onChange={(event) => onSizeIdxChange(Number(event.target.value))}
          className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-3 text-sm text-slate-800 dark:text-slate-100 outline-none transition focus:border-brand-secondary focus:ring-4 focus:ring-brand-secondary/10"
        >
          {SIZE_RANGES.map((range, index) => (
            <option key={range.label} value={index} className="bg-white dark:bg-slate-900">{range.label}</option>
          ))}
        </select>
      </label>
      <label className="flex items-center gap-2.5 text-sm font-semibold text-slate-600 dark:text-slate-300 cursor-pointer">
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
      className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 py-3 text-sm font-bold text-slate-700 dark:text-slate-200 transition-all duration-200 hover:bg-brand-primary hover:text-white dark:hover:bg-brand-secondary dark:hover:text-slate-900 shadow-sm cursor-pointer"
    >
      <RotateCcw size={15} /> {t('properties.resetFilters')}
    </button>
  </div>
  );
};

export const PropertiesPage: React.FC = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const { districts } = useLocations();

  const [textQuery, setTextQuery] = useState(searchParams.get('q') ?? '');
  const [districtId, setDistrictId] = useState<number | null>(
    searchParams.get('district_id') ? Number(searchParams.get('district_id')) : null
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

  // Map view & interactive controls
  const [viewMode, setViewMode] = useState<'grid' | 'split' | 'map'>('grid');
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
    if (priceIdx > 0) count++;
    if (sizeIdx > 0) count++;
    if (featuredOnly) count++;
    return count;
  }, [textQuery, districtId, priceIdx, sizeIdx, featuredOnly]);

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
  }, [textQuery, districtId, priceIdx, sizeIdx, featuredOnly]);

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
  }, [page, textQuery, districtId, priceIdx, sizeIdx, featuredOnly]);

  useEffect(() => {
    const params: Record<string, string> = {};
    if (textQuery.trim()) params.q = textQuery.trim();
    if (districtId) params.district_id = String(districtId);
    if (featuredOnly) params.featured = 'true';
    setSearchParams(params, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [textQuery, districtId, featuredOnly]);

  const districtOptions = useMemo(() => districts.map((d) => ({ id: d.id, name: d.name, province: d.province })), [districts]);

  const clearFilters = () => {
    setTextQuery('');
    setDistrictId(null);
    setPriceIdx(0);
    setSizeIdx(0);
    setFeaturedOnly(false);
  };

  // Dynamic SEO metadata calculation based on active filters and results
  const activeDistrictName = districtId
    ? districtOptions.find((d) => d.id === districtId)?.name
    : null;

  const dynamicTitle = useMemo(() => {
    const parts: string[] = [];
    if (featuredOnly) parts.push('Featured');
    if (textQuery.trim()) {
      parts.push(`"${textQuery.trim()}"`);
    }
    if (activeDistrictName) {
      parts.push(`Properties in ${activeDistrictName}`);
    } else {
      parts.push('Browse Properties & Land in Rwanda');
    }
    if (page > 1) {
      parts.push(`— Page ${page}`);
    }
    return `${parts.join(' ')} | GW Homes`;
  }, [featuredOnly, textQuery, activeDistrictName, page]);

  const dynamicDescription = useMemo(() => {
    const countText = total > 0 ? `${total} verified listings` : 'Browse prime real estate';
    const filterDetails: string[] = [];
    if (activeDistrictName) filterDetails.push(`in ${activeDistrictName} district`);
    if (textQuery.trim()) filterDetails.push(`matching "${textQuery.trim()}"`);
    if (featuredOnly) filterDetails.push('with VIP featured placement');
    const filterString = filterDetails.length > 0 ? ` ${filterDetails.join(', ')}` : ' across Kigali and provinces';
    return `${countText}${filterString}. Compare pricing, size in sqm, National Land Authority UPI numbers, and contact verified Rwandan property owners directly on GW Homes.`;
  }, [total, activeDistrictName, textQuery, featuredOnly]);

  const dynamicKeywords = useMemo(() => {
    const kw = ['Rwanda real estate', 'land for sale Rwanda', 'buy property Kigali', 'plots for sale', 'GW Homes'];
    if (activeDistrictName) {
      kw.push(`${activeDistrictName} land`, `plots in ${activeDistrictName}`, `real estate ${activeDistrictName}`);
    }
    if (textQuery.trim()) {
      kw.push(textQuery.trim());
    }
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
      <BreadcrumbJsonLd items={[
        { label: 'Home', url: '/' },
        { label: 'Properties', url: '/properties' },
        ...(activeDistrictName ? [{ label: activeDistrictName, url: `/properties?district_id=${districtId}` }] : []),
      ]} />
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
                href: activeDistrictName || featuredOnly ? '/properties' : undefined,
                onClick: activeDistrictName || featuredOnly ? clearFilters : undefined,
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
              ...(featuredOnly ? [{ label: 'Featured Parcels' }] : []),
            ]}
          />
        </div>
        <section id="property-results" className="py-8 md:py-12">
          {/* Header & View Switcher */}
          <div className="mb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80 dark:border-slate-800">
            <div>
              <h2 className="text-2xl font-extrabold text-[#0a1f44] dark:text-white md:text-3xl tracking-tight">
                {t('properties.exploreTitle')}
              </h2>
              {loading ? (
                <Skeleton className="mt-1.5 h-4 w-40 rounded-md" />
              ) : (
                <p className="mt-1 text-sm text-slate-500 dark:text-slate-400 flex items-center gap-1.5 flex-wrap">
                  <span>{t('properties.listingsFound', { count: total })}</span>
                  {displayProperties.length !== properties.length && (
                    <span className="text-xs font-semibold text-[#54B5BB] bg-teal-50 dark:bg-teal-950/60 px-2 py-0.5 rounded-full border border-[#54B5BB]/30">
                      {displayProperties.length} active in selected categories
                    </span>
                  )}
                </p>
              )}
            </div>

            {/* View Mode Switcher */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-700/80 text-xs font-bold self-start sm:self-auto max-w-full">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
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
                onClick={() => setViewMode('split')}
                className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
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
                className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl transition-all cursor-pointer ${
                  viewMode === 'map'
                    ? 'bg-white dark:bg-slate-900 text-[#1B395F] dark:text-[#54B5BB] shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Map size={14} />
                <span>Full Map</span>
              </button>
            </div>
          </div>

          {/* Mobile Filter & Map Action Bar */}
          <div className="md:hidden mb-6 flex items-center justify-between gap-2 p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xs">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="flex-1 flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100 font-semibold text-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
            >
              <SlidersHorizontal size={14} className="text-[#54B5BB]" />
              <span>{t('properties.filters', 'Filter')}</span>
              {activeFiltersCount > 0 && (
                <span className="ml-1 px-1.5 py-0.5 rounded-full bg-[#54B5BB] text-white text-[10px] font-bold">
                  {activeFiltersCount}
                </span>
              )}
            </button>

            {/* Mobile View Toggle */}
            <button
              type="button"
              onClick={() => setViewMode(viewMode === 'map' ? 'grid' : 'map')}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3.5 rounded-xl font-bold text-xs transition-colors ${
                viewMode === 'map'
                  ? 'bg-gradient-to-r from-[#1B395F] to-[#54B5BB] text-white'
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
                className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:text-red-500 text-xs font-semibold"
                title={t('properties.reset', 'Reset filters')}
              >
                <RotateCcw size={14} />
              </button>
            )}
          </div>

          {/* 🖥️ Layout by View Mode */}
          {viewMode === 'split' ? (
            /* Split View: Filters + Scrollable Properties + Sticky Map */
            <div className="grid items-start gap-6 lg:gap-8 md:grid-cols-[240px_1fr] lg:grid-cols-[240px_1.1fr_1.3fr]">
              {/* Desktop Filter Sidebar */}
              <aside className="hidden md:block md:sticky md:top-24">
                <FilterForm
                  textQuery={textQuery}
                  districtId={districtId}
                  priceIdx={priceIdx}
                  sizeIdx={sizeIdx}
                  featuredOnly={featuredOnly}
                  districts={districtOptions}
                  onTextQueryChange={setTextQuery}
                  onDistrictChange={setDistrictId}
                  onPriceIdxChange={setPriceIdx}
                  onSizeIdxChange={setSizeIdx}
                  onFeaturedChange={setFeaturedOnly}
                  onClearFilters={clearFilters}
                />
              </aside>

              {/* Properties Cards List (flows naturally with page so there is no nested vertical scrollbar) */}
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
                  <div className="rounded-2xl border border-dashed border-slate-350 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-16 text-center">
                    <Search size={28} className="mx-auto text-[#3b82a5] dark:text-slate-600" />
                    <p className="mt-3 font-semibold text-[#0a1f44] dark:text-slate-200">No properties in this view</p>
                    <button type="button" onClick={handleResetCategories} className="mt-2 text-xs font-bold text-[#54B5BB] cursor-pointer">Reset category filters</button>
                  </div>
                )}
              </div>

              {/* Sticky Interactive Map */}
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
            /* Map View: Filters + Full-Width Interactive Map + Bottom Carousel */
            <div className="grid items-start gap-6 lg:gap-8 md:grid-cols-[260px_1fr] lg:grid-cols-[280px_1fr]">
              {/* Desktop Filter Sidebar */}
              <aside className="hidden md:block md:sticky md:top-24">
                <FilterForm
                  textQuery={textQuery}
                  districtId={districtId}
                  priceIdx={priceIdx}
                  sizeIdx={sizeIdx}
                  featuredOnly={featuredOnly}
                  districts={districtOptions}
                  onTextQueryChange={setTextQuery}
                  onDistrictChange={setDistrictId}
                  onPriceIdxChange={setPriceIdx}
                  onSizeIdxChange={setSizeIdx}
                  onFeaturedChange={setFeaturedOnly}
                  onClearFilters={clearFilters}
                />
              </aside>

              {/* Expansive Interactive Map with Bottom Cards Strip */}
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

                {/* Horizontal Quick Preview Strip of Mapped Properties */}
                {loading ? (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Skeleton className="h-4 w-32 rounded-md" />
                      <Skeleton className="h-4 w-32 rounded-md" />
                    </div>
                    <PropertyGridSkeleton count={4} layout="horizontal" />
                  </div>
                ) : displayProperties.length > 0 && (
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <p className="text-xs font-bold text-slate-600 dark:text-slate-300">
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
                )}
              </div>
            </div>
          ) : (
            /* Default Grid View: Filters + 3-Column Card Grid */
            <div className="grid items-start gap-6 lg:gap-8 md:grid-cols-[260px_1fr] lg:grid-cols-[280px_1fr]">
              {/* Desktop & Tablet Persistent Left Sidebar */}
              <aside className="hidden md:block md:sticky md:top-24">
                <FilterForm
                  textQuery={textQuery}
                  districtId={districtId}
                  priceIdx={priceIdx}
                  sizeIdx={sizeIdx}
                  featuredOnly={featuredOnly}
                  districts={districtOptions}
                  onTextQueryChange={setTextQuery}
                  onDistrictChange={setDistrictId}
                  onPriceIdxChange={setPriceIdx}
                  onSizeIdxChange={setSizeIdx}
                  onFeaturedChange={setFeaturedOnly}
                  onClearFilters={clearFilters}
                />
              </aside>

              {/* Main Properties Grid */}
              <div className="min-w-0">
                {/* Quick Map banner in Grid View */}
                {loading ? (
                  <Skeleton className="mb-5 h-[62px] w-full rounded-2xl" animation="wave" />
                ) : properties.length > 0 && (
                  <div className="mb-5 p-3.5 rounded-2xl bg-gradient-to-r from-blue-50 to-teal-50 dark:from-slate-800 dark:to-slate-800/80 border border-teal-100 dark:border-slate-700/60 flex items-center justify-between gap-3 shadow-xs">
                    <div className="flex items-center gap-2.5">
                      <div className="p-2 rounded-xl bg-gradient-to-br from-[#1B395F] to-[#54B5BB] text-white">
                        <Map size={16} />
                      </div>
                      <div>
                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                          Interactive Rwanda Property Map
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          Filter by Land, House, or Commercial and find parcels near your location.
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setViewMode('split')}
                      className="shrink-0 py-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[#1B395F] dark:text-[#54B5BB] text-xs font-bold hover:shadow-xs transition-shadow cursor-pointer"
                    >
                      Open Split Map
                    </button>
                  </div>
                )}

                {loading ? (
                  <PropertyGridSkeleton count={6} />
                ) : displayProperties.length ? (
                  <>
                    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-2 xl:grid-cols-3">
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
                    {totalPages > 1 && (
                      <div className="mt-8 flex items-center justify-center gap-3">
                        <button
                          type="button"
                          disabled={page <= 1}
                          onClick={() => {
                            setPage((p) => Math.max(1, p - 1));
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <span className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                          {t('properties.pageOf', { page, totalPages })}
                        </span>
                        <button
                          type="button"
                          disabled={page >= totalPages}
                          onClick={() => {
                            setPage((p) => Math.min(totalPages, p + 1));
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 disabled:opacity-30 cursor-pointer"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-350 dark:border-slate-800 bg-white dark:bg-slate-900 px-6 py-20 text-center">
                    <Search size={30} className="mx-auto text-[#3b82a5] dark:text-slate-600" />
                    <p className="mt-4 font-semibold text-[#0a1f44] dark:text-slate-200">{t('properties.noMatchFilters')}</p>
                    <button type="button" onClick={clearFilters} className="mt-3 text-sm font-bold text-brand-secondary cursor-pointer">{t('properties.resetSearch')}</button>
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
                        <span className="px-2 py-0.5 rounded-full bg-[#54B5BB] text-white text-xs">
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
                    <FilterForm
                      textQuery={textQuery}
                      districtId={districtId}
                      priceIdx={priceIdx}
                      sizeIdx={sizeIdx}
                      featuredOnly={featuredOnly}
                      districts={districtOptions}
                      onTextQueryChange={setTextQuery}
                      onDistrictChange={setDistrictId}
                      onPriceIdxChange={setPriceIdx}
                      onSizeIdxChange={setSizeIdx}
                      onFeaturedChange={setFeaturedOnly}
                      onClearFilters={clearFilters}
                    />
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
