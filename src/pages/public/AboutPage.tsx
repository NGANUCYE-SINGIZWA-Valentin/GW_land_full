import React from 'react';
import { SEO } from '@/components/seo/SEO';
import { BreadcrumbJsonLd } from '@/components/seo/JsonLd';
import { BreadcrumbNav } from '@/components/navigation/BreadcrumbNav';
import { Container } from '@/components/ui/Container';
import {
  ShieldCheck, Headset, MapPin,
  Target, Eye,
  Handshake, Award, Heart, Compass,
  CheckCircle2,
} from 'lucide-react';
import heroKigaliImg from '@/assets/images/hero_kigali_land_1796123951802.jpg';

const platformPillars = [
  { value: 'UPI', label: 'Parcel Identifier Checks', desc: 'Title & documentation clarity' },
  { value: '30', label: 'District Coverage', desc: 'Kigali & all 4 provinces' },
  { value: 'RWF / USD', label: 'Transparent Pricing', desc: 'Live multi-currency FX' },
];

const highlights = [
  {
    icon: ShieldCheck,
    title: 'Documented Verification',
    text: 'Every approved parcel highlights its verification tier, UPI details, and supporting cadastral status.',
  },
  {
    icon: Headset,
    title: 'Direct Owner & Agent Access',
    text: 'Communicate directly with verified landowners and brokers via in-app chat, site visits, or WhatsApp.',
  },
  {
    icon: MapPin,
    title: 'Interactive Rwanda Maps',
    text: 'Explore district and sector parcel locations visually with coordinate pins and zoning context.',
  },
  {
    icon: Handshake,
    title: 'Transparent Pricing',
    text: 'No hidden marketplace markups—view asking prices in RWF, USD, EUR, or GBP with live rates.',
  },
];

const coreValues = [
  {
    icon: Compass,
    title: 'Integrity',
    text: 'We operate with transparency, honest listing disclosures, and ethical standards in every interaction.',
  },
  {
    icon: Award,
    title: 'Clarity',
    text: 'We make Rwandan land tenure, zoning, and pricing straightforward for both local and diaspora buyers.',
  },
  {
    icon: Handshake,
    title: 'Trust',
    text: 'Building reliable workflows grounded in clear ownership records and accountable communication.',
  },
  {
    icon: Heart,
    title: 'Community',
    text: 'Supporting sustainable urban and rural development across neighborhoods throughout Rwanda.',
  },
];

const milestones = [
  {
    year: 'Foundation',
    title: 'GW LAND Established in Kigali',
    text: 'Initiated in Kigali to modernize how buyers, diaspora investors, and landowners discover and verify land.',
  },
  {
    year: 'Expansion',
    title: 'Nationwide District & Sector Indexing',
    text: 'Structured search across Kigali and all Rwandan provinces by district, sector, zoning, and parcel size.',
  },
  {
    year: 'Platform',
    title: 'Integrated Buyer & Seller Workspaces',
    text: 'Launched role-based portals featuring plot comparison, loan estimation, real-time messaging, and site visit scheduling.',
  },
];

export const AboutPage: React.FC = () => {
  return (
    <>
      <SEO pageKey="about" />
      <BreadcrumbJsonLd
        items={[
          { label: 'Home', url: '/' },
          { label: 'About Us', url: '/about' },
        ]}
      />

      {/* Full-bleed Hero */}
      <section className="relative w-full min-h-[300px] sm:min-h-[380px] flex items-center justify-center overflow-hidden bg-[#0B1526]">
        <img
          src={heroKigaliImg}
          alt="GW LAND Kigali Rwanda real estate landscape"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#070F1C]/80 via-[#0B1526]/70 to-[#070F1C]/90" />

        <div className="relative z-10 w-full max-w-[1440px] px-4 sm:px-6 md:px-8 lg:px-12 mx-auto text-center py-14 sm:py-20">
          <BreadcrumbNav
            variant="overlay"
            className="mb-4 justify-center"
            items={[
              { label: 'Home', href: '/' },
              { label: 'About Us' },
            ]}
          />
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold text-white tracking-tight leading-tight max-w-3xl mx-auto mb-3 antialiased">
            Transparent Land Discovery Across <span className="text-brand-secondary">Rwanda</span>
          </h1>
          <p className="text-sm sm:text-base text-slate-200 max-w-2xl mx-auto font-normal leading-relaxed antialiased">
            Connecting buyers, investors, and verified landowners through structured cadastral clarity, interactive maps, and direct communication.
          </p>
        </div>
      </section>

      <div className="w-full bg-brand-surface dark:bg-slate-950 pt-14 sm:pt-20 pb-28 sm:pb-36 space-y-16 sm:space-y-24 transition-colors duration-300">
        {/* Who We Are */}
        <Container>
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-brand-secondary">
                Who We Are
              </span>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight mt-2">
                Rwanda’s Digital <span className="text-brand-primary dark:text-brand-secondary">Land &amp; Property Marketplace</span>
              </h2>
            </div>

            <p className="text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
              GW LAND is a technology-driven real estate platform built to make land and property transactions clearer and more secure across Rwanda. By pairing structured listing documentation with interactive district maps and real-time buyer-seller messaging, we help property seekers make informed decisions.
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 pt-6 border-t border-slate-200/80 dark:border-slate-800">
              {platformPillars.map((item) => (
                <div
                  key={item.label}
                  className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 shadow-xs text-center"
                >
                  <p className="font-display text-xl sm:text-2xl font-extrabold text-brand-primary dark:text-brand-secondary">
                    {item.value}
                  </p>
                  <p className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white mt-1">{item.label}</p>
                  <p className="text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 mt-0.5">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </Container>

        {/* Mission & Vision */}
        <Container>
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-secondary">
              Purpose &amp; Vision
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              Driven by Transparency &amp; Precision
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 max-w-5xl mx-auto">
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-brand-primary/10 dark:bg-brand-secondary/15 flex items-center justify-center text-brand-primary dark:text-brand-secondary mb-5">
                <Target size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Our Mission</h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                To simplify land and property acquisition in Rwanda by providing verified listing tools, clear cadastral context, and direct communication between buyers and property owners.
              </p>
              <ul className="mt-5 space-y-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-brand-secondary shrink-0" />
                  <span>Structured Title &amp; UPI Verification Workflows</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-brand-secondary shrink-0" />
                  <span>Direct Buyer-to-Seller Messaging &amp; Visit Booking</span>
                </li>
              </ul>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-brand-primary/10 dark:bg-brand-secondary/15 flex items-center justify-center text-brand-primary dark:text-brand-secondary mb-5">
                <Eye size={24} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">Our Vision</h3>
              <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                To set the standard for trustworthy digital real estate infrastructure in East Africa, empowering informed land ownership and sustainable development.
              </p>
              <ul className="mt-5 space-y-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-brand-secondary shrink-0" />
                  <span>Interactive District &amp; Parcel Mapping</span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-brand-secondary shrink-0" />
                  <span>Tools for Plot Comparison &amp; Financing Clarity</span>
                </li>
              </ul>
            </div>
          </div>
        </Container>

        {/* Core Values */}
        <div className="w-full bg-slate-100/70 dark:bg-slate-900/40 py-14 border-y border-slate-200/60 dark:border-slate-800">
          <Container>
            <div className="text-center max-w-xl mx-auto mb-10">
              <span className="text-xs font-extrabold uppercase tracking-widest text-brand-secondary">
                Our Foundation
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
                The Values That Guide Us
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {coreValues.map((v) => (
                <div
                  key={v.title}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200/80 dark:border-slate-800 shadow-xs text-center"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-brand-primary/10 dark:bg-brand-secondary/15 text-brand-primary dark:text-brand-secondary mb-4">
                    <v.icon size={22} />
                  </div>
                  <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">{v.title}</h4>
                  <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{v.text}</p>
                </div>
              ))}
            </div>
          </Container>
        </div>

        {/* Why Choose GW LAND */}
        <Container>
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-secondary">
              Why Partner With Us
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              Why Choose GW LAND
            </h2>
            <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-2">
              Built on verification clarity, local expertise, and responsive buyer tools.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {highlights.map((h) => (
              <div
                key={h.title}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs flex flex-col items-start"
              >
                <div className="w-11 h-11 rounded-xl bg-brand-primary/10 dark:bg-brand-secondary/15 flex items-center justify-center text-brand-primary dark:text-brand-secondary mb-4">
                  <h.icon size={22} />
                </div>
                <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">{h.title}</h4>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{h.text}</p>
              </div>
            ))}
          </div>
        </Container>

        {/* Platform Evolution */}
        <Container>
          <div className="text-center max-w-xl mx-auto mb-10">
            <span className="text-xs font-extrabold uppercase tracking-widest text-brand-secondary">
              Our Journey
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-2">
              Building Rwanda’s Land Ecosystem
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {milestones.map((m, idx) => (
              <div
                key={m.year}
                className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-xs"
              >
                <span className="inline-block px-3 py-1 rounded-lg bg-brand-primary/10 dark:bg-brand-secondary/15 text-brand-primary dark:text-brand-secondary text-xs font-bold mb-3">
                  0{idx + 1} · {m.year}
                </span>
                <h4 className="text-base font-bold text-slate-900 dark:text-white mb-2">{m.title}</h4>
                <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{m.text}</p>
              </div>
            ))}
          </div>
        </Container>
      </div>
    </>
  );
};

export default AboutPage;
