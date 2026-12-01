export type PropertyCategory = 'land' | 'house' | 'commercial';

// Display-ready shape for a land listing, adapted from the backend's
// ListingSummary/ListingDetail (see src/utils/listingAdapters.ts).
export interface Property {
  id: string;
  slug: string;
  title: string;
  description?: string;
  /** Price in RWF, the platform's primary display currency. */
  price: number;
  priceUsd: number | null;
  location: string;
  district?: string;
  sector?: string;
  sizeValue: number;
  sizeUnit: 'sqm' | 'hectare';
  imageUrl: string;
  images?: string[];
  tag: 'FEATURED' | 'NEW' | null;
  viewCount: number;
  isVerifiedSeller: boolean;
  upiVerified?: boolean;
  tenureType?: 'freehold' | 'leasehold' | 'customary' | null;
  hasRoadAccess?: boolean;
  hasWater?: boolean;
  hasElectricity?: boolean;
  lat?: number;
  lng?: number;
  category?: PropertyCategory;
  landUse?: 'residential' | 'commercial' | 'agricultural' | 'mixed' | 'industrial' | null;
  upi?: string | null;
}

export interface PropertyDetail extends Property {
  description: string;
  images: string[];
  districtId?: number;
  upi: string | null;
  upiVerified: boolean;
  tenureType: 'freehold' | 'leasehold' | 'customary' | null;
  landUse: 'residential' | 'commercial' | 'agricultural' | 'mixed' | 'industrial' | null;
  hasRoadAccess: boolean;
  hasWater: boolean;
  hasElectricity: boolean;
  seller?: {
    id?: string;
    name: string;
    phone: string | null;
    whatsapp: string | null;
    verified: boolean;
  };
}
