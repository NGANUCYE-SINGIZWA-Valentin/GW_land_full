import React, { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Maximize2,
  MapPin,
  Phone,
  MessageCircle,
  MessageSquare,
  Flag,
  Eye,
  X,
  Route,
  Droplet,
  Zap,
  ScrollText,
  Calendar,
  Calculator,
  ShieldCheck,
  ArrowRightLeft,
  Heart,
  Send,
} from 'lucide-react';
import { SEO } from '@/components/seo/SEO';
import { RealEstateListingJsonLd, BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { PropertyCard } from '@/components/ui/Card';
import { PropertyMap } from '@/components/public/PropertyMap';
import { MediaLightbox } from '@/components/ui/MediaLightBox';
import { BreadcrumbNav } from '@/components/navigation/BreadcrumbNav';
import { VirtualTour360Viewer } from '@/components/properties/VirtualTour360Viewer';
import { PropertyDetailsSkeleton } from '@/components/properties/PropertySkeletons';
import { SiteVisitModal } from '@/components/dashboard/SiteVisitModal';
import { MortgageCalculatorModal } from '@/components/dashboard/MortgageCalculatorModal';
import { CadastralDueDiligenceShield } from '@/components/properties/CadastralDueDiligenceShield';
import { MobileStickyTransactionBar } from '@/components/properties/MobileStickyTransactionBar';
import { useAuth } from '@/components/auth/AuthContext';
import { useFavorites } from '@/components/favorites/FavoritesContext';
import { useCompare } from '@/context/CompareContext';
import { useCurrency } from '@/context/CurrencyContext';
import * as listingsApi from '@/api/listings';
import * as messagesApi from '@/api/messages';
import * as miscApi from '@/api/misc';
import { ApiError } from '@/api/client';
import { adaptListingDetail, adaptListingSummary, formatSize, toSqm } from '@/utils/listingAdapters';
import type { Property, PropertyDetail } from '@/types/property';
import type { ReportReasonCategory } from '@/api/types';

const TENURE_LABEL: Record<string, string> = {
  freehold: 'Freehold Title',
  leasehold: 'Emphyteutic Lease (State Lease)',
  customary: 'Customary Tenure',
};

const LAND_USE_LABEL: Record<string, string> = {
  residential: 'R1/R2 Residential Zoning',
  commercial: 'C1/C2 Commercial Core',
  agricultural: 'A - Agricultural / Farming',
  mixed: 'Mixed-Use Commercial & Residential',
};

const REPORT_REASONS: { value: ReportReasonCategory; labelKey: string }[] = [
  { value: 'fraudulent', labelKey: 'propertyDetails.reasonFraudulent' },
  { value: 'incorrect_info', labelKey: 'propertyDetails.reasonIncorrectInfo' },
  { value: 'already_sold', labelKey: 'propertyDetails.reasonAlreadySold' },
  { value: 'inappropriate', labelKey: 'propertyDetails.reasonInappropriate' },
  { value: 'duplicate', labelKey: 'propertyDetails.reasonDuplicate' },
  { value: 'other', labelKey: 'propertyDetails.reasonOther' },
];

export const PropertyDetailsPage: React.FC = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { slug } = useParams<{ slug: string }>();
  const { isAuthenticated, user } = useAuth();
  const { isFavorited, toggleFavorite } = useFavorites();
  const { addToCompare, isInCompare, setIsCompareDrawerOpen } = useCompare();
  const { currency, formatPrice, convertFromRwf } = useCurrency();

  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [similarProperties, setSimilarProperties] = useState<Property[]>([]);
  const [notFound, setNotFound] = useState(false);
  const [loading, setLoading] = useState(true);

  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(0);

  const [siteVisitOpen, setSiteVisitOpen] = useState(false);
  const [mortgageOpen, setMortgageOpen] = useState(false);

  const [directMsgOpen, setDirectMsgOpen] = useState(false);
  const [directMsgBody, setDirectMsgBody] = useState('');
  const [directMsgStatus, setDirectMsgStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [directMsgError, setDirectMsgError] = useState('');

  const [inquiryForm, setInquiryForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [inquiryStatus, setInquiryStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [inquiryError, setInquiryError] = useState('');

  const [reportOpen, setReportOpen] = useState(false);
  const [reportCategory, setReportCategory] = useState<ReportReasonCategory | ''>('');
  const [reportReason, setReportReason] = useState('');
  const [reportStatus, setReportStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');

  useEffect(() => {
    if (!slug) {
      setProperty(null);
      setNotFound(true);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setProperty(null);
    setSimilarProperties([]);

    listingsApi
      .getListingBySlug(slug)
      .then(({ listing }) => {
        if (cancelled) return;
        const adapted = adaptListingDetail(listing);
        setProperty(adapted);
        setDirectMsgBody(`Muraho! I am interested in "${adapted.title}" in ${adapted.location}. Is this parcel available for verification and a site visit?`);

        // Load related approved listings in the same district
        listingsApi
          .getPublicListings({ district_id: listing.district_id, limit: 4 })
          .then((rel) => {
            if (cancelled) return;
            const filtered = (rel.listings || [])
              .filter((item) => item.id !== listing.id)
              .slice(0, 3)
              .map(adaptListingSummary);
            setSimilarProperties(filtered);
          })
          .catch(() => {});
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [slug]);

  const openLightbox = (index: number) => {
    setLightboxIndex(index);
    setLightboxOpen(true);
  };

  const handleToggleFavorite = () => {
    if (!property) return;
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    toggleFavorite(property.id);
  };

  const handleOpenDirectMessage = () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    setDirectMsgStatus('idle');
    setDirectMsgError('');
    setDirectMsgOpen(true);
  };

  const handleSendDirectMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property?.seller?.id || !directMsgBody.trim()) return;
    setDirectMsgStatus('sending');
    setDirectMsgError('');
    try {
      await messagesApi.sendMessage({
        receiver_id: property.seller.id,
        listing_id: property.id,
        body: directMsgBody.trim(),
      });
      setDirectMsgStatus('sent');
    } catch (err) {
      setDirectMsgStatus('error');
      setDirectMsgError(err instanceof ApiError ? err.message : 'Could not send message. Please try again.');
    }
  };

  const handleInquirySubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!property) return;
    setInquiryError('');
    if (!inquiryForm.name || !inquiryForm.email || !inquiryForm.message) {
      setInquiryError(t('propertyDetails.fillRequiredFields'));
      return;
    }
    setInquiryStatus('sending');
    try {
      await miscApi.sendContactForm({
        listing_id: property.id,
        sender_name: inquiryForm.name,
        sender_email: inquiryForm.email,
        sender_phone: inquiryForm.phone || undefined,
        message_body: inquiryForm.message,
      });
      setInquiryStatus('sent');
      setInquiryForm({ name: '', email: '', phone: '', message: '' });
    } catch (err) {
      setInquiryStatus('error');
      setInquiryError(err instanceof ApiError ? err.message : t('propertyDetails.sendError'));
    }
  };

  const handleReportSubmit = async () => {
    if (!property || !reportCategory) return;
    setReportStatus('sending');
    try {
      await miscApi.reportListing(property.id, reportCategory, reportReason.trim() || undefined);
      setReportStatus('sent');
    } catch {
      setReportStatus('error');
    }
  };

  if (loading) {
    return (
      <>
        <SEO
          title="Loading Property Details — GW LAND"
          description="Fetching verified property and land listing details in Rwanda."
          noIndex
        />
        <PropertyDetailsSkeleton />
      </>
    );
  }

  if (notFound || !property) {
    return (
      <>
        <SEO
          title="Property Not Found — GW LAND"
          description="The property listing you are looking for does not exist or has been removed from GW LAND."
          noIndex
        />
        <div className="px-6 lg:px-16 py-24 max-w-7xl mx-auto text-center">
          <h2 className="text-2xl font-semibold text-brand-text dark:text-white mb-4">
            {t('propertyDetails.notFound')}
          </h2>
          <Link to="/properties">
            <Button variant="primary">{t('propertyDetails.backToHome')}</Button>
          </Link>
        </div>
      </>
    );
  }

  const gallery = property.images.length > 0 ? property.images : [property.imageUrl];
  const extraPhotosCount = Math.max(gallery.length - 3, 0);
  const favorited = isAuthenticated && isFavorited(property.id);
  const isOwnListing = Boolean(user?.id && property.seller?.id && user.id === property.seller.id);

  const whatsappNumber = (property.seller?.whatsapp || property.seller?.phone || '+250788000000').replace(/[^0-9]/g, '');
  const whatsappMessage = encodeURIComponent(
    `Muraho! I am inquiring about "${property.title}" in ${property.location} (UPI: ${property.upi || 'N/A'}) listed on GW LAND. Is this parcel currently available for a site visit?`
  );

  const dynamicSeoTitle = `${property.title} in ${property.location} (${formatSize(property.sizeValue, property.sizeUnit)}) | GW LAND`;
  const dynamicSeoDescription = `Discover ${property.title} in ${property.location}, Rwanda. Size: ${formatSize(property.sizeValue, property.sizeUnit)}. Price: ${property.price ? 'RWF ' + property.price.toLocaleString() : 'Price on request'}${property.priceUsd ? ` (~$${property.priceUsd.toLocaleString()})` : ''}. ${property.upi ? `UPI: ${property.upi}. ` : ''}${property.description ? property.description.slice(0, 140) + '...' : 'Verified land title and zoning permits available on GW LAND.'}`;
  const dynamicKeywords = [
    property.title,
    property.location,
    `land in ${property.location}`,
    `property in ${property.location}`,
    property.upi ? `UPI ${property.upi}` : '',
    property.landUse ? `${property.landUse} land Rwanda` : 'Rwanda land',
    'GW LAND',
    'buy land Rwanda',
  ].filter(Boolean);

  return (
    <>
      <SEO
        title={dynamicSeoTitle}
        description={dynamicSeoDescription}
        keywords={dynamicKeywords}
        ogImage={gallery[0] || property.imageUrl}
        ogImageAlt={`${property.title} in ${property.location}`}
        ogType="article"
        canonical={`/properties/${property.slug}`}
        priceAmount={property.price || undefined}
        priceCurrency="RWF"
        location={property.location}
        twitterData={{
          label1: 'Price',
          data1: property.price ? `RWF ${property.price.toLocaleString()}` : 'Price on request',
          label2: 'Location & Size',
          data2: `${property.location} · ${formatSize(property.sizeValue, property.sizeUnit)}`,
        }}
      />
      <RealEstateListingJsonLd
        title={property.title}
        description={property.description || dynamicSeoDescription}
        url={`/properties/${property.slug}`}
        image={gallery}
        price={property.price}
        priceCurrency="RWF"
        priceUsd={property.priceUsd}
        location={property.location}
        district={property.location.split(',')[1]?.trim() || property.location}
        upi={property.upi}
        sizeValue={property.sizeValue}
        sizeUnit={property.sizeUnit}
        tenureType={property.tenureType ? TENURE_LABEL[property.tenureType] : undefined}
        landUse={property.landUse ? LAND_USE_LABEL[property.landUse] : undefined}
        latitude={property.lat}
        longitude={property.lng}
        seller={property.seller}
      />
      <BreadcrumbJsonLd
        items={(() => {
          const districtName = property.location.split(',')[1]?.trim();
          return [
            { label: 'Home', url: '/' },
            { label: 'Properties', url: '/properties' },
            ...(districtName
              ? [{ label: districtName, url: `/properties?q=${encodeURIComponent(districtName)}` }]
              : []),
            { label: property.title, url: `/properties/${property.slug}` },
          ];
        })()}
      />

      {/* Gallery & Breadcrumbs */}
      <div className="mx-auto w-full bg-brand-surface dark:bg-slate-950 pt-4 md:pt-6 space-y-4 transition-colors duration-300">
        <div className="px-6 lg:px-16 max-w-7xl mx-auto">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <BreadcrumbNav
              items={(() => {
                const districtName = property.location.split(',')[1]?.trim();
                return [
                  { label: 'Home', href: '/' },
                  { label: 'Properties', href: '/properties' },
                  ...(districtName
                    ? [{ label: districtName, href: `/properties?q=${encodeURIComponent(districtName)}` }]
                    : []),
                  { label: property.title },
                ];
              })()}
            />

            <button
              type="button"
              onClick={handleToggleFavorite}
              aria-pressed={favorited}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-bold transition-colors cursor-pointer ${
                favorited
                  ? 'border-rose-200 bg-rose-50 dark:bg-rose-950/60 dark:border-rose-900 text-rose-600'
                  : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:border-rose-300 hover:text-rose-600'
              }`}
            >
              <Heart size={14} className={favorited ? 'fill-rose-500 text-rose-500' : ''} />
              <span>{favorited ? 'Saved in Favorites' : 'Save Parcel'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-10">
            <div
              className="sm:col-span-2 h-72 sm:h-[420px] rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
              onClick={() => openLightbox(0)}
            >
              <img
                src={gallery[0]}
                alt={property.title}
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="grid grid-rows-2 gap-3 h-72 sm:h-[420px]">
              <div
                className="rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
                onClick={() => openLightbox(1)}
              >
                <img
                  src={gallery[1] ?? gallery[0]}
                  alt={`${property.title} 2`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div
                className="relative rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
                onClick={() => openLightbox(2)}
              >
                <img
                  src={gallery[2] ?? gallery[0]}
                  alt={`${property.title} 3`}
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                />
                {extraPhotosCount > 0 && (
                  <button className="absolute inset-0 bg-black/50 text-white text-sm font-semibold flex items-center justify-center hover:bg-black/60 transition-colors">
                    {t('propertyDetails.morePhotos', { count: extraPhotosCount })}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      <MediaLightbox
        isOpen={lightboxOpen}
        images={gallery}
        initialIndex={lightboxIndex}
        onClose={() => setLightboxOpen(false)}
      />

      <SiteVisitModal
        isOpen={siteVisitOpen}
        onClose={() => setSiteVisitOpen(false)}
        property={property}
      />
      <MortgageCalculatorModal
        isOpen={mortgageOpen}
        onClose={() => setMortgageOpen(false)}
        initialPriceRwf={property.price || 0}
      />

      <div className="w-full bg-brand-surface dark:bg-slate-950 py-8 md:py-10 space-y-10 transition-colors duration-300">
        <Container>
          <div className="w-full space-y-10">
            <div className="relative rounded-3xl p-6 sm:p-8 md:p-10 overflow-hidden bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-[0_20px_50px_-12px_rgba(148,163,184,0.12)]">
              <div className="relative z-10">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                  {/* Main content */}
                  <div className="lg:col-span-2">
                    <div className="flex flex-wrap justify-between items-start gap-4 mb-2">
                      <h1 className="text-2xl sm:text-3xl font-extrabold text-brand-text dark:text-white leading-tight">
                        {property.title}
                      </h1>
                      <div className="text-left sm:text-right">
                        <span className="text-2xl sm:text-3xl font-extrabold text-brand-primary dark:text-brand-secondary block tabular-nums">
                          {formatPrice(property.price, property.priceUsd)}
                        </span>
                        {property.price > 0 && currency === 'RWF' && property.priceUsd && (
                          <span className="text-xs font-semibold text-slate-500 tabular-nums">
                            ≈ ${Math.round(convertFromRwf(property.price, 'USD')).toLocaleString()} USD
                          </span>
                        )}
                        {property.price > 0 && currency !== 'RWF' && (
                          <span className="text-xs font-semibold text-slate-500 tabular-nums">
                            ≈ RWF {property.price.toLocaleString()}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-slate-500 dark:text-slate-400 text-sm mb-4">
                      <span className="flex items-center gap-1 font-medium text-slate-600 dark:text-slate-300">
                        <MapPin size={15} className="text-teal-600 dark:text-teal-400" /> {property.location}
                      </span>
                      <span className="flex items-center gap-1 tabular-nums">
                        <Eye size={14} /> {property.viewCount} {t('propertyDetails.views')}
                      </span>
                    </div>

                    <div className="mb-6">
                      <CadastralDueDiligenceShield property={property} />
                    </div>

                    {/* Action Bar (Site Visit + Loan Estimator + Compare + Save) */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                      <button
                        type="button"
                        onClick={() => setSiteVisitOpen(true)}
                        className="py-3 px-4 rounded-xl text-xs font-bold text-white shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-all bg-gradient-to-r from-[#0E2038] to-[#163860] hover:opacity-95"
                      >
                        <Calendar size={15} />
                        <span>Schedule Site Visit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setMortgageOpen(true)}
                        className="py-3 px-4 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-xs hover:bg-slate-100 dark:hover:bg-slate-700 flex items-center justify-center gap-2 cursor-pointer transition-all"
                      >
                        <Calculator size={15} className="text-teal-600 dark:text-teal-400" />
                        <span>Calculate Loan</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          if (isInCompare(property.id)) {
                            setIsCompareDrawerOpen(true);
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
                        }}
                        className={`py-3 px-4 rounded-xl text-xs font-bold border shadow-xs flex items-center justify-center gap-2 cursor-pointer transition-all ${
                          isInCompare(property.id)
                            ? 'bg-teal-50 dark:bg-teal-950/40 text-teal-800 dark:text-teal-300 border-teal-300 dark:border-teal-700'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                        }`}
                      >
                        <ArrowRightLeft size={15} className="text-teal-600 dark:text-teal-400" />
                        <span>{isInCompare(property.id) ? 'View in Compare' : 'Compare Plot'}</span>
                      </button>
                    </div>

                    <div className="mb-6 flex items-center justify-between">
                      <button
                        type="button"
                        onClick={() => setReportOpen(true)}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 dark:text-slate-500 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <Flag size={12} /> {t('propertyDetails.reportListing')}
                      </button>
                    </div>

                    {/* Virtual Tour & Aerial Media Preview */}
                    <div className="mb-8">
                      <VirtualTour360Viewer property={property} defaultOpen={true} />
                    </div>

                    <section className="mb-8">
                      <h3 className="text-lg font-semibold text-brand-text dark:text-white mb-3">
                        {t('propertyDetails.description')}
                      </h3>
                      <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                        {property.description}
                      </p>
                    </section>

                    <section className="mb-8">
                      <h3 className="text-lg font-semibold text-brand-text dark:text-white mb-4">
                        {t('propertyDetails.keyFeatures')}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-700 dark:text-slate-200 font-medium">
                        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center gap-3">
                          <Maximize2 size={18} className="text-brand-primary dark:text-brand-secondary flex-shrink-0" />
                          <div>
                            <span className="block text-[11px] text-slate-400 font-bold uppercase">Land Size</span>
                            <span className="tabular-nums">{formatSize(property.sizeValue, property.sizeUnit)}</span>
                          </div>
                        </div>

                        {property.price > 0 && toSqm(property.sizeValue, property.sizeUnit) > 0 && (
                          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center gap-3">
                            <span className="font-extrabold text-teal-600 dark:text-teal-400 text-xs">/m²</span>
                            <div>
                              <span className="block text-[11px] text-slate-400 font-bold uppercase">Unit Rate</span>
                              <span className="tabular-nums">
                                {formatPrice(Math.round(property.price / toSqm(property.sizeValue, property.sizeUnit)))}{' '}
                                / sqm
                              </span>
                            </div>
                          </div>
                        )}

                        {property.tenureType && (
                          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center gap-3">
                            <ScrollText size={18} className="text-brand-primary dark:text-brand-secondary flex-shrink-0" />
                            <div>
                              <span className="block text-[11px] text-slate-400 font-bold uppercase">Tenure Type</span>
                              <span>{TENURE_LABEL[property.tenureType] || property.tenureType}</span>
                            </div>
                          </div>
                        )}

                        {property.landUse && (
                          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center gap-3">
                            <ShieldCheck size={18} className="text-teal-600 dark:text-teal-400 flex-shrink-0" />
                            <div>
                              <span className="block text-[11px] text-slate-400 font-bold uppercase">
                                Zoning Classification
                              </span>
                              <span>{LAND_USE_LABEL[property.landUse] || property.landUse}</span>
                            </div>
                          </div>
                        )}

                        {property.hasRoadAccess && (
                          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center gap-3">
                            <Route size={18} className="text-brand-primary dark:text-brand-secondary flex-shrink-0" />
                            <span>Road Access Available</span>
                          </div>
                        )}

                        {property.hasWater && (
                          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center gap-3">
                            <Droplet size={18} className="text-brand-primary dark:text-brand-secondary flex-shrink-0" />
                            <span>WASAC Water Supply</span>
                          </div>
                        )}

                        {property.hasElectricity && (
                          <div className="p-3.5 bg-slate-50 dark:bg-slate-800/50 rounded-xl flex items-center gap-3">
                            <Zap size={18} className="text-brand-primary dark:text-brand-secondary flex-shrink-0" />
                            <span>REG Electricity Grid</span>
                          </div>
                        )}
                      </div>
                    </section>

                    {typeof property.lat === 'number' && typeof property.lng === 'number' && (
                      <section>
                        <h3 className="text-lg font-semibold text-brand-text dark:text-white mb-4">
                          {t('propertyDetails.location')}
                        </h3>
                        <div className="h-72 rounded-2xl overflow-hidden border border-slate-200/80 dark:border-slate-800">
                          <PropertyMap properties={[property]} scrollWheelZoom={false} />
                        </div>
                      </section>
                    )}
                  </div>

                  {/* Sidebar */}
                  <div className="lg:col-span-1 space-y-6">
                    {property.seller && (
                      <div className="bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6">
                        <h4 className="text-base font-semibold text-brand-text dark:text-white mb-4">
                          {t('propertyDetails.listingSeller')}
                        </h4>
                        <div className="flex items-center gap-3 mb-5">
                          <div className="w-12 h-12 rounded-xl bg-brand-primary/10 dark:bg-brand-secondary/10 flex items-center justify-center font-bold text-brand-primary dark:text-brand-secondary">
                            {property.seller.name?.charAt(0) || 'S'}
                          </div>
                          <div>
                            <span className="font-semibold text-brand-text dark:text-white block">
                              {property.seller.name}
                            </span>
                            {property.seller.verified && (
                              <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
                                ✓ {t('propertyDetails.verified')} Seller
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-2.5 mb-4">
                          {!isOwnListing && property.seller.id && (
                            <button
                              type="button"
                              onClick={handleOpenDirectMessage}
                              className="w-full py-3 px-4 rounded-xl bg-[#0E2038] hover:bg-[#163156] dark:bg-brand-secondary dark:hover:bg-brand-secondary-hover text-white dark:text-slate-950 font-extrabold text-xs shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                            >
                              <MessageSquare size={16} />
                              <span>Message Seller in Portal</span>
                            </button>
                          )}

                          <a
                            href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white font-extrabold text-xs shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
                          >
                            <MessageCircle size={16} />
                            <span>Chat on WhatsApp</span>
                          </a>
                        </div>

                        <ul className="space-y-3 text-sm text-slate-600 dark:text-slate-300">
                          {property.seller.phone && (
                            <li className="flex items-center gap-3">
                              <Phone size={15} className="text-brand-accent" />
                              <a href={`tel:${property.seller.phone}`} className="hover:text-brand-accent transition-colors tabular-nums">
                                {property.seller.phone}
                              </a>
                            </li>
                          )}
                        </ul>
                      </div>
                    )}

                    <div className="bg-slate-50/70 dark:bg-slate-800/40 border border-slate-200/80 dark:border-slate-800 rounded-2xl p-6">
                      <h4 className="text-base font-semibold text-brand-text dark:text-white mb-4">
                        {t('propertyDetails.enquireTitle')}
                      </h4>
                      {inquiryStatus === 'sent' ? (
                        <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                          {t('propertyDetails.messageSent')}
                        </p>
                      ) : (
                        <form className="space-y-3" onSubmit={handleInquirySubmit}>
                          {inquiryError && <p className="text-xs font-semibold text-red-500">{inquiryError}</p>}
                          <input
                            type="text"
                            placeholder={t('propertyDetails.fullName')}
                            value={inquiryForm.name}
                            onChange={(e) => setInquiryForm((f) => ({ ...f, name: e.target.value }))}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:border-brand-accent dark:focus:border-brand-secondary"
                          />
                          <input
                            type="email"
                            placeholder={t('propertyDetails.emailAddress')}
                            value={inquiryForm.email}
                            onChange={(e) => setInquiryForm((f) => ({ ...f, email: e.target.value }))}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:border-brand-accent dark:focus:border-brand-secondary"
                          />
                          <input
                            type="tel"
                            placeholder={t('propertyDetails.phoneNumber')}
                            value={inquiryForm.phone}
                            onChange={(e) => setInquiryForm((f) => ({ ...f, phone: e.target.value }))}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:border-brand-accent dark:focus:border-brand-secondary"
                          />
                          <textarea
                            placeholder={t('propertyDetails.messagePlaceholder')}
                            rows={3}
                            value={inquiryForm.message}
                            onChange={(e) => setInquiryForm((f) => ({ ...f, message: e.target.value }))}
                            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:border-brand-accent dark:focus:border-brand-secondary"
                          />
                          <Button
                            type="submit"
                            variant="primary"
                            disabled={inquiryStatus === 'sending'}
                            className="w-full dark:bg-brand-secondary dark:text-slate-950 dark:hover:bg-brand-secondary-hover"
                          >
                            {inquiryStatus === 'sending' ? t('propertyDetails.sending') : t('propertyDetails.send')}
                          </Button>
                        </form>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Similar Land & Parcels */}
            {similarProperties.length > 0 && (
              <section className="pt-4">
                <div className="flex items-center justify-between gap-4 mb-6">
                  <div>
                    <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-secondary">
                      Nearby Parcels
                    </p>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-brand-text dark:text-white mt-1">
                      Similar Opportunities in {property.district || 'This District'}
                    </h2>
                  </div>
                  <Link
                    to={property.districtId ? `/properties?district_id=${property.districtId}` : '/properties'}
                    className="text-xs font-bold text-teal-700 dark:text-teal-400 hover:underline shrink-0"
                  >
                    View all in {property.district || 'district'} →
                  </Link>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {similarProperties.map((item) => (
                    <PropertyCard key={item.id} property={item} />
                  ))}
                </div>
              </section>
            )}
          </div>
        </Container>
      </div>

      {/* Direct In-App Message Modal */}
      {directMsgOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-xs" onClick={() => setDirectMsgOpen(false)} />
          <div className="relative w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl p-6">
            <button
              type="button"
              onClick={() => setDirectMsgOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X size={16} />
            </button>

            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Message {property.seller?.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
              Regarding: {property.title} ({property.location})
            </p>

            {directMsgStatus === 'sent' ? (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-emerald-600 dark:text-emerald-400">
                  Your message has been delivered to {property.seller?.name}.
                </p>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDirectMsgOpen(false)}
                    className="flex-1"
                  >
                    Close
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => navigate('/messages')}
                    className="flex-1"
                  >
                    Open Messages
                  </Button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSendDirectMessage} className="space-y-3">
                <textarea
                  rows={4}
                  required
                  value={directMsgBody}
                  onChange={(e) => setDirectMsgBody(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 p-3 text-sm text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500/40"
                />
                {directMsgError && <p className="text-xs font-semibold text-rose-500">{directMsgError}</p>}
                <button
                  type="submit"
                  disabled={directMsgStatus === 'sending' || !directMsgBody.trim()}
                  className="w-full py-2.5 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-extrabold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Send size={14} />
                  {directMsgStatus === 'sending' ? 'Sending...' : 'Send Direct Message'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Report modal */}
      {reportOpen && (
        <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40" onClick={() => setReportOpen(false)} />
          <div className="relative w-full max-w-sm bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xl p-6">
            <button
              onClick={() => setReportOpen(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              <X size={16} />
            </button>
            <h3 className="text-base font-semibold text-slate-800 dark:text-white mb-1">
              {t('propertyDetails.reportModalTitle')}
            </h3>
            {reportStatus === 'sent' ? (
              <p className="mt-3 text-sm font-semibold text-emerald-600">{t('propertyDetails.reportThanks')}</p>
            ) : (
              <>
                <p className="text-xs text-slate-400 mb-4">{t('propertyDetails.reportSubtitle')}</p>
                <select
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value as ReportReasonCategory)}
                  className="w-full mb-3 px-3 py-2.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:border-red-400"
                >
                  <option value="" disabled>
                    {t('propertyDetails.selectReason')}
                  </option>
                  {REPORT_REASONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {t(r.labelKey)}
                    </option>
                  ))}
                </select>
                <textarea
                  rows={3}
                  value={reportReason}
                  onChange={(e) => setReportReason(e.target.value)}
                  placeholder={t('propertyDetails.additionalDetails')}
                  className="w-full px-3 py-2.5 rounded-lg border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 text-sm focus:outline-none focus:border-red-400"
                />
                {reportStatus === 'error' && (
                  <p className="mt-2 text-xs font-semibold text-red-500">{t('propertyDetails.reportError')}</p>
                )}
                <Button
                  type="button"
                  variant="primary"
                  disabled={!reportCategory || reportStatus === 'sending'}
                  onClick={handleReportSubmit}
                  className="w-full mt-4 bg-red-600 hover:bg-red-700"
                >
                  {reportStatus === 'sending' ? t('propertyDetails.submitting') : t('propertyDetails.submitReport')}
                </Button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Mobile Sticky Transaction Bar */}
      <MobileStickyTransactionBar property={property} onOpenSiteVisit={() => setSiteVisitOpen(true)} />
    </>
  );
};
