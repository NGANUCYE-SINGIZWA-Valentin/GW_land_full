import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Search,
  MessageSquareText,
  ArrowRightLeft,
  Calculator,
  Calendar,
  Heart,
  Compass,
  CheckCircle2,
  FileCheck2,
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
import * as messagesApi from '@/api/messages';
import * as listingsApi from '@/api/listings';
import { adaptListingSummary } from '@/utils/listingAdapters';
import type { Conversation } from '@/api/types';
import type { Property } from '@/types/property';
import { formatRelativeTime, initials } from '@/utils/format';

export const BuyerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [allListings, setAllListings] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);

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

  useEffect(() => {
    Promise.all([
      messagesApi.getInbox(),
      listingsApi.getPublicListings({ limit: 12 }),
    ])
      .then(([inboxRes, listingsRes]) => {
        setConversations(inboxRes?.conversations || []);
        setAllListings((listingsRes?.listings || []).map(adaptListingSummary));
      })
      .catch(() => {
        setConversations([]);
        setAllListings([]);
      })
      .finally(() => setLoading(false));
  }, []);

  const unread = (conversations || []).reduce(
    (sum, c) => sum + Number(c.unread_count || 0),
    0
  );
  const otherPartyName = (c: Conversation) =>
    (c.sender_id === user?.id ? c.receiver_name : c.sender_name) || 'Seller';

  const filteredProperties = useMemo(() => {
    let list = allListings;
    if (selectedDistrict !== 'all') {
      list = list.filter((p) =>
        (p.location || '').toLowerCase().includes(selectedDistrict.toLowerCase())
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          (p.location || '').toLowerCase().includes(q) ||
          (p.landUse || '').toLowerCase().includes(q)
      );
    }
    return list;
  }, [allListings, selectedDistrict, searchQuery]);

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

  const districts = [
    'all',
    'Gasabo',
    'Kicukiro',
    'Nyarugenge',
    'Bugesera',
    'Rubavu',
    'Musanze',
  ];

  return (
    <div className="w-full min-w-0 space-y-6">
      {/* 1. Architectural Hero Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0B1526] via-[#102038] to-[#0A121E] p-6 sm:p-8 text-white border border-slate-800/90 shadow-sm">
        {/* Subtle geometric cadastral grid accent */}
        <div
          className="absolute inset-0 opacity-[0.03] pointer-events-none"
          style={{
            backgroundImage: `radial-gradient(circle at 1px 1px, white 1px, transparent 0)`,
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            {/* Unboxed editorial kicker */}
            <div className="flex items-center gap-2 text-xs font-semibold text-teal-400">
              <span className="w-2 h-2 rounded-full bg-teal-400" />
              <span>Rwanda Land Cadastral Directory</span>
              <span className="text-slate-500">·</span>
              <span className="text-slate-400">Verified Titles</span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Welcome back, {user?.fullName?.split(' ')[0] || 'Buyer'}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-xl leading-relaxed">
              Explore officially surveyed plots with verified deeds across Rwanda, estimate
              financing in RWF/USD, schedule boundary inspections, and negotiate with verified owners.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <DashboardButton
              variant="outline"
              size="md"
              onClick={() => setIsVisitOpen(true)}
              icon={<Calendar size={14} />}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
            >
              Schedule Visit
            </DashboardButton>

            <DashboardButton
              variant="outline"
              size="md"
              onClick={() => setIsCompareOpen(true)}
              icon={<ArrowRightLeft size={14} />}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
            >
              Compare Plots
            </DashboardButton>

            <DashboardButton
              variant="outline"
              size="md"
              onClick={() => setIsMortgageOpen(true)}
              icon={<Calculator size={14} />}
              className="bg-white/10 text-white border-white/20 hover:bg-white/20 hover:text-white"
            >
              Loan Estimator
            </DashboardButton>

            <DashboardButton
              variant="teal"
              size="md"
              onClick={() => navigate('/properties')}
              icon={<Compass size={15} />}
            >
              Explore Map
            </DashboardButton>
          </div>
        </div>
      </div>

      {/* 2. Stat Cards with Tabular Numerals & Zero-Pill Design */}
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
            comparisonLabel="seller conversations"
          />
          <StatCard
            title="Unread Messages"
            value={String(unread)}
            changeType={unread > 0 ? 'positive' : 'neutral'}
            change={unread > 0 ? `${unread} new` : 'All read'}
            accentGradient="amber"
            icon={<MessageSquareText size={18} />}
            onClick={() => navigate('/messages')}
            comparisonLabel="communications"
          />
          <StatCard
            title="Saved Favorites"
            value="4"
            accentGradient="navy"
            icon={<Heart size={18} />}
            comparisonLabel="bookmarked parcels"
            onClick={() => navigate('/favorites')}
          />
        </div>
      )}

      {/* 3. Rwandan Land Catalog Section with Clean Segmented Control */}
      <div className="w-full bg-white dark:bg-[#111A29] rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] overflow-hidden">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800/80 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                Rwandan Land Catalog
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Newly approved plots with certified cadastral documentation
              </p>
            </div>
            <button
              onClick={() => navigate('/properties')}
              className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:text-teal-700 dark:hover:text-teal-300 hover:underline cursor-pointer self-start sm:self-auto transition-colors"
            >
              Browse Full Rwanda Map →
            </button>
          </div>

          {/* Segmented Control for Districts */}
          <div className="flex items-center gap-1.5 p-1 bg-slate-100 dark:bg-slate-800/60 rounded-xl overflow-x-auto custom-scrollbar">
            {districts.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => setSelectedDistrict(d)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap capitalize transition-all cursor-pointer ${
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
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by plot title, sector, or zoning (e.g. Nyarutarama, Gahanga, commercial)..."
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
        ) : (filteredProperties || []).length === 0 ? (
          <div className="p-12 text-center text-xs text-slate-400 font-medium">
            No parcels match your current filter. Try choosing a different district or search query.
          </div>
        ) : (
          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {(filteredProperties || []).slice(0, 6).map((property) => (
              <PropertyCard key={property.id} property={property} size="sm" />
            ))}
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

        {/* Buyer Land Concierge Panel */}
        <div className="bg-white dark:bg-[#111A29] p-5 sm:p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_3px_rgba(0,0,0,0.02)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm sm:text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                Buyer Concierge & Surveying
              </h2>
              <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400 flex items-center gap-1">
                <CheckCircle2 size={13} /> Official Cadastral Guarantee
              </span>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 leading-relaxed">
              Certified surveyors and legal advisors verify ownership deeds at the Rwanda Land Management
              and Use Authority (RLMUA) prior to closing.
            </p>

            <div className="space-y-2.5">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-teal-500/10 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0">
                    <FileCheck2 size={16} />
                  </div>
                  <div className="truncate">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                      Title Deed Due Diligence
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate">
                      Cadastral verification & boundary checks
                    </p>
                  </div>
                </div>
                <DashboardButton
                  variant="outline"
                  size="sm"
                  onClick={() => setIsVisitOpen(true)}
                >
                  Request Check
                </DashboardButton>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/60 dark:border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-700 dark:text-sky-300 flex items-center justify-center shrink-0">
                    <Calendar size={16} />
                  </div>
                  <div className="truncate">
                    <h4 className="text-xs font-bold text-slate-800 dark:text-slate-100 truncate">
                      Guided Plot Inspection
                    </h4>
                    <p className="text-[11px] text-slate-400 truncate">
                      Vehicle transport & licensed agent escort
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
            <span>Customer Support: Available 24/7</span>
            <button
              onClick={() => navigate('/messages')}
              className="font-bold text-teal-600 dark:text-teal-400 hover:underline"
            >
              Direct Agent Support →
            </button>
          </div>
        </div>
      </div>

      {/* Modals for Tools */}
      <SiteVisitModal
        isOpen={isVisitOpen}
        onClose={() => setIsVisitOpen(false)}
      />
      <PropertyCompareModal
        isOpen={isCompareOpen}
        onClose={() => setIsCompareOpen(false)}
      />
      <MortgageCalculatorModal
        isOpen={isMortgageOpen}
        onClose={() => setIsMortgageOpen(false)}
      />
    </div>
  );
};

export default BuyerDashboard;
