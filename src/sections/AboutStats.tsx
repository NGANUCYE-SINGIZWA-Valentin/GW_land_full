import React from 'react';
import { Container } from '@/components/ui/Container';
import heroVillaImg from '@/assets/images/hero_modern_villa_1796123952083.jpg';

const PILLARS = [
  { value: '30', label: 'Districts Covered' },
  { value: 'UPI', label: 'Title Verification' },
  { value: '100%', label: 'Direct Inquiries' },
];

export const AboutStats: React.FC = () => {
  return (
    <section id="about-gw-land">
      <Container>
        <div className="relative rounded-3xl p-8 md:p-12 overflow-hidden bg-gradient-to-b from-white via-white/35 to-white/3 dark:from-[#111A29] dark:via-[#111A29]/90 dark:to-[#111A29] border border-slate-200/80 dark:border-slate-800 backdrop-blur-md shadow-[0_20px_50px_-12px_rgba(148,163,184,0.12)]">
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
            {/* Image */}
            <div className="rounded-3xl overflow-hidden h-64 sm:h-80 lg:h-full lg:min-h-[360px]">
              <img
                src={heroVillaImg}
                alt="Modern Rwandan residential property"
                loading="lazy"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Text + Pillars */}
            <div>
              <h2 className="text-2xl font-semibold text-brand-text dark:text-white mb-4">
                About <span className="text-brand-primary dark:text-teal-400">GW LAND</span>
              </h2>
              <p className="text-gray-500 dark:text-slate-400 text-sm leading-relaxed mb-8">
                GW LAND is Rwanda&apos;s land and real estate marketplace, connecting buyers, landowners, and
                investors with verified plots, residential estates, and commercial parcels across Kigali and all provinces.
              </p>

              <div className="grid grid-cols-3 gap-4">
                {PILLARS.map((s) => (
                  <div key={s.label} className="text-center sm:text-left">
                    <p className="text-2xl sm:text-3xl font-bold text-brand-primary dark:text-teal-400 tabular-nums">{s.value}</p>
                    <p className="text-xs sm:text-sm text-gray-500 dark:text-slate-400 mt-1">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};
