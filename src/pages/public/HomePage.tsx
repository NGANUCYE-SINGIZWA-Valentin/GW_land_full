import React from 'react';
import { SEO } from '@/components/seo/SEO';
import { OrganizationJsonLd, WebSiteJsonLd } from '@/components/seo/JsonLd';
import { HeroSlider } from '@/sections/HeroSlider';
import { FeaturedListings } from '@/sections/FeaturedListings';
import { LandCategoriesSection } from '@/sections/LandCategoriesSection';
import { HowItWorks } from '@/sections/HowItWorks';
import { WhyChooseUs } from '@/sections/WhyChooseUs';
import { ExploreBanner } from '@/sections/ExploreBanner';
import { BlogSection } from '@/sections/BlogSection';

export const HomePage: React.FC = () => {
  return (
    <>
      <SEO pageKey="home" />
      <OrganizationJsonLd />
      <WebSiteJsonLd />

      <HeroSlider />
      <div className="w-full bg-white dark:bg-slate-950 transition-colors duration-300">
        <FeaturedListings />
        <LandCategoriesSection />
        <HowItWorks />
        <WhyChooseUs />
        <ExploreBanner />
        <BlogSection />
      </div>
    </>
  );
};
