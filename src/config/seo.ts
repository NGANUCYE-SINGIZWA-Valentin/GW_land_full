/**
 * Configuration SEO centralisée pour toutes les pages publiques.
 * Chaque page exporte un objet avec title, description, et éventuellement
 * des propriétés Open Graph / Twitter Cards spécifiques.
 */

export interface SEOConfig {
  title: string;
  description: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogType?: string;
  twitterCard?: 'summary' | 'summary_large_image';
  canonical?: string;
}

const BASE_URL = 'https://gwland.rw';
const DEFAULT_OG_IMAGE = '/assets/images/gw-homes-og.png';

export const siteConfig = {
  name: 'GW LAND',
  fullName: 'GW LAND',
  tagline: 'Verified Land & Real Estate Marketplace in Rwanda',
  url: BASE_URL,
  defaultImage: DEFAULT_OG_IMAGE,
  twitterHandle: '@gwlandrw',
  address: 'Norrsken House, Kigali, Rwanda',
  phone: '+250 782 576 686',
  email: 'getwayconnection@gmail.com',
};

export const seo: Record<string, SEOConfig> = {
  home: {
    title: `GW LAND — Verified Rwanda Land & Property Marketplace`,
    description:
      'Discover verified land parcels, residential plots, and commercial properties across Kigali and Rwanda with cadastral UPI transparency on GW LAND.',
    ogTitle: `GW LAND — Verified Land & Real Estate in Rwanda`,
    ogDescription:
      'Explore verified land parcels, review ownership documentation, and connect directly with property owners across Rwanda on GW LAND.',
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    twitterCard: 'summary_large_image',
    canonical: BASE_URL,
  },
  properties: {
    title: `Browse Parcels & Properties — GW LAND`,
    description:
      'Browse verified land parcels and properties across Rwanda. Filter by district, sector, zoning, size, and price with interactive cadastral maps.',
    ogTitle: `Browse Parcels & Properties in Rwanda — GW LAND`,
    ogDescription:
      'Compare verified plots, cadastral zoning, and market prices across Kigali and all Rwandan provinces on GW LAND.',
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    twitterCard: 'summary_large_image',
    canonical: `${BASE_URL}/properties`,
  },
  propertyDetails: {
    title: `Property Details — GW LAND`,
    description: 'View detailed land parcel specifications, UPI verification, interactive map location, and seller contact information.',
    ogType: 'website',
    twitterCard: 'summary_large_image',
  },
  about: {
    title: `About Us — GW LAND`,
    description:
      'Learn about GW LAND, Rwanda’s technology-driven real estate and land marketplace built for transparency, verification, and direct buyer-seller connection.',
    ogTitle: `About GW LAND`,
    ogDescription:
      'Rwanda’s digital land and real estate platform connecting property seekers with verified landowners.',
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    twitterCard: 'summary_large_image',
    canonical: `${BASE_URL}/about`,
  },
  contact: {
    title: `Contact Us — GW LAND`,
    description:
      'Get in touch with GW LAND at Norrsken House Kigali. Our team helps with land verification questions, listings, and site visits.',
    ogTitle: `Contact GW LAND`,
    ogDescription:
      'Reach out to GW LAND for support with listings, site visits, or account assistance.',
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    twitterCard: 'summary_large_image',
    canonical: `${BASE_URL}/contact`,
  },
  privacy: {
    title: `Privacy Policy — GW LAND`,
    description:
      'Read the GW LAND privacy policy to understand how we collect, use, and protect your personal data.',
    ogType: 'website',
    twitterCard: 'summary',
    canonical: `${BASE_URL}/privacy-policy`,
  },
  terms: {
    title: `Terms & Conditions — GW LAND`,
    description:
      'Read the GW LAND terms and conditions governing the use of our real estate marketplace and services.',
    ogType: 'website',
    twitterCard: 'summary',
    canonical: `${BASE_URL}/terms-conditions`,
  },
  blog: {
    title: `Insights & Market Journal — GW LAND`,
    description:
      'Stay updated with Rwanda real estate insights, Kigali land zoning guides, UPI verification steps, and investment commentary from GW LAND.',
    ogTitle: `GW LAND Real Estate Journal`,
    ogDescription:
      'Rwanda land acquisition guides, zoning insights, and market commentary.',
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
    twitterCard: 'summary_large_image',
    canonical: `${BASE_URL}/blog`,
  },
};