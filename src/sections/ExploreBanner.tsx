import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import heroVillaImg from '@/assets/images/hero_modern_villa_1796123952083.jpg';

export const ExploreBanner: React.FC = () => {
  return (
    <section
      id="explore"
      className="relative w-full overflow-hidden bg-white dark:bg-slate-950 border-y border-slate-200 dark:border-slate-800 transition-colors duration-300"
    >
      <div className="relative z-10 w-full max-w-7xl mx-auto flex flex-col lg:flex-row items-stretch">
        {/* Left Copy */}
        <div className="flex-1 px-6 sm:px-12 lg:px-16 py-12 md:py-16 flex flex-col justify-center">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-secondary mb-3">
            Buyer &amp; Investor Portal
          </p>
          <h2 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold leading-[1.15] mb-5 text-slate-900 dark:text-white tracking-tight">
            Ready to find your next parcel?{' '}
            <span className="text-brand-primary dark:text-brand-secondary">
              Start with verified records.
            </span>
          </h2>

          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 mb-8 max-w-xl leading-relaxed">
            Compare hillside plots, residential developments, and commercial parcels across Rwanda, estimate mortgage payments, and schedule physical inspections directly from your Buyer Hub.
          </p>

          <div className="flex flex-wrap gap-3.5">
            <Link
              to="/properties"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl bg-brand-primary hover:bg-brand-primary-hover text-white font-bold text-sm shadow-md transition-all duration-200"
            >
              Explore Properties
              <ArrowRight size={16} />
            </Link>
            <Link
              to="/register"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:border-brand-secondary font-bold text-sm transition-all duration-200"
            >
              Create Account
            </Link>
          </div>
        </div>

        {/* Right Photography */}
        <div className="w-full lg:w-[46%] min-h-[260px] sm:min-h-[340px] p-6 lg:p-10 flex items-center justify-center">
          <div className="w-full h-full rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 shadow-md">
            <img
              src={heroVillaImg}
              alt="Contemporary hillside property in Kigali, Rwanda"
              loading="lazy"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
            />
          </div>
        </div>
      </div>
    </section>
  );
};