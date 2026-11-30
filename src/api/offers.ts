// src/api/offers.ts
import { apiRequest } from './client';

export type FinancingType = 'CASH' | 'BANK_MORTGAGE' | 'INSTALLMENT';
export type OfferStatus = 'PENDING' | 'COUNTERED' | 'ACCEPTED' | 'REJECTED' | 'WITHDRAWN';

export interface LandOffer {
  id: string;
  listing_id: string;
  listing_title: string;
  listing_slug?: string;
  listing_price_rwf: number;
  buyer_id: string;
  buyer_name: string;
  buyer_email: string;
  buyer_phone?: string;
  seller_id: string;
  seller_name: string;
  offered_price_rwf: number;
  offered_price_usd?: number;
  down_payment_pct: number;
  financing_type: FinancingType;
  mortgage_bank?: string;
  validity_days: number;
  expires_at: string;
  contingency_clauses: string[];
  buyer_notes?: string;
  status: OfferStatus;
  counter_price_rwf?: number;
  counter_price_usd?: number;
  counter_notes?: string;
  countered_at?: string;
  accepted_at?: string;
  rejected_at?: string;
  created_at: string;
  updated_at: string;
}

export interface CreateOfferPayload {
  listing_id: string;
  offered_price_rwf: number;
  down_payment_pct?: number;
  financing_type?: FinancingType;
  mortgage_bank?: string;
  validity_days?: number;
  contingency_clauses?: string[];
  buyer_notes?: string;
  guest_name?: string;
  guest_email?: string;
  guest_phone?: string;
}

export function submitOffer(data: CreateOfferPayload) {
  return apiRequest<{ message: string; offer: LandOffer }>('/offers', {
    method: 'POST',
    auth: true,
    body: data,
  });
}

export function getMyOffers() {
  return apiRequest<{ offers: LandOffer[] }>('/offers/my', { auth: true });
}

export function getListingOffers(listingId: string) {
  return apiRequest<{ offers: LandOffer[] }>(`/offers/listing/${listingId}`, { auth: true });
}

export function respondToOffer(
  offerId: string,
  payload: {
    action: 'ACCEPT' | 'REJECT' | 'COUNTER';
    counter_price_rwf?: number;
    counter_notes?: string;
  }
) {
  return apiRequest<{ message: string; offer: LandOffer }>(`/offers/${offerId}/respond`, {
    method: 'PATCH',
    auth: true,
    body: payload,
  });
}

export function withdrawOffer(offerId: string) {
  return apiRequest<{ message: string; offer: LandOffer }>(`/offers/${offerId}/withdraw`, {
    method: 'PATCH',
    auth: true,
  });
}
