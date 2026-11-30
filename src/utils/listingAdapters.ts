import type { ListingDetail, ListingSummary } from '@/api/types';
import type { Property, PropertyCategory, PropertyDetail } from '@/types/property';

const PLACEHOLDER_IMAGE = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80';

const DEFAULT_HOUSE_GALLERY = [
  'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80',
  'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80',
];

export function detectPropertyCategory(listing: {
  category?: string;
  title?: string;
  description?: string;
  land_use?: string | null;
  landUse?: string | null;
}): PropertyCategory {
  if (listing.category === 'land' || listing.category === 'house' || listing.category === 'commercial') {
    return listing.category as PropertyCategory;
  }
  const text = `${listing.title || ''} ${listing.description || ''}`.toLowerCase();
  const landUse = (listing.land_use || listing.landUse || '').toLowerCase();
  if (landUse === 'commercial' || text.includes('commercial') || text.includes('office') || text.includes('retail') || text.includes('warehouse')) {
    return 'commercial';
  }
  if (text.includes('house') || text.includes('villa') || text.includes('home') || text.includes('residence') || text.includes('duplex') || text.includes('apartment') || text.includes('mansion')) {
    return 'house';
  }
  return 'land';
}

function computeTag(createdAt: string, isFeatured: boolean): Property['tag'] {
  if (isFeatured) return 'FEATURED';
  const ageInDays = (Date.now() - new Date(createdAt).getTime()) / (1000 * 60 * 60 * 24);
  return ageInDays <= 14 ? 'NEW' : null;
}

export function adaptListingSummary(listing: ListingSummary): Property {
  const coverUrl =
    (listing as any).cover_photo ||
    listing.cover_image ||
    (listing as any).photos?.[0] ||
    PLACEHOLDER_IMAGE;

  const sector = listing.sector || (listing as any).sector_name || 'Kigali';
  const district = listing.district || (listing as any).district_name || 'Gasabo';

  return {
    id: listing.id,
    slug: listing.slug,
    title: listing.title,
    description: listing.description || undefined,
    price: listing.price_rwf ? Number(listing.price_rwf) : 0,
    priceUsd: listing.price_usd ? Number(listing.price_usd) : null,
    location: `${sector}, ${district}`,
    district,
    sector,
    sizeValue: Number(listing.size_value),
    sizeUnit: listing.size_unit,
    imageUrl: coverUrl,
    tag: computeTag(listing.created_at, listing.is_featured),
    viewCount: listing.view_count,
    isVerifiedSeller: Boolean((listing as any).seller_verified),
    upiVerified: Boolean((listing as any).upi_verified),
    tenureType: (listing as any).tenure_type || null,
    hasRoadAccess: Boolean((listing as any).has_road_access),
    hasWater: Boolean((listing as any).has_water),
    hasElectricity: Boolean((listing as any).has_electricity),
    lat: listing.latitude != null ? Number(listing.latitude) : undefined,
    lng: listing.longitude != null ? Number(listing.longitude) : undefined,
    category: detectPropertyCategory(listing as any),
    landUse: (listing as any).land_use || null,
    upi: (listing as any).upi || null,
  };
}

export function adaptListingDetail(listing: ListingDetail): PropertyDetail {
  const rawImages = (listing.images && listing.images.length > 0)
    ? listing.images
    : ((listing as any).photos && (listing as any).photos.length > 0)
      ? (listing as any).photos
      : [];

  const images = rawImages.length >= 3
    ? rawImages
    : [...rawImages, ...DEFAULT_HOUSE_GALLERY.filter((img) => !rawImages.includes(img))].slice(0, 5);

  const sector = listing.sector || (listing as any).sector_name || 'Kigali';
  const district = listing.district || (listing as any).district_name || 'Gasabo';

  return {
    id: listing.id,
    slug: listing.slug,
    title: listing.title,
    price: listing.price_rwf ? Number(listing.price_rwf) : 0,
    priceUsd: listing.price_usd ? Number(listing.price_usd) : null,
    location: `${sector}, ${district}`,
    district,
    sector,
    sizeValue: Number(listing.size_value),
    sizeUnit: listing.size_unit,
    imageUrl: images[0] || PLACEHOLDER_IMAGE,
    images,
    tag: computeTag(listing.created_at, listing.is_featured),
    viewCount: listing.view_count,
    isVerifiedSeller: listing.seller?.is_verified ?? false,
    lat: listing.latitude != null ? Number(listing.latitude) : undefined,
    lng: listing.longitude != null ? Number(listing.longitude) : undefined,
    category: detectPropertyCategory(listing),
    description: listing.description,
    upi: listing.upi,
    upiVerified: listing.upi_verified,
    tenureType: listing.tenure_type,
    landUse: listing.land_use,
    hasRoadAccess: listing.has_road_access,
    hasWater: listing.has_water,
    hasElectricity: listing.has_electricity,
    seller: listing.seller
      ? {
          name: listing.seller.full_name,
          phone: listing.seller.phone,
          whatsapp: listing.seller.whatsapp_number,
          verified: listing.seller.is_verified,
        }
      : undefined,
  };
}

export function formatSize(value: number, unit: 'sqm' | 'hectare'): string {
  if (!value || isNaN(value)) return '0 sqm';
  if (unit === 'hectare') {
    const sqm = Math.round(value * 10000);
    return `${sqm.toLocaleString()} sqm (${value.toLocaleString()} ha)`;
  }
  return `${Math.round(value).toLocaleString()} sqm`;
}

export function formatPriceRwf(price: number): string {
  return price ? `${price.toLocaleString()}` : 'Price on request';
}

/** Converts a size to square metres so price/sqm is comparable across listings entered in hectares. */
export function toSqm(value: number, unit: 'sqm' | 'hectare'): number {
  return unit === 'hectare' ? value * 10000 : value;
}

export function formatPricePerSqm(price: number, sizeValue: number, sizeUnit: 'sqm' | 'hectare'): string | null {
  const sqm = toSqm(sizeValue, sizeUnit);
  if (!price || !sqm) return null;
  return `RWF ${Math.round(price / sqm).toLocaleString()} / sqm`;
}
