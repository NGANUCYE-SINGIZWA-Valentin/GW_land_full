import React from 'react';
import { Container } from '@/components/ui/Container';
import { Search, ShieldCheck, Calendar, Handshake } from 'lucide-react';

const STEPS = [
  {
    num: '01',
    title: 'Search & Filter Parcels',
    desc: 'Filter land and properties by district, sector, zoning classification, size in sqm/ha, and price range.',
    icon: Search,
  },
  {
    num: '02',
    title: 'Review UPI & Documentation',
    desc: 'Inspect Unique Parcel Identifiers, tenure types, road access, utilities, and cadastral verification status.',
    icon: ShieldCheck,
  },
  {
    num: '03',
    title: 'Schedule a Site Visit',
    desc: 'Book a guided physical walk-through or compare shortlisted parcels side by side before making a commitment.',
    icon: Calendar,
  },
  {
    num: '04',
    title: 'Connect Directly & Close',
    desc: 'Message verified landowners in real time, submit price offers, and plan financing with our loan estimator.',
    icon: Handshake,
  },
];

export const HowItWorks: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="py-16 bg-white dark:bg-slate-950 transition-colors duration-300"
    >
      <Container>
        <div className="text-center max-w-2xl mx-auto mb-12">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-secondary mb-2">
            How GW LAND Works
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            A Clear Path from Discovery to Ownership
          </h2>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2">
            Structured around Rwandan land verification standards so buyers and sellers transact with clarity.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {STEPS.map((step) => (
            <div
              key={step.num}
              className="bg-slate-50/70 dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 hover:border-brand-secondary/50 transition-all duration-200 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="w-11 h-11 rounded-xl bg-brand-primary/10 dark:bg-brand-secondary/15 text-brand-primary dark:text-brand-secondary flex items-center justify-center">
                    <step.icon size={20} />
                  </div>
                  <span className="text-xs font-bold tracking-widest text-slate-400 dark:text-slate-500 tabular-nums">
                    STEP {step.num}
                  </span>
                </div>

                <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                  {step.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
};