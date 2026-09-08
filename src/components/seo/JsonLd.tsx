import React from 'react';
import { Helmet } from 'react-helmet-async';
import { siteConfig } from '@/config/seo';

function getBaseUrl(): string {
  if (typeof window !== 'undefined' && window.location.origin) {
    return window.location.origin;
  }
  return siteConfig.url;
}

function resolveUrl(pathOrUrl: string, baseUrl: string): string {
  if (!pathOrUrl) return baseUrl;
  if (pathOrUrl.startsWith('http://') || pathOrUrl.startsWith('https://')) {
    return pathOrUrl;
  }
  return `${baseUrl}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

/** JSON-LD pour l'organisation (GW Homes) */
export const OrganizationJsonLd: React.FC = () => {
  const baseUrl = getBaseUrl();
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: siteConfig.fullName,
    alternateName: siteConfig.name,
    url: baseUrl,
    logo: resolveUrl('/favicon/favicon.svg', baseUrl),
    description: siteConfig.tagline,
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Norrsken House',
      addressLocality: 'Kigali',
      addressCountry: 'RW',
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: siteConfig.phone,
      email: siteConfig.email,
      contactType: 'customer service',
      areaServed: 'RW',
      availableLanguage: ['English', 'French', 'Kinyarwanda'],
    },
    sameAs: [
      'https://wa.me/250782576686',
      'https://twitter.com/gwhomesrw',
    ],
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

/** JSON-LD pour le site Web (WebSite + SearchAction) */
export const WebSiteJsonLd: React.FC = () => {
  const baseUrl = getBaseUrl();
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: siteConfig.fullName,
    url: baseUrl,
    description: siteConfig.tagline,
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: `${baseUrl}/properties?q={search_term_string}`,
      },
      'query-input': 'required name=search_term_string',
    },
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

/** JSON-LD pour une propriété (RealEstateListing + Place + Offer) */
export interface RealEstateListingJsonLdProps {
  title: string;
  description: string;
  url: string;
  image?: string | string[];
  price?: number;
  priceCurrency?: string;
  priceUsd?: number | null;
  location: string;
  district?: string;
  upi?: string | null;
  area?: string | number;
  sizeValue?: number;
  sizeUnit?: 'sqm' | 'hectare';
  tenureType?: string | null;
  landUse?: string | null;
  latitude?: number;
  longitude?: number;
  datePosted?: string;
  seller?: {
    name: string;
    phone?: string | null;
    whatsapp?: string | null;
    verified?: boolean;
  };
}

export const RealEstateListingJsonLd: React.FC<RealEstateListingJsonLdProps> = ({
  title,
  description,
  url,
  image,
  price,
  priceCurrency = 'RWF',
  priceUsd,
  location,
  district,
  upi,
  area,
  sizeValue,
  sizeUnit = 'sqm',
  tenureType,
  landUse,
  latitude,
  longitude,
  datePosted,
  seller,
}) => {
  const baseUrl = getBaseUrl();
  const fullUrl = resolveUrl(url, baseUrl);

  // Normalize image array
  const rawImages = Array.isArray(image) ? image : image ? [image] : [];
  const resolvedImages = rawImages.map((img) => resolveUrl(img, baseUrl));

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'RealEstateListing',
    name: title,
    description: description || `Verified real estate parcel located in ${location}, Rwanda.`,
    url: fullUrl,
    image: resolvedImages.length > 0 ? resolvedImages : [resolveUrl(siteConfig.defaultImage, baseUrl)],
    offers: {
      '@type': 'Offer',
      price: price || 0,
      priceCurrency: priceCurrency || 'RWF',
      availability: 'https://schema.org/InStock',
      validFrom: datePosted || new Date().toISOString(),
      seller: seller ? {
        '@type': 'RealEstateAgent',
        name: seller.name,
        telephone: seller.phone || seller.whatsapp || siteConfig.phone,
      } : undefined,
    },
    geo: (latitude && longitude) ? {
      '@type': 'GeoCoordinates',
      latitude,
      longitude,
    } : undefined,
    address: {
      '@type': 'PostalAddress',
      addressLocality: location,
      addressRegion: district || location,
      addressCountry: 'RW',
    },
  };

  if (priceUsd) {
    (schema.offers as Record<string, unknown>).priceSpecification = {
      '@type': 'UnitPriceSpecification',
      price: priceUsd,
      priceCurrency: 'USD',
    };
  }

  if (upi) {
    schema.identifier = {
      '@type': 'PropertyValue',
      name: 'National Land Authority UPI',
      value: upi,
    };
  }

  if (sizeValue) {
    schema.floorSize = {
      '@type': 'QuantitativeValue',
      value: sizeValue,
      unitCode: sizeUnit === 'hectare' ? 'HAR' : 'MTK',
      unitText: sizeUnit === 'hectare' ? 'Hectares' : 'Square Metres',
    };
  } else if (area) {
    schema.floorSize = {
      '@type': 'QuantitativeValue',
      value: area,
    };
  }

  if (tenureType) {
    schema.additionalProperty = [
      {
        '@type': 'PropertyValue',
        name: 'Land Tenure',
        value: tenureType,
      },
      ...(landUse ? [{
        '@type': 'PropertyValue',
        name: 'Zoning Classification',
        value: landUse,
      }] : []),
    ];
  }

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

/** JSON-LD pour la liste de propriétés (ItemList / RealEstateCatalog) */
export interface PropertyItemSummary {
  id: string;
  title: string;
  url: string;
  image?: string;
  price?: number;
  location?: string;
}

export const PropertyItemListJsonLd: React.FC<{ items: PropertyItemSummary[]; name?: string }> = ({
  items,
  name = 'Verified Properties in Rwanda',
}) => {
  const baseUrl = getBaseUrl();
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name,
    numberOfItems: items.length,
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.title,
      url: resolveUrl(item.url, baseUrl),
      image: item.image ? resolveUrl(item.image, baseUrl) : undefined,
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

/** JSON-LD pour les articles de blog (Article / BlogPosting) */
export interface ArticleJsonLdProps {
  title: string;
  description: string;
  url: string;
  image: string;
  datePublished?: string;
  dateModified?: string;
  authorName?: string;
  category?: string;
}

export const ArticleJsonLd: React.FC<ArticleJsonLdProps> = ({
  title,
  description,
  url,
  image,
  datePublished,
  dateModified,
  authorName,
  category,
}) => {
  const baseUrl = getBaseUrl();
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: title,
    description,
    url: resolveUrl(url, baseUrl),
    image: resolveUrl(image, baseUrl),
    datePublished: datePublished || new Date().toISOString(),
    dateModified: dateModified || datePublished || new Date().toISOString(),
    articleSection: category,
    inLanguage: 'en-US',
    publisher: {
      '@type': 'Organization',
      name: siteConfig.fullName,
      url: baseUrl,
      logo: {
        '@type': 'ImageObject',
        url: resolveUrl('/favicon/favicon.svg', baseUrl),
      },
    },
    author: {
      '@type': 'Person',
      name: authorName || siteConfig.name,
    },
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};

/** JSON-LD pour le fil d'Ariane (BreadcrumbList) */
export interface BreadcrumbItem {
  label: string;
  url: string;
}

export const BreadcrumbJsonLd: React.FC<{ items: BreadcrumbItem[] }> = ({ items }) => {
  const baseUrl = getBaseUrl();
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: resolveUrl(item.url, baseUrl),
    })),
  };

  return (
    <Helmet>
      <script type="application/ld+json">{JSON.stringify(schema)}</script>
    </Helmet>
  );
};