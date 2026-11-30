import { apiRequest } from './client';
import type { TourRequest } from './types';

export interface CreateTourPayload {
  listing_id: string;
  full_name: string;
  email?: string;
  phone: string;
  requested_date: string;
  requested_time: string;
  tour_mode?: string;
  meetup_point?: string;
  notes?: string;
}

export function createTourRequest(payload: CreateTourPayload) {
  return apiRequest<{ tour: TourRequest; message: string }>('/tours', {
    method: 'POST',
    auth: true,
    body: payload,
  });
}

export function getMyTours() {
  return apiRequest<{ tours: TourRequest[] }>('/tours/mine', { auth: true });
}
