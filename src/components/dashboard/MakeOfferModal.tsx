import React, { useState } from 'react';
import { X, Send, ShieldCheck, CheckCircle2, AlertCircle, Sparkles, Building2, Calendar, FileText } from 'lucide-react';
import { submitOffer, FinancingType } from '@/api/offers';
import { useAuth } from '@/context/AuthContext';
import type { PropertyDetail } from '@/types/property';

interface MakeOfferModalProps {
  property: PropertyDetail;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const COMMON_CONTINGENCIES = [
  'Clean RLMA Cadastral Registry Search (No encumbrance / Nta Nzitizi)',
  'Physical boundary pegging verification with certified surveyor',
  'Spousal marital consent verification under Law N° 27/2021',
  'Vacant possession and access rights verified at closing',
];

const RWANDA_BANKS = [
  'Bank of Kigali (BK)',
  'Equity Bank Rwanda',
  'I&M Bank Rwanda',
  'BPR Bank Rwanda (Part of KCB Group)',
  'NCBA Bank Rwanda',
  'Development Bank of Rwanda (BRD)',
];

export const MakeOfferModal: React.FC<MakeOfferModalProps> = ({
  property,
  isOpen,
  onClose,
  onSuccess,
}) => {
  const { user } = useAuth();

  const listingPrice = Number(property.price || 0);
  const [offeredPriceRwf, setOfferedPriceRwf] = useState<string>(
    listingPrice > 0 ? String(Math.round(listingPrice * 0.95)) : '30000000'
  );
  const [downPaymentPct, setDownPaymentPct] = useState<number>(25);
  const [financingType, setFinancingType] = useState<FinancingType>('CASH');
  const [mortgageBank, setMortgageBank] = useState<string>(RWANDA_BANKS[0]);
  const [validityDays, setValidityDays] = useState<number>(7);
  const [selectedContingencies, setSelectedContingencies] = useState<string[]>(COMMON_CONTINGENCIES.slice(0, 3));
  const [buyerNotes, setBuyerNotes] = useState<string>('');

  // Guest details if not logged in
  const [guestName, setGuestName] = useState('');
  const [guestEmail, setGuestEmail] = useState('');
  const [guestPhone, setGuestPhone] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const numOffered = Number(offeredPriceRwf) || 0;
  const approxUsd = Math.round(numOffered / 1350);
  const downPaymentAmount = Math.round((numOffered * downPaymentPct) / 100);

  const toggleContingency = (text: string) => {
    setSelectedContingencies((prev) =>
      prev.includes(text) ? prev.filter((item) => item !== text) : [...prev, text]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (numOffered <= 0) {
      setError('Please specify a valid offer amount in RWF.');
      return;
    }
    if (!user && (!guestEmail || !guestName)) {
      setError('Please enter your full name and email address so the seller can respond to your offer.');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      await submitOffer({
        listing_id: property.id,
        offered_price_rwf: numOffered,
        down_payment_pct: downPaymentPct,
        financing_type: financingType,
        mortgage_bank: financingType === 'BANK_MORTGAGE' ? mortgageBank : undefined,
        validity_days: validityDays,
        contingency_clauses: selectedContingencies,
        buyer_notes: buyerNotes,
        guest_name: !user ? guestName : undefined,
        guest_email: !user ? guestEmail : undefined,
        guest_phone: !user ? guestPhone : undefined,
      });

      setIsSuccess(true);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      setError(err?.message || 'Failed to submit offer. Please check your details and try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-slate-950/70 backdrop-blur-md overflow-y-auto">
      <div className="relative bg-white dark:bg-[#0E1726] rounded-3xl border border-slate-200/90 dark:border-slate-800 shadow-2xl w-full max-w-2xl overflow-hidden my-auto max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/60 dark:bg-slate-900/40 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
              <ShieldCheck size={20} />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Formal Land Purchase Offer
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-md">
                {property.title} (UPI: {property.upi || 'RLMA Pending'})
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-700 dark:hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X size={16} />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto flex-1 custom-scrollbar">
          {isSuccess ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                <CheckCircle2 size={36} />
              </div>
              <div>
                <h4 className="text-lg font-black text-slate-900 dark:text-white">
                  Formal Offer Submitted Successfully!
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto mt-1 leading-relaxed">
                  Your structured acquisition offer of{' '}
                  <strong className="text-slate-900 dark:text-white">
                    RWF {numOffered.toLocaleString()} (~${approxUsd.toLocaleString()} USD)
                  </strong>{' '}
                  has been delivered to the parcel owner. This offer is legally valid for{' '}
                  <strong>{validityDays} days</strong> under Rwandan property transaction protocols.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/50 border border-slate-100 dark:border-slate-800 text-left text-xs space-y-2 max-w-md mx-auto">
                <div className="flex justify-between">
                  <span className="text-slate-400">Financing Structure:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">{financingType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Proposed Earnest Deposit:</span>
                  <span className="font-bold text-slate-700 dark:text-slate-200">
                    {downPaymentPct}% (RWF {downPaymentAmount.toLocaleString()})
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Cadastral UPI:</span>
                  <span className="font-mono font-bold text-slate-700 dark:text-slate-200">
                    {property.upi || 'RLMA Verified'}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-bold text-xs cursor-pointer shadow-md transition-all"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              {error && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2">
                  <AlertCircle size={15} className="shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {/* Listing Price Benchmark */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/40 border border-slate-200/80 dark:border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                    Seller's Listed Price
                  </span>
                  <span className="text-sm font-extrabold text-slate-700 dark:text-slate-300 tabular-nums">
                    {listingPrice > 0 ? `RWF ${listingPrice.toLocaleString()}` : 'Price on request'}
                  </span>
                </div>
                <span className="text-xs px-2.5 py-1 rounded-lg bg-teal-50 dark:bg-teal-950/40 text-teal-700 dark:text-teal-300 font-bold border border-teal-200 dark:border-teal-800">
                  Cadastral Negotiation
                </span>
              </div>

              {/* Offer Amount */}
              <div className="space-y-1.5">
                <label className="block text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider">
                  Your Offered Price (RWF) <span className="text-rose-500">*</span>
                </label>
                <div className="flex">
                  <span className="flex items-center px-3.5 border border-r-0 border-slate-300 dark:border-slate-700 rounded-l-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-600 dark:text-slate-300">
                    RWF
                  </span>
                  <input
                    type="number"
                    min="1"
                    required
                    value={offeredPriceRwf}
                    onChange={(e) => setOfferedPriceRwf(e.target.value)}
                    className="flex-1 px-3.5 py-2.5 border border-slate-300 dark:border-slate-700 rounded-r-xl bg-white dark:bg-slate-900 text-sm font-black text-slate-900 dark:text-white tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-500"
                    placeholder="e.g. 40,000,000"
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                  <span>≈ ${approxUsd.toLocaleString()} USD (1 USD ≈ 1,350 RWF)</span>
                  {listingPrice > 0 && numOffered > 0 && (
                    <span className="font-semibold text-teal-600 dark:text-teal-400">
                      {Math.round(((numOffered - listingPrice) / listingPrice) * 100)}% vs Asking Price
                    </span>
                  )}
                </div>
              </div>

              {/* Down Payment % & Financing Type */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Earnest Deposit / Down Payment
                  </label>
                  <select
                    value={downPaymentPct}
                    onChange={(e) => setDownPaymentPct(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value={10}>10% (RWF {Math.round(numOffered * 0.1).toLocaleString()})</option>
                    <option value={20}>20% (RWF {Math.round(numOffered * 0.2).toLocaleString()})</option>
                    <option value={30}>30% (Standard Notary Deposit)</option>
                    <option value={50}>50% (RWF {Math.round(numOffered * 0.5).toLocaleString()})</option>
                    <option value={100}>100% Full Payment at Closing</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                    Financing Method
                  </label>
                  <select
                    value={financingType}
                    onChange={(e) => setFinancingType(e.target.value as FinancingType)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="CASH">100% Cash / Wire Transfer</option>
                    <option value="BANK_MORTGAGE">Bank Mortgage (Rwanda Bank Pre-Approved)</option>
                    <option value="INSTALLMENT">Seller Installment Agreement (Milestone)</option>
                  </select>
                </div>
              </div>

              {/* Mortgage Bank if Bank Mortgage */}
              {financingType === 'BANK_MORTGAGE' && (
                <div className="space-y-1.5 p-3 rounded-xl bg-slate-50 dark:bg-slate-900/50 border border-slate-200/80 dark:border-slate-800">
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Building2 size={13} className="text-teal-600" />
                    Financing Partner Bank in Rwanda
                  </label>
                  <select
                    value={mortgageBank}
                    onChange={(e) => setMortgageBank(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-xs font-semibold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                  >
                    {RWANDA_BANKS.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {/* Offer Validity Duration */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <Calendar size={13} className="text-teal-600" />
                  Offer Irrevocable Validity Timeframe
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {[3, 7, 14, 30].map((days) => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setValidityDays(days)}
                      className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                        validityDays === days
                          ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {days} Days
                    </button>
                  ))}
                </div>
              </div>

              {/* Contingencies Checklist */}
              <div className="space-y-2">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <FileText size={13} className="text-teal-600" />
                  Cadastral Contingencies &amp; Legal Safeguards
                </label>
                <div className="space-y-2">
                  {COMMON_CONTINGENCIES.map((c) => {
                    const checked = selectedContingencies.includes(c);
                    return (
                      <label
                        key={c}
                        onClick={() => toggleContingency(c)}
                        className={`flex items-start gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                          checked
                            ? 'bg-teal-50/50 dark:bg-teal-950/30 border-teal-200 dark:border-teal-800 text-slate-900 dark:text-white'
                            : 'bg-white dark:bg-slate-900/30 border-slate-200 dark:border-slate-800 text-slate-500'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => {}}
                          className="mt-0.5 w-3.5 h-3.5 rounded text-teal-600 focus:ring-teal-500"
                        />
                        <span className="font-medium leading-relaxed">{c}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Guest Buyer Info if not logged in */}
              {!user && (
                <div className="p-3.5 rounded-2xl bg-amber-50/60 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900 space-y-3">
                  <span className="text-xs font-extrabold text-amber-900 dark:text-amber-200 block">
                    Your Contact Information (for Seller Response)
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      required
                      placeholder="Your Full Name"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      className="px-3 py-2 text-xs border border-amber-300 dark:border-amber-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                    <input
                      type="email"
                      required
                      placeholder="Email Address"
                      value={guestEmail}
                      onChange={(e) => setGuestEmail(e.target.value)}
                      className="px-3 py-2 text-xs border border-amber-300 dark:border-amber-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                    />
                  </div>
                  <input
                    type="tel"
                    placeholder="Phone / WhatsApp (+250 78...)"
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-amber-300 dark:border-amber-800 rounded-xl bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              )}

              {/* Buyer Notes */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300">
                  Stipulations / Note to Seller (Optional)
                </label>
                <textarea
                  rows={2}
                  value={buyerNotes}
                  onChange={(e) => setBuyerNotes(e.target.value)}
                  placeholder="e.g. Prepared to sign purchase agreement immediately upon notary schedule..."
                  className="w-full px-3 py-2 text-xs border border-slate-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              {/* Submit Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2.5 text-xs font-extrabold text-white bg-teal-600 hover:bg-teal-500 rounded-xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Send size={13} />
                  <span>{submitting ? 'Transmitting Offer…' : 'Transmit Formal Offer'}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default MakeOfferModal;
