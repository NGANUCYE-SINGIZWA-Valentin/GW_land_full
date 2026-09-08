import React from 'react';
import { Helmet } from 'react-helmet-async';
import { SEOConfig, siteConfig, seo as seoConfig } from '@/config/seo';

export interface SEOProps extends Partial<SEOConfig> {
  /** Uses a key from the centralized config (e.g., 'home', 'properties', 'about', 'contact') */
  pageKey?: string;
  /** Custom dynamic title */
  title?: string;
  /** Custom dynamic description */
  description?: string;
  /** Search keywords (comma-separated or string array) */
  keywords?: string | string[];
  /** Custom Open Graph image URL */
  ogImage?: string;
  /** Alt text for OG image */
  ogImageAlt?: string;
  /** Custom canonical URL */
  canonical?: string;
  /** Prevents search engine indexing (e.g., 404 / drafts) */
  noIndex?: boolean;
  /** Article published date (ISO string) */
  publishedTime?: string;
  /** Article modified date (ISO string) */
  modifiedTime?: string;
  /** Author name */
  author?: string;
  /** Listing price amount (numeric or string) */
  priceAmount?: number | string;
  /** Listing price currency (default: 'RWF') */
  priceCurrency?: string;
  /** Geographic location label */
  location?: string;
  /** Custom Twitter card metadata pairs (e.g., Price / Location) */
  twitterData?: {
    label1?: string;
    data1?: string;
    label2?: string;
    data2?: string;
  };
}

export const SEO: React.FC<SEOProps> = ({
  pageKey,
  title: customTitle,
  description: customDescription,
  keywords: customKeywords,
  ogImage: customOgImage,
  ogImageAlt: customOgImageAlt,
  canonical: customCanonical,
  noIndex = false,
  publishedTime,
  modifiedTime,
  author,
  priceAmount,
  priceCurrency = 'RWF',
  location,
  twitterData,
  ...overrides
}) => {
  // Dynamically resolve base URL from environment or current browser location
  const baseUrl = typeof window !== 'undefined' && window.location.origin
    ? window.location.origin
    : siteConfig.url;

  // Resolve base page config
  const pageConfig = pageKey ? seoConfig[pageKey] : undefined;

  const resolved: SEOConfig = {
    title: '',
    description: '',
    ogType: 'website',
    twitterCard: 'summary_large_image',
    ...(pageConfig ?? {}),
    ...overrides,
  };

  const title = customTitle || resolved.title || siteConfig.fullName;
  const description = customDescription || resolved.description || siteConfig.tagline;
  const ogTitle = resolved.ogTitle || title;
  const ogDescription = resolved.ogDescription || description;
  const rawOgImage = customOgImage || resolved.ogImage || siteConfig.defaultImage;
  const ogImage = rawOgImage.startsWith('http')
    ? rawOgImage
    : `${baseUrl}${rawOgImage.startsWith('/') ? '' : '/'}${rawOgImage}`;
  const ogImageAlt = customOgImageAlt || title;
  const ogType = resolved.ogType || 'website';
  const twitterCard = resolved.twitterCard || 'summary_large_image';

  // Construct absolute canonical URL
  let canonicalUrl = customCanonical || resolved.canonical;
  if (canonicalUrl && !canonicalUrl.startsWith('http')) {
    canonicalUrl = `${baseUrl}${canonicalUrl.startsWith('/') ? '' : '/'}${canonicalUrl}`;
  } else if (!canonicalUrl && typeof window !== 'undefined') {
    canonicalUrl = window.location.href;
  }

  // Format keywords
  const keywordsString = Array.isArray(customKeywords)
    ? customKeywords.join(', ')
    : customKeywords;

  return (
    <Helmet>
      {/* Primary HTML Meta Tags */}
      <title>{title}</title>
      <meta name="description" content={description} />
      {keywordsString && <meta name="keywords" content={keywordsString} />}
      {author && <meta name="author" content={author} />}

      {/* Search Engine Robots Directives */}
      {noIndex ? (
        <meta name="robots" content="noindex, nofollow" />
      ) : (
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
      )}

      {/* Canonical URL */}
      {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

      {/* Open Graph / Facebook / WhatsApp */}
      <meta property="og:title" content={ogTitle} />
      <meta property="og:description" content={ogDescription} />
      <meta property="og:image" content={ogImage} />
      <meta property="og:image:secure_url" content={ogImage} />
      <meta property="og:image:alt" content={ogImageAlt} />
      <meta property="og:url" content={canonicalUrl || baseUrl} />
      <meta property="og:type" content={ogType} />
      <meta property="og:site_name" content={siteConfig.fullName} />
      <meta property="og:locale" content="en_US" />

      {/* Real Estate / Product / Article specific Open Graph */}
      {priceAmount !== undefined && (
        <>
          <meta property="product:price:amount" content={String(priceAmount)} />
          <meta property="product:price:currency" content={priceCurrency} />
          <meta property="og:price:amount" content={String(priceAmount)} />
          <meta property="og:price:currency" content={priceCurrency} />
        </>
      )}
      {location && <meta property="og:locality" content={location} />}
      {publishedTime && <meta property="article:published_time" content={publishedTime} />}
      {modifiedTime && <meta property="article:modified_time" content={modifiedTime} />}
      {author && <meta property="article:author" content={author} />}

      {/* Twitter Cards */}
      <meta name="twitter:card" content={twitterCard} />
      <meta name="twitter:title" content={ogTitle} />
      <meta name="twitter:description" content={ogDescription} />
      <meta name="twitter:image" content={ogImage} />
      <meta name="twitter:image:alt" content={ogImageAlt} />
      {siteConfig.twitterHandle && <meta name="twitter:site" content={siteConfig.twitterHandle} />}
      {siteConfig.twitterHandle && <meta name="twitter:creator" content={siteConfig.twitterHandle} />}

      {/* Twitter Dynamic Labels (for e-commerce/real estate previews) */}
      {twitterData?.label1 && twitterData?.data1 && (
        <>
          <meta name="twitter:label1" content={twitterData.label1} />
          <meta name="twitter:data1" content={twitterData.data1} />
        </>
      )}
      {twitterData?.label2 && twitterData?.data2 && (
        <>
          <meta name="twitter:label2" content={twitterData.label2} />
          <meta name="twitter:data2" content={twitterData.data2} />
        </>
      )}

      {/* HTML Language tag */}
      <html lang="en" />
    </Helmet>
  );
};