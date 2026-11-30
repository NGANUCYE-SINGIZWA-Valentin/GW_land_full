import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calendar, MapPin, CheckCircle2, MessageCircle, Clock, AlertCircle } from 'lucide-react';
import type { Property, PropertyDetail } from '@/types/property';
import { useAuth } from '@/components/auth/AuthContext';
import * as listingsApi from '@/api/listings';
import * as toursApi from '@/api/tours';
import { ApiError } from '@/api/client';
import { adaptListingSummary } from '@/utils/listingAdapters';
import type { TourRequest } from '@/api/types';

interface SiteVisitModalProps {
  isOpen: boolean;
  onClose: () => void;
  property?: Property | PropertyDetail | null;
  availableProperties?: Property[];
}

export const SiteVisitModal: React.FC<SiteVisitModalProps> = ({
  isOpen,
  onClose,
  property = null,
  availableProperties = [],
}) => {
  const { user, isAuthenticated } = useAuth();
  const todayIso = new Date().toISOString().split('T')[0];

  const [listingsPool, setListingsPool] = useState<Property[]>(availableProperties);
  const [selectedPropertyId, setSelectedPropertyId] = useState<string>(property?.id || '');
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('09:00 AM');
  const [visitType, setVisitType] = useState<'In-Person' | 'Virtual Video Tour'>('In-Person');
  const [meetupPoint, setMeetupPoint] = useState('Directly at Land Parcel');
  const [buyerName, setBuyerName] = useState(user?.fullName || '');
  const [buyerEmail, setBuyerEmail] = useState(user?.email || '');
  const [buyerPhone, setBuyerPhone] = useState(user?.phone || '');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedTour, setSubmittedTour] = useState<TourRequest | null>(null);
  const [myTours, setMyTours] = useState<TourRequest[]>([]);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setSubmittedTour(null);
    if (user) {
      setBuyerName((prev) => prev || user.fullName || '');
      setBuyerEmail((prev) => prev || user.email || '');
      setBuyerPhone((prev) => prev || user.phone || user.whatsappNumber || '');
    }
    if (property?.id) {
      setSelectedPropertyId(property.id);
    } else if (availableProperties.length > 0) {
      setListingsPool(availableProperties);
      setSelectedPropertyId((prev) => prev || availableProperties[0].id);
    } else {
      listingsApi
        .getPublicListings({ limit: 30 })
        .then((res) => {
          const adapted = (res?.listings || []).map(adaptListingSummary);
          setListingsPool(adapted);
          if (adapted.length > 0) {
            setSelectedPropertyId((prev) => prev || adapted[0].id);
          }
        })
        .catch(() => {});
    }

    if (isAuthenticated) {
      toursApi
        .getMyTours()
        .then((res) => setMyTours(res?.tours || []))
        .catch(() => {});
    }
  }, [isOpen, property, availableProperties, user, isAuthenticated]);

  if (!isOpen) return null;

  const activeProperty =
    property || listingsPool.find((p) => p.id === selectedPropertyId) || null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const targetListingId = property?.id || selectedPropertyId;
    if (!targetListingId) {
      setError('Please select a land parcel to inspect.');
      return;
    }
    if (!selectedDate) {
      setError('Please select a preferred visit date.');
      return;
    }
    if (selectedDate < todayIso) {
      setError('Visit date cannot be in the past.');
      return;
    }
    if (!buyerName.trim() || !buyerPhone.trim()) {
      setError('Please enter your name and phone number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await toursApi.createTourRequest({
        listing_id: targetListingId,
        full_name: buyerName.trim(),
        email: buyerEmail.trim() || undefined,
        phone: buyerPhone.trim(),
        requested_date: selectedDate,
        requested_time: selectedTime,
        tour_mode: visitType,
        meetup_point: visitType === 'In-Person' ? meetupPoint : undefined,
        notes: notes.trim() || undefined,
      });
      setSubmittedTour(res.tour);
      setMyTours((prev) => [res.tour, ...prev]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : 'Unable to submit site visit request.');
    } finally {
      setSubmitting(false);
    }
  };

  const whatsappNumber = '250788000000';
  const whatsappMessage = encodeURIComponent(
    `Muraho! I submitted a ${visitType} request on GW LAND for "${activeProperty?.title || 'Land Parcel'}" on ${selectedDate} at ${selectedTime}. Contact: ${buyerName} (${buyerPhone}).`
  );

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-md overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="site-visit-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-lg overflow-hidden my-auto max-h-[92vh] flex flex-col"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50 shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
                <Calendar size={20} />
              </div>
              <div>
                <h3 id="site-visit-title" className="text-lg font-extrabold text-slate-800 dark:text-white">
                  Schedule Site Visit
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[260px]">
                  {activeProperty?.title || 'Choose a property to inspect'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close site visit modal"
              className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="overflow-y-auto flex-1 custom-scrollbar">
            {submittedTour ? (
              <div className="p-8 text-center space-y-4">
                <div className="w-14 h-14 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 size={32} />
                </div>
                <div>
                  <h4 className="text-lg font-extrabold text-slate-800 dark:text-white">
                    Site Visit Request Submitted
                  </h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto mt-1 leading-relaxed">
                    Your visit for{' '}
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      {activeProperty?.title || 'selected property'}
                    </span>{' '}
                    on <span className="font-bold">{submittedTour.requested_date}</span> at{' '}
                    <span className="font-bold">{submittedTour.requested_time}</span> is recorded with status:{' '}
                    <span className="uppercase font-extrabold text-amber-600">{submittedTour.tour_status}</span>.
                  </p>
                </div>

                <div className="pt-2 flex flex-col gap-2">
                  <a
                    href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full py-3 bg-[#25D366] hover:bg-[#20bd5a] text-white rounded-2xl text-xs font-extrabold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-all"
                  >
                    <MessageCircle size={16} />
                    <span>Message Coordinator on WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setSubmittedTour(null)}
                    className="w-full py-2.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 rounded-2xl text-xs font-bold hover:bg-slate-200 transition-all cursor-pointer"
                  >
                    Schedule Another Visit
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="w-full py-2 text-slate-500 dark:text-slate-400 text-xs font-semibold hover:text-slate-800 cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2">
                    <AlertCircle size={14} className="shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                {/* Property Selection (when not pre-bound) */}
                {property ? (
                  <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center gap-3">
                    <MapPin size={18} className="text-teal-500 flex-shrink-0" />
                    <div className="min-w-0">
                      <span className="block text-xs font-bold text-slate-800 dark:text-white truncate">
                        {property.title}
                      </span>
                      <span className="block text-[11px] text-slate-400 truncate">
                        {property.location || 'Rwanda'}
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-1">
                    <label
                      htmlFor="visit-property-select"
                      className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
                    >
                      Select Property <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="visit-property-select"
                      required
                      value={selectedPropertyId}
                      onChange={(e) => setSelectedPropertyId(e.target.value)}
                      className="w-full px-3 py-2.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-semibold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    >
                      <option value="">Choose a listed parcel...</option>
                      {listingsPool.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.title} — {item.location}
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                {/* Visit Mode */}
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block">
                    Visit Mode
                  </span>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setVisitType('In-Person')}
                      className={`py-2.5 px-3 rounded-2xl text-xs font-bold transition-all cursor-pointer border ${
                        visitType === 'In-Person'
                          ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      In-Person Visit
                    </button>
                    <button
                      type="button"
                      onClick={() => setVisitType('Virtual Video Tour')}
                      className={`py-2.5 px-3 rounded-2xl text-xs font-bold transition-all cursor-pointer border ${
                        visitType === 'Virtual Video Tour'
                          ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                          : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                      }`}
                    >
                      Virtual Video Tour
                    </button>
                  </div>
                </div>

                {/* Date & Time */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="visit-date"
                      className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
                    >
                      Preferred Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="visit-date"
                      type="date"
                      required
                      min={todayIso}
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="visit-time"
                      className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
                    >
                      Time Slot <span className="text-rose-500">*</span>
                    </label>
                    <select
                      id="visit-time"
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
                    >
                      <option value="09:00 AM">09:00 AM (Morning)</option>
                      <option value="11:00 AM">11:00 AM (Midday)</option>
                      <option value="02:30 PM">02:30 PM (Afternoon)</option>
                      <option value="04:30 PM">04:30 PM (Late Afternoon)</option>
                    </select>
                  </div>
                </div>

                {/* Meetup Point */}
                {visitType === 'In-Person' && (
                  <div className="space-y-1">
                    <label
                      htmlFor="visit-meetup"
                      className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
                    >
                      Meetup Location
                    </label>
                    <select
                      id="visit-meetup"
                      value={meetupPoint}
                      onChange={(e) => setMeetupPoint(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500 cursor-pointer"
                    >
                      <option value="Directly at Land Parcel">Directly at the Land Parcel</option>
                      <option value="Nearest Sector Office">Nearest Sector Administrative Office</option>
                      <option value="Kigali City Center">Kigali City Center / Agreed Meeting Point</option>
                    </select>
                  </div>
                )}

                {/* Contact Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label
                      htmlFor="visit-name"
                      className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
                    >
                      Your Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="visit-name"
                      type="text"
                      required
                      placeholder="Full name"
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label
                      htmlFor="visit-phone"
                      className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
                    >
                      Phone / WhatsApp <span className="text-rose-500">*</span>
                    </label>
                    <input
                      id="visit-phone"
                      type="tel"
                      required
                      placeholder="+250 788 000 000"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="visit-notes"
                    className="text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider"
                  >
                    Notes (Optional)
                  </label>
                  <textarea
                    id="visit-notes"
                    rows={2}
                    placeholder="e.g., Inspect road access, utilities, and boundary markers..."
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full px-3 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs font-medium text-slate-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white rounded-2xl text-xs font-extrabold shadow-lg shadow-teal-500/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  {submitting ? 'Submitting Request...' : 'Submit Site Visit Request'}
                </button>
              </form>
            )}

            {/* Recent Scheduled Requests */}
            {myTours.length > 0 && (
              <div className="px-6 pb-6 pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                <h4 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Clock size={12} /> Recent Visit Requests ({myTours.length})
                </h4>
                <div className="space-y-2 max-h-36 overflow-y-auto custom-scrollbar">
                  {myTours.slice(0, 4).map((t) => (
                    <div
                      key={t.id}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/70 dark:border-slate-800 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-bold text-slate-800 dark:text-slate-200 truncate">
                          {t.listing_title || 'Land Parcel'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {String(t.requested_date).slice(0, 10)} · {t.requested_time}
                        </p>
                      </div>
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200/80 dark:border-amber-800 shrink-0">
                        {t.tour_status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
