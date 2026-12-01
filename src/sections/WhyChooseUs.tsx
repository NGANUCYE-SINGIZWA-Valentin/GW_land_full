import React from 'react';
import { Link } from 'react-router-dom';
import { Container } from '@/components/ui/Container';
import { Check, ArrowRight, ShieldCheck, FileCheck2, Compass, Globe } from 'lucide-react';
import surveyedParcelImg from '@/assets/images/rwandan_surveyed_parcel_1796123953685.jpg';

const TRUST_FEATURES = [
  'UPI & Cadastral Documentation Checks',
  'Direct Owner & Verified Broker Messaging',
  'Interactive Rwanda District & Sector Maps',
  'Transparent RWF, USD, EUR & GBP Pricing',
];

const VERIFICATION_PILLARS = [
  {
    icon: FileCheck2,
    title: 'Land Title Clarity',
    desc: 'Distinguishes verified land titles, approved plots, and supporting cadastral documents.',
  },
  {
    icon: Compass,
    title: 'Geo-Located Parcels',
    desc: 'Inspect parcel coordinates, road frontage, and proximity to utilities across districts.',
  },
  {
    icon: Globe,
    title: 'Diaspora & Local Ready',
    desc: 'Live exchange-rate conversions and remote site-visit scheduling built in.',
  },
];

export const WhyChooseUs: React.FC = () => {
  return (
    <section id="why-choose-us" className="py-16 bg-slate-50/70 dark:bg-slate-900/40 transition-colors duration-300">
      <Container>
        <div className="rounded-3xl p-6 sm:p-10 md:p-12 bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-sm">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center mb-10">
            {/* Editorial Parcel Photography */}
            <div className="rounded-2xl overflow-hidden h-[280px] sm:h-[380px] lg:h-[430px] shadow-md relative group bg-slate-100 dark:bg-slate-800">
              <img
                src={surveyedParcelImg}
                alt="Surveyed lakeside land parcel in Rwanda"
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-center gap-2 text-xs font-semibold text-white">
                <ShieldCheck size={16} className="text-brand-secondary shrink-0" />
                <span>Cadastral &amp; UPI verification workflow supported on approved listings</span>
              </div>
            </div>

            {/* Text & Trust Highlights */}
            <div className="flex flex-col justify-center">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-secondary mb-2">
                Trust &amp; Due Diligence
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-tight mb-4">
                Built for Transparent Land Transactions in Rwanda
              </h2>
              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed mb-6">
                GW LAND brings parcel specifications, ownership documentation checks, interactive mapping, and buyer-seller communication into a single structured workspace.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-8">
                {TRUST_FEATURES.map((feature) => (
                  <div key={feature} className="flex items-start gap-2.5">
                    <div className="flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 mt-0.5">
                      <Check size={12} strokeWidth={3} />
                    </div>
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      {feature}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap gap-3">
                <Link
                  to="/about"
                  className="inline-flex items-center justify-center gap-2 bg-brand-primary text-white font-bold text-sm px-6 py-3 rounded-xl hover:bg-brand-primary-hover transition-all duration-200 shadow-sm cursor-pointer"
                >
                  About GW LAND
                  <ArrowRight size={15} />
                </Link>
                <Link
                  to="/properties"
                  className="inline-flex items-center justify-center gap-2 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold text-sm px-6 py-3 rounded-xl hover:border-brand-secondary hover:text-brand-primary dark:hover:text-brand-secondary transition-all duration-200"
                >
                  Browse Parcels
                </Link>
              </div>
            </div>
          </div>

          {/* Honest Verification Pillars (no unverified vanity stats) */}
          <div className="pt-8 border-t border-slate-100 dark:border-slate-800 grid grid-cols-1 md:grid-cols-3 gap-5">
            {VERIFICATION_PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="p-5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-100 dark:border-slate-800 flex items-start gap-3.5"
              >
                <div className="w-10 h-10 rounded-xl bg-brand-primary/10 dark:bg-brand-secondary/15 text-brand-primary dark:text-brand-secondary flex items-center justify-center shrink-0">
                  <pillar.icon size={18} />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">{pillar.title}</h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {pillar.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
};
