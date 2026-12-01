import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Layers,
  CheckSquare,
  Eye,
  MessageSquareText,
  Plus,
  FileText,
  Download,
  MapPin,
  ExternalLink,
  Edit,
  Search,
  Calculator,
} from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { TopPerformingList } from '@/components/dashboard/TopPerformingList';
import { MessagesList } from '@/components/dashboard/MessagesList';
import { LeadKanban } from '@/components/dashboard/LeadKanban';
import { FeaturedPropertiesGrid } from '@/components/dashboard/FeaturedPropertiesGrid';
import { DocumentVaultModal } from '@/components/dashboard/DocumentVaultModal';
import { ChatModal } from '@/components/dashboard/ChatModal';
import { DashboardButton } from '@/components/ui/DashboardButton';
import {
  StatGridSkeleton,
  PropertyCompactListSkeleton,
  TopPerformingListSkeleton,
  MessagesListSkeleton,
} from '@/components/dashboard/DashboardSkeletons';
import { useAuth } from '@/components/auth/AuthContext';
import { useCurrency } from '@/context/CurrencyContext';
import * as listingsApi from '@/api/listings';
import * as messagesApi from '@/api/messages';
import type { MyListing, Conversation } from '@/api/types';
import { formatRelativeTime, initials } from '@/utils/format';
import { exportToCSV } from '@/utils/ExportUtility';
import surveyedParcelImg from '@/assets/images/rwandan_surveyed_parcel_1796123953685.jpg';

export const SellerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { formatCurrency } = useCurrency();
  const [listings, setListings] = useState<MyListing[]>([]);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [isVaultOpen, setIsVaultOpen] = useState(false);
  const [chatUser, setChatUser] = useState<string | null>(null);

  // Quick Calculator State
  const [calcDistrict, setCalcDistrict] = useState('Gasabo');
  const [calcSqm, setCalcSqm] = useState(500);

  // Filter state for seller properties
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending' | 'sold'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const loadData = () => {
    setLoading(true);
    Promise.all([
      listingsApi.getMyListings(),
      messagesApi.getInbox(),
    ])
      .then(([listingsRes, inboxRes]) => {
        setListings(listingsRes?.listings || []);
        setConversations(inboxRes?.conversations || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadData();
  }, []);

  const total = listings.length;
  const approved = listings.filter((l) => l.status === 'approved').length;
  const totalViews = listings.reduce((sum, l) => sum + (l.view_count || 0), 0);
  const unread = conversations.reduce((sum, c) => sum + Number(c.unread_count || 0), 0);

  const priceLabel = (l: MyListing) => {
    const rwf = l.price_rwf ?? 0;
    return formatCurrency(rwf);
  };

  // Rwandan Benchmark Price per SQM by district
  const DISTRICT_SQM_RATES: Record<string, number> = {
    Gasabo: 75000,
    Kicukiro: 65000,
    Nyarugenge: 80000,
    Bugesera: 25000,
    Rwamagana: 18000,
    Rubavu: 35000,
    Musanze: 30000,
    Huye: 20000,
    Muhanga: 22000,
  };

  const calcEstimatedPrice = calcSqm * (DISTRICT_SQM_RATES[calcDistrict] || 40000);

  const inquiryCountByListing = conversations.reduce<Record<string, number>>((acc, c) => {
    if (c.listing_id) {
      acc[c.listing_id] = (acc[c.listing_id] || 0) + 1;
    }
    return acc;
  }, {});

  const topListings = [...listings]
    .sort((a, b) => (b.view_count || 0) - (a.view_count || 0))
    .slice(0, 4)
    .map((l, index) => ({
      rank: index + 1,
      name: l.title,
      location: `${l.sector}, ${l.district}`,
      views: (l.view_count || 0).toLocaleString(),
      inquiries: inquiryCountByListing[l.id] || 0,
      image: l.cover_image || surveyedParcelImg,
      price: priceLabel(l),
    }));

  const otherPartyName = (c: Conversation) =>
    (c.sender_id === user?.id ? c.receiver_name : c.sender_name) || 'Buyer';

  const messages = conversations.slice(0, 5).map((c) => {
    const name = otherPartyName(c);
    return {
      name,
      message: c.body || '',
      time: formatRelativeTime(c.created_at),
      avatar: initials(name),
      unread: Number(c.unread_count || 0) > 0,
    };
  });

  const featured = listings
    .filter((l) => l.is_featured)
    .slice(0, 4)
    .map((l) => ({
      id: l.id,
      image: l.cover_image || surveyedParcelImg,
      title: l.title,
      location: `${l.sector}, ${l.district}`,
      price: priceLabel(l),
      views: l.view_count || 0,
      inquiries: inquiryCountByListing[l.id] || 0,
      tag: 'Featured',
    }));

  const filteredListings = listings.filter((l) => {
    const matchesStatus = statusFilter === 'all' || l.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      l.title.toLowerCase().includes(q) ||
      (l.district || '').toLowerCase().includes(q) ||
      (l.sector || '').toLowerCase().includes(q);
    return matchesStatus && matchesSearch;
  });

  const handleExportListings = () => {
    const exportData = listings.map((l) => ({
      Title: l.title,
      UPI: l.upi || 'N/A',
      District: l.district,
      Sector: l.sector,
      Size: l.size_value ? `${l.size_value} ${l.size_unit || 'sqm'}` : 'N/A',
      Price_RWF: l.price_rwf || 0,
      Status: l.status,
      Views: l.view_count || 0,
      Created_At: l.created_at,
    }));
    exportToCSV(exportData, 'My_Seller_Listings');
  };

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* 1. Architectural Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1526] via-[#102038] to-[#0A121E] p-6 sm:p-8 text-white border border-slate-800/90 shadow-sm">
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-400">
              <span className="w-2 h-2 rounded-full bg-teal-400" />
              <span>Verified Seller Hub</span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-400">Cadastral Registry Operations</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Welcome back, {user?.fullName?.split(' ')[0] || 'Partner'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Track parcel engagement, manage buyer negotiations, review land deed documents, and
              publish newly surveyed land listings.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <DashboardButton
              variant="outline"
              size="md"
              onClick={() => setIsVaultOpen(true)}
              icon={<FileText size={14} />}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
            >
              Document Vault
            </DashboardButton>

            <DashboardButton
              variant="outline"
              size="md"
              onClick={handleExportListings}
              icon={<Download size={14} />}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
            >
              Export CSV
            </DashboardButton>

            <DashboardButton
              variant="teal"
              size="md"
              onClick={() => navigate('/dashboard/properties/new')}
              icon={<Plus size={15} />}
            >
              + Add Property
            </DashboardButton>
          </div>
        </div>
      </div>

      {/* 2. Main KPI Stat Cards with Tabular Numerals */}
      {loading ? (
        <StatGridSkeleton count={4} cols="grid-cols-2 sm:grid-cols-4" />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 w-full min-w-0">
          <StatCard
            title="Total Properties"
            value={String(total)}
            icon={<Layers size={18} />}
            accentGradient="teal"
            comparisonLabel="portfolio count"
            onClick={() => {
              setStatusFilter('all');
              const el = document.getElementById('seller-listings-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <StatCard
            title="Live & Verified"
            value={String(approved)}
            icon={<CheckSquare size={18} />}
            accentGradient="emerald"
            comparisonLabel="active on site"
            onClick={() => {
              setStatusFilter('approved');
              const el = document.getElementById('seller-listings-section');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          />
          <StatCard
            title="Total Viewers"
            value={totalViews.toLocaleString()}
            icon={<Eye size={18} />}
            accentGradient="navy"
            comparisonLabel="parcel impressions"
          />
          <StatCard
            title="Active Leads"
            value={String(conversations.length)}
            icon={<MessageSquareText size={18} />}
            accentGradient="amber"
            badgeText={unread > 0 ? `${unread} unread` : undefined}
            comparisonLabel="buyer conversations"
            onClick={() => navigate('/messages')}
          />
        </div>
      )}

      {/* 3. Quick Land Valuation Estimator Tool */}
      <div className="p-5 rounded-2xl bg-white dark:bg-[#111A29] border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-2.5 mb-3.5">
          <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
            <Calculator size={16} />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              Instant Land Price Estimator (Rwandan Market Rates)
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Calculate recommended listing valuations based on district cadastral benchmarks
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1">
              Select District
            </label>
            <select
              value={calcDistrict}
              onChange={(e) => setCalcDistrict(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500/40 focus:outline-none"
            >
              {[
                'Gasabo',
                'Kicukiro',
                'Nyarugenge',
                'Bugesera',
                'Rwamagana',
                'Rubavu',
                'Musanze',
                'Huye',
                'Muhanga',
              ].map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block mb-1">
              Plot Size (m²)
            </label>
            <input
              type="number"
              value={calcSqm}
              onChange={(e) => setCalcSqm(Number(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200/90 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 text-xs font-semibold text-slate-900 dark:text-white focus:ring-2 focus:ring-teal-500/40 focus:outline-none tabular-nums"
              min={50}
              step={50}
            />
          </div>

          <div className="p-3 rounded-xl bg-teal-50/80 dark:bg-teal-950/30 border border-teal-200/70 dark:border-teal-800/40">
            <span className="text-[10px] font-bold uppercase tracking-wider text-teal-800 dark:text-teal-400 block mb-0.5">
              Estimated Market Value
            </span>
            <span className="text-base sm:text-lg font-black text-[#0E2038] dark:text-teal-300 tabular-nums">
              {calcEstimatedPrice ? formatCurrency(calcEstimatedPrice) : '—'}
            </span>
          </div>
        </div>
      </div>

      {/* 4. Direct Listing Access & Management Section */}
      <div
        id="seller-listings-section"
        className="p-5 rounded-2xl bg-white dark:bg-[#111A29] border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] space-y-4"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
              My Property Listings
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Manage, modify, and review verification states of your submitted land plots
            </p>
          </div>

          {/* Segmented Filter Control */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-xl overflow-x-auto custom-scrollbar">
            {(['all', 'approved', 'pending', 'sold'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white dark:bg-[#0E2038] text-slate-900 dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {st} ({listings.filter((l) => st === 'all' || l.status === st).length})
              </button>
            ))}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search
            size={14}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
          />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter listings by title, district, or sector..."
            className="w-full pl-9 pr-4 py-2 rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-slate-50 dark:bg-slate-900/60 text-slate-900 dark:text-white text-xs font-medium focus:ring-2 focus:ring-teal-500/40 focus:outline-none"
          />
        </div>

        {/* Listings List with Clean High-Density Rows */}
        {loading ? (
          <PropertyCompactListSkeleton count={4} variant="compact" />
        ) : (
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80 border border-slate-100 dark:border-slate-800/80 rounded-xl overflow-hidden">
          {filteredListings.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400 font-medium">
              No listings match your search criteria.
            </div>
          ) : (
            filteredListings.map((listing) => (
              <div
                key={listing.id}
                className="p-3.5 hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <img
                    src={listing.cover_image || surveyedParcelImg}
                    alt={listing.title}
                    className="w-12 h-12 rounded-xl object-cover border border-slate-200/80 dark:border-slate-700 shrink-0"
                    referrerPolicy="no-referrer"
                  />
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-xs text-slate-900 dark:text-white truncate">
                        {listing.title}
                      </span>
                      <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                        {listing.status === 'approved' && (
                          <span className="text-emerald-600 dark:text-emerald-400">● Live</span>
                        )}
                        {listing.status === 'pending' && (
                          <span className="text-amber-600 dark:text-amber-400">● Under Review</span>
                        )}
                        {listing.status === 'sold' && (
                          <span className="text-blue-600 dark:text-blue-400">● Sold</span>
                        )}
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                      <span className="flex items-center gap-1">
                        <MapPin size={11} className="text-teal-600 shrink-0" />
                        {listing.sector}, {listing.district}
                      </span>
                      <span>·</span>
                      <span className="tabular-nums">{listing.view_count || 0} views</span>
                      <span>·</span>
                      <span className="font-bold text-slate-900 dark:text-white tabular-nums">
                        {priceLabel(listing)}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
                  <button
                    type="button"
                    onClick={() => navigate(`/dashboard/properties/edit/${listing.id}`)}
                    className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Edit size={12} /> Edit
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate(`/properties/${listing.slug || listing.id}`)}
                    className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-white hover:border-teal-500 transition-colors cursor-pointer"
                    title="View live listing"
                  >
                    <ExternalLink size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
        )}
      </div>

      {/* 5. Top Performing & Messages Grid */}
      {loading ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 w-full min-w-0">
          <TopPerformingListSkeleton count={4} />
          <MessagesListSkeleton count={4} />
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 w-full min-w-0">
          <TopPerformingList
            items={topListings}
            onViewAll={() => navigate('/seller/properties')}
          />
          <MessagesList
            messages={messages}
            onViewAll={() => navigate('/seller/inquiries')}
            onReply={(name) => setChatUser(name)}
          />
        </div>
      )}

      {/* 6. Lead Pipeline Kanban */}
      <LeadKanban />

      {/* 7. Featured Properties */}
      {featured.length > 0 && (
        <FeaturedPropertiesGrid
          title="Your Featured Parcels"
          properties={featured}
          onViewAll={() => navigate('/seller/properties')}
          onCardClick={() => navigate('/seller/properties')}
        />
      )}

      {/* Vault Modal */}
      <DocumentVaultModal
        isOpen={isVaultOpen}
        onClose={() => setIsVaultOpen(false)}
        propertyTitle={listings[0]?.title || 'Land Portfolio'}
      />

      {/* Chat Modal */}
      {chatUser && (
        <ChatModal
          isOpen={Boolean(chatUser)}
          onClose={() => setChatUser(null)}
          title={`Conversation with ${chatUser}`}
          subtitle="Direct buyer inquiry"
          footer={
            <DashboardButton
              variant="teal"
              fullWidth
              onClick={() => {
                setChatUser(null);
                navigate('/seller/inquiries');
              }}
            >
              Open Inquiries Inbox
            </DashboardButton>
          }
        >
          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            Continue your real-time conversation with <span className="font-bold">{chatUser}</span> in the Seller Inquiries inbox.
          </p>
        </ChatModal>
      )}
    </div>
  );
};

export default SellerDashboard;
