import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  MessageSquareText,
  ArrowRightLeft,
  Calculator,
  Calendar,
  Heart,
  Compass,
  ShieldCheck,
  FileCheck2,
  MapPin,
  AlertTriangle,
  RefreshCw,
} from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { MessagesList } from '@/components/dashboard/MessagesList';
import { PropertyCard } from '@/components/ui/Card';
import { PropertyGridSkeleton } from '@/components/properties/PropertySkeletons';
import { StatGridSkeleton, MessagesListSkeleton } from '@/components/dashboard/DashboardSkeletons';
import { PropertyCompareModal } from '@/components/dashboard/PropertyCompareModal';
import { MortgageCalculatorModal } from '@/components/dashboard/MortgageCalculatorModal';
import { SiteVisitModal } from '@/components/dashboard/SiteVisitModal';
import { DashboardButton } from '@/components/ui/DashboardButton';
import { useAuth } from '@/components/auth/AuthContext';
import { useFavorites } from '@/components/favorites/FavoritesContext';
import { useCurrency } from '@/context/CurrencyContext';
import { useCompare } from '@/context/CompareContext';
import { useRealtime } from '@/context/RealtimeContext';
import * as messagesApi from '@/api/messages';
import * as listingsApi from '@/api/listings';
import { adaptListingSummary } from '@/utils/listingAdapters';
import type { Conversation } from '@/api/types';
import type { Property } from '@/types/property';
import { formatRelativeTime, initials } from '@/utils/format';

const BASE_DISTRICTS = [
  'all',
  'Gasabo',
  'Kicukiro',
  'Nyarugenge',
  'Bugesera',
  'Rubavu',
  'Musanze',
];

export const BuyerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { favoriteIds, loadingFavorites } = useFavorites();
  const { currency, rateStatus, rateError, refreshRates } = useCurrency();
  const { comparedItems } = useCompare();
  const { onInboxUpdated, onNewMessageReceived } = useRealtime();

  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [allListings, setAllListings] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [catalogError, setCatalogError] = useState('');
  const [showAllCatalog, setShowAllCatalog] = useState(false);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDistrict, setSelectedDistrict] = useState<string>('all');

  const [searchParams, setSearchParams] = useSearchParams();

  // Modal states
  const [isCompareOpen, setIsCompareOpen] = useState(false);
  const [isMortgageOpen, setIsMortgageOpen] = useState(false);
  const [isVisitOpen, setIsVisitOpen] = useState(false);

  useEffect(() => {
    const tool = searchParams.get('tool');
    if (tool === 'visit') {
      setIsVisitOpen(true);
      setSearchParams({}, { replace: true });
    } else if (tool === 'mortgage') {
      setIsMortgageOpen(true);
      setSearchParams({}, { replace: true });
    } else if (tool === 'compare') {
      setIsCompareOpen(true);
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const fetchInbox = useCallback(async () => {
    try {
      const inboxRes = await messagesApi.getInbox();
      setConversations(inboxRes?.conversations || []);
    } catch {
      /* retain previous conversations on background failure */
    }
  }, []);

  const loadDashboardData = useCallback(async () => {
    setLoading(true);
    setCatalogError('');
    try {
      const [inboxRes, listingsRes] = await Promise.all([
        messagesApi.getInbox().catch(() => ({ conversations: [] as Conversation[] })),
        listingsApi.getPublicListings({ limit: 50 }),
      ]);
      setConversations(inboxRes?.conversations || []);
      setAllListings((listingsRes?.listings || []).map(adaptListingSummary));
    } catch {
      setCatalogError('Unable to load property catalog right now.');
      setAllListings([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  useEffect(() => {
    const handleInboxEvent = () => {
      fetchInbox();
    };
    window.addEventListener('gw:inbox-updated', handleInboxEvent);
    const unsubInbox = onInboxUpdated ? onInboxUpdated(handleInboxEvent) : undefined;
    const unsubMsg = onNewMessageReceived ? onNewMessageReceived(handleInboxEvent) : undefined;
    return () => {
      window.removeEventListener('gw:inbox-updated', handleInboxEvent);
      if (unsubInbox) unsubInbox();
      if (unsubMsg) unsubMsg();
    };
  }, [fetchInbox, onInboxUpdated, onNewMessageReceived]);

  const unread = useMemo(
    () => (conversations || []).reduce((sum, c) => sum + Number(c.unread_count || 0), 0),
    [conversations]
  );

  const otherPartyName = (c: Conversation) =>
    (c.sender_id === user?.id ? c.receiver_name : c.sender_name) || 'Seller';

  // Keep the 6 core districts first, then append any extra districts returned from the database
  const districts = useMemo(() => {
    const knownLower = new Set(BASE_DISTRICTS.map((d) => d.toLowerCase()));
    const extraDistricts: string[] = [];
    for (const p of allListings) {
      const raw = (p.district || '').trim();
      if (raw && !knownLower.has(raw.toLowerCase())) {
        knownLower.add(raw.toLowerCase());
        extraDistricts.push(raw);
      }
    }
    return [...BASE_DISTRICTS, ...extraDistricts.sort((a, b) => a.localeCompare(b))];
  }, [allListings]);

  const filteredProperties = useMemo(() => {
    let list = allListings;
    if (selectedDistrict !== 'all') {
      const target = selectedDistrict.toLowerCase();
      list = list.filter((p) => {
        const d = (p.district || '').toLowerCase();
        const loc = (p.location || '').toLowerCase();
        return d === target || loc.includes(target);
      });
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.location || '').toLowerCase().includes(q) ||
          (p.district || '').toLowerCase().includes(q) ||
          (p.sector || '').toLowerCase().includes(q) ||
          (p.landUse || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.upi || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [allListings, selectedDistrict, searchQuery]);

  const visibleProperties = showAllCatalog
    ? filteredProperties
    : filteredProperties.slice(0, 6);

  const messages = (conversations || []).slice(0, 5).map((c) => {
    const name = otherPartyName(c);
    return {
      name,
      message: c.body || '',
      time: formatRelativeTime(c.created_at),
      avatar: initials(name),
      unread: Number(c.unread_count || 0) > 0,
    };
  });

  const hasActiveFilter = selectedDistrict !== 'all' || searchQuery.trim().length > 0;

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* 1. Architectural Hero Welcome Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1526] via-[#102038] to-[#0A121E] p-6 sm:p-8 text-white border border-slate-800/90 shadow-sm">
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-teal-400">
              <MapPin size={13} className="text-teal-400 shrink-0" />
              <span>GW LAND · Buyer Hub</span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-300">Rwanda Land Marketplace</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Welcome back, {user?.fullName?.split(' ')[0] || 'Buyer'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Browse approved land parcels across Rwanda, compare plots side by side, estimate loan
              repayments, schedule site visits, and communicate directly with sellers.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap lg:grid lg:grid-cols-2 xl:flex xl:flex-nowrap items-center gap-2.5 shrink-0">
            <DashboardButton
              variant="outline"
              size="md"
              onClick={() => setIsVisitOpen(true)}
              icon={<Calendar size={14} />}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white justify-center"
            >
              Schedule Visit
            </DashboardButton>

            <DashboardButton
              variant="outline"
              size="md"
              onClick={() => setIsCompareOpen(true)}
              icon={<ArrowRightLeft size={14} />}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white justify-center"
            >
              Compare Plots{comparedItems.length > 0 ? ` (${comparedItems.length})` : ''}
            </DashboardButton>

            <DashboardButton
              variant="outline"
              size="md"
              onClick={() => setIsMortgageOpen(true)}
              icon={<Calculator size={14} />}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white justify-center"
            >
              Loan Estimator
            </DashboardButton>

            <DashboardButton
              variant="teal"
              size="md"
              onClick={() => navigate('/properties')}
              icon={<Compass size={15} />}
              className="justify-center"
            >
              Explore Map
            </DashboardButton>
          </div>
        </div>
      </div>

      {/* 2. Dynamic Statistics Cards */}
      {loading ? (
        <StatGridSkeleton count={3} cols="grid-cols-1 sm:grid-cols-3" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 w-full min-w-0">
          <StatCard
            title="Active Inquiries"
            value={String(conversations.length)}
            accentGradient="teal"
            icon={<MessageSquareText size={18} />}
            onClick={() => navigate('/messages')}
            comparisonLabel={conversations.length === 1 ? 'active seller thread' : 'seller conversations'}
          />
          <StatCard
            title="Unread Messages"
            value={String(unread)}
            changeType={unread > 0 ? 'positive' : 'neutral'}
            change={unread > 0 ? `${unread} unread` : 'All read'}
            accentGradient="amber"
            icon={<MessageSquareText size={18} />}
            onClick={() => navigate('/messages')}
            comparisonLabel="inbox status"
          />
          <StatCard
            title="Saved Favorites"
            value={loadingFavorites ? '—' : String(favoriteIds.size)}
            accentGradient="navy"
            icon={<Heart size={18} />}
            comparisonLabel="bookmarked parcels"
            onClick={() => navigate('/favorites')}
          />
        </div>
      )}

      {/* FX Notice Banner when non-RWF selected and live FX unavailable */}
      {currency !== 'RWF' && (rateStatus === 'error' || rateStatus === 'fallback') && (
        <div className="px-4 py-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/50 flex flex-wrap items-center justify-between gap-2 text-xs text-amber-800 dark:text-amber-300">
          <div className="flex items-center gap-2">
            <AlertTriangle size={14} className="shrink-0" />
            <span>
              {rateError || `Live FX feed unavailable; displaying benchmark ${currency} conversions.`}
            </span>
          </div>
          <button
            type="button"
            onClick={() => refreshRates()}
            className="inline-flex items-center gap-1 font-bold hover:underline cursor-pointer"
          >
            <RefreshCw size={12} /> Refresh rate
          </button>
        </div>
      )}

      {/* 3. Rwanda Land Catalog Section */}
      <div className="w-full bg-white dark:bg-[#111A29] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                Rwanda Land Catalog
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Approved land parcels with seller-submitted documentation and platform review
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/properties')}
              className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 hover:underline cursor-pointer self-start sm:self-auto transition-colors"
            >
              Browse Full Rwanda Map →
            </button>
          </div>

          {/* Segmented Control for Districts */}
          <div
            role="tablist"
            aria-label="Filter parcels by district"
            className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-xl overflow-x-auto custom-scrollbar"
          >
            {districts.map((d) => (
              <button
                key={d}
                type="button"
                role="tab"
                aria-selected={selectedDistrict === d}
                onClick={() => {
                  setSelectedDistrict(d);
                  setShowAllCatalog(false);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  selectedDistrict === d
                    ? 'bg-white dark:bg-[#0E2038] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {d === 'all' ? 'All Districts' : d}
              </button>
            ))}
          </div>

          {/* Search Bar */}
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
            />
            <input
              type="text"
              aria-label="Search land parcels"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowAllCatalog(false);
              }}
              placeholder="Search by plot title, sector, district, UPI, or zoning (e.g. Remera, Gahanga, commercial)..."
              className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-teal-500/40 focus:outline-none"
            />
          </div>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="p-5">
            <PropertyGridSkeleton
              count={6}
              size="sm"
              columnsClassName="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4"
            />
          </div>
        ) : catalogError ? (
          <div className="p-10 text-center space-y-3">
            <p className="text-xs font-semibold text-red-600 dark:text-red-400">{catalogError}</p>
            <DashboardButton variant="outline" size="sm" onClick={loadDashboardData}>
              Retry Loading
            </DashboardButton>
          </div>
        ) : filteredProperties.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
              No parcels match your current filter. Try choosing another district or clearing your search.
            </p>
            {hasActiveFilter && (
              <DashboardButton
                variant="outline"
                size="sm"
                onClick={() => {
                  setSelectedDistrict('all');
                  setSearchQuery('');
                }}
              >
                Reset Filters
              </DashboardButton>
            )}
          </div>
        ) : (
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
              {visibleProperties.map((property) => (
                <PropertyCard key={property.id} property={property} size="sm" />
              ))}
            </div>

            {filteredProperties.length > 6 && (
              <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800/80">
                <span className="text-xs text-slate-500 dark:text-slate-400">
                  Showing {visibleProperties.length} of {filteredProperties.length} matching parcels
                </span>
                <button
                  type="button"
                  onClick={() => setShowAllCatalog((v) => !v)}
                  className="text-xs font-bold text-[#1B395F] dark:text-[#54B5BB] hover:underline cursor-pointer"
                >
                  {showAllCatalog ? 'Show Fewer' : `Show All (${filteredProperties.length})`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 4. Lower Two-Column Section: Inquiries & Concierge Services */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        <div className="h-full">
          {loading ? (
            <MessagesListSkeleton count={4} />
          ) : (
            <MessagesList
              messages={messages}
              onViewAll={() => navigate('/messages')}
            />
          )}
        </div>

        {/* Buyer Due Diligence & Visit Coordination Panel */}
        <div className="bg-white dark:bg-[#111A29] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                Due Diligence &amp; Site Coordination
              </h2>
              <span className="text-xs font-semibold text-teal-700 dark:text-teal-300 flex items-center gap-1 shrink-0">
                <ShieldCheck size={13} /> Independent Verification Advised
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              Platform document checks review seller uploads, while official title ownership and
              encumbrances should always be confirmed directly with RLMUA / Irembo prior to closing.
            </p>

            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                    <FileCheck2 size={16} />
                  </div>
                  <div className="truncate">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                      Cadastral &amp; UPI Document Review
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate">
                      Request seller UPI &amp; boundary details before inspecting
                    </p>
                  </div>
                </div>
                <DashboardButton
                  variant="outline"
                  size="sm"
                  onClick={() => navigate('/messages')}
                >
                  Ask Seller
                </DashboardButton>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                    <Calendar size={16} />
                  </div>
                  <div className="truncate">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                      Schedule Guided Site Inspection
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate">
                      Pick a parcel and reserve your preferred date and time
                    </p>
                  </div>
                </div>
                <DashboardButton
                  variant="outline"
                  size="sm"
                  onClick={() => setIsVisitOpen(true)}
                >
                  Book Visit
                </DashboardButton>
              </div>
            </div>
          </div>

          <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Buyer Support Desk</span>
            <button
              type="button"
              onClick={() => navigate('/messages')}
              className="font-bold text-teal-600 dark:text-teal-400 hover:underline cursor-pointer"
            >
              Open Seller Inbox →
            </button>
          </div>
        </div>
      </div>

      {/* Modals for Tools */}
      <SiteVisitModal
        isOpen={isVisitOpen}
        onClose={() => setIsVisitOpen(false)}
        availableProperties={allListings}
      />
      <PropertyCompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
        availableProperties={allListings}
      />
      <MortgageCalculatorModal
        isOpen={isMortgageOpen}
        onClose={() => setIsMortgageOpen(false)}
      />
    </div>
  );
};

export default BuyerDashboard;
