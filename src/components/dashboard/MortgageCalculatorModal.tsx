import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Calculator, Info, AlertTriangle } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';

interface MortgageCalculatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialPriceRwf?: number;
}

export const MortgageCalculatorModal: React.FC<MortgageCalculatorModalProps> = ({
  isOpen,
  onClose,
  initialPriceRwf = 45000000,
}) => {
  const { currency, formatPrice, convertFromRwf, rateStatus, rateError } = useCurrency();
  const [propertyPriceInput, setPropertyPriceInput] = useState(String(initialPriceRwf || 45000000));
  const [downPaymentPercent, setDownPaymentPercent] = useState(20);
  const [interestRate, setInterestRate] = useState(16);
  const [loanTenureYears, setLoanTenureYears] = useState(15);

  useEffect(() => {
    if (isOpen && initialPriceRwf > 0) {
      setPropertyPriceInput(String(initialPriceRwf));
    }
  }, [isOpen, initialPriceRwf]);

  if (!isOpen) return null;

  const parsedPrice = Number(propertyPriceInput);
  const isValidPrice = !isNaN(parsedPrice) && parsedPrice > 0;
  const safePrice = isValidPrice ? parsedPrice : 0;
  const safeDownPct = Math.min(90, Math.max(0, Number(downPaymentPercent) || 0));
  const safeInterest = Math.min(40, Math.max(0, Number(interestRate) || 0));
  const safeYears = Math.min(30, Math.max(1, Math.round(Number(loanTenureYears) || 1)));

  const downPaymentRwf = (safePrice * safeDownPct) / 100;
  const loanPrincipal = Math.max(0, safePrice - downPaymentRwf);
  const monthlyInterestRate = safeInterest / 100 / 12;
  const totalPaymentsCount = safeYears * 12;

  const monthlyPaymentRwf =
    loanPrincipal <= 0
      ? 0
      : monthlyInterestRate > 0
      ? (loanPrincipal *
          (monthlyInterestRate * Math.pow(1 + monthlyInterestRate, totalPaymentsCount))) /
        (Math.pow(1 + monthlyInterestRate, totalPaymentsCount) - 1)
      : loanPrincipal / totalPaymentsCount;

  const totalRepaymentRwf = monthlyPaymentRwf * totalPaymentsCount;
  const totalInterestRwf = Math.max(0, totalRepaymentRwf - loanPrincipal);
  const monthlyUsdEquivalent = Math.round(convertFromRwf(monthlyPaymentRwf, 'USD'));

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-slate-900/60 backdrop-blur-md overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-labelledby="loan-estimator-title"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl w-full max-w-3xl overflow-hidden my-auto max-h-[90vh] flex flex-col"
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800/80 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-teal-500/10 text-teal-600 dark:text-teal-400 flex items-center justify-center font-bold">
                <Calculator size={20} />
              </div>
              <div>
                <h3 id="loan-estimator-title" className="text-lg font-extrabold text-slate-800 dark:text-white">
                  Loan &amp; Mortgage Estimator
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Estimate monthly payments, total interest, and total repayment in {currency}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close loan estimator"
              className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-400 hover:text-slate-600 dark:hover:text-white flex items-center justify-center transition-all cursor-pointer"
            >
              <X size={18} />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
            {/* Input Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Property Price */}
              <div className="space-y-1.5">
                <label
                  htmlFor="loan-price-input"
                  className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider block"
                >
                  Property Price (RWF)
                </label>
                <input
                  id="loan-price-input"
                  type="number"
                  min={0}
                  step={500000}
                  value={propertyPriceInput}
                  onChange={(e) => setPropertyPriceInput(e.target.value)}
                  className={`w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-800 border rounded-2xl text-sm font-bold text-slate-800 dark:text-white focus:outline-none focus:ring-2 tabular-nums ${
                    isValidPrice
                      ? 'border-slate-200 dark:border-slate-700 focus:ring-teal-500'
                      : 'border-rose-400 focus:ring-rose-500'
                  }`}
                />
                {!isValidPrice && (
                  <p className="text-[11px] font-semibold text-rose-600">
                    Enter a valid property price greater than 0 RWF.
                  </p>
                )}
              </div>

              {/* Down Payment % */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-300">
                  <label htmlFor="loan-down-pct" className="uppercase tracking-wider">
                    Down Payment ({safeDownPct}%)
                  </label>
                  <span className="text-teal-600 dark:text-teal-400 font-extrabold tabular-nums">
                    {formatPrice(Math.round(downPaymentRwf))}
                  </span>
                </div>
                <input
                  id="loan-down-pct"
                  type="range"
                  min={0}
                  max={80}
                  step={5}
                  value={safeDownPct}
                  onChange={(e) => setDownPaymentPercent(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>

              {/* Interest Rate */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-300">
                  <label htmlFor="loan-rate" className="uppercase tracking-wider">
                    Annual Interest Rate
                  </label>
                  <span className="text-teal-600 dark:text-teal-400 font-extrabold tabular-nums">
                    {safeInterest}% / year
                  </span>
                </div>
                <input
                  id="loan-rate"
                  type="range"
                  min={5}
                  max={28}
                  step={0.5}
                  value={safeInterest}
                  onChange={(e) => setInterestRate(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>

              {/* Loan Tenure */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-slate-700 dark:text-slate-300">
                  <label htmlFor="loan-years" className="uppercase tracking-wider">
                    Loan Duration ({safeYears} {safeYears === 1 ? 'Year' : 'Years'})
                  </label>
                  <span className="text-teal-600 dark:text-teal-400 font-extrabold tabular-nums">
                    {totalPaymentsCount} Months
                  </span>
                </div>
                <input
                  id="loan-years"
                  type="range"
                  min={1}
                  max={25}
                  step={1}
                  value={safeYears}
                  onChange={(e) => setLoanTenureYears(Number(e.target.value))}
                  className="w-full accent-teal-600 cursor-pointer"
                />
              </div>
            </div>

            {/* Results Display Hero */}
            <div className="p-6 rounded-3xl bg-gradient-to-br from-[#0B1526] via-[#1B395F] to-teal-700 text-white shadow-xl flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="space-y-1 text-center md:text-left">
                <span className="text-xs font-bold uppercase tracking-wider text-teal-200">
                  Estimated Monthly Payment
                </span>
                <div className="text-2xl sm:text-3xl font-black tracking-tight tabular-nums">
                  {isValidPrice ? formatPrice(Math.round(monthlyPaymentRwf)) : '—'}
                </div>
                {isValidPrice && currency === 'RWF' && (
                  <span className="text-xs text-teal-100/80 block tabular-nums">
                    Approx. ${monthlyUsdEquivalent.toLocaleString()} USD / month
                  </span>
                )}
              </div>

              <div className="px-5 py-3.5 rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 text-xs font-medium space-y-2 w-full md:w-auto min-w-[240px]">
                <div className="flex justify-between gap-4">
                  <span className="text-teal-100">Loan Principal:</span>
                  <span className="font-bold tabular-nums">
                    {isValidPrice ? formatPrice(Math.round(loanPrincipal)) : '—'}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span className="text-teal-100">Total Interest:</span>
                  <span className="font-bold tabular-nums">
                    {isValidPrice ? formatPrice(Math.round(totalInterestRwf)) : '—'}
                  </span>
                </div>
                <div className="pt-1.5 border-t border-white/15 flex justify-between gap-4">
                  <span className="text-white font-bold">Total Estimated Repayment:</span>
                  <span className="font-black tabular-nums">
                    {isValidPrice ? formatPrice(Math.round(totalRepaymentRwf)) : '—'}
                  </span>
                </div>
              </div>
            </div>

            {rateStatus !== 'live' && rateError && (
              <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-center gap-2">
                <AlertTriangle size={14} className="shrink-0" />
                <span>{rateError}</span>
              </div>
            )}

            {/* Required Illustrative Disclaimer */}
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-2.5">
              <Info size={15} className="text-teal-600 shrink-0 mt-0.5" />
              <p>
                <strong>Illustrative Estimate Only:</strong> Monthly repayments, total interest, and total
                repayment amounts shown above are indicative projections. Final loan terms, rates, and approval
                are subject to lender underwriting and bank verification.
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
