import { apiRequest } from './client';
import type { District, Province, Sector } from './types';

export function getProvinces() {
  return apiRequest<{ provinces: Province[] }>('/locations/provinces');
}

export function getDistricts(province_id?: number) {
  return apiRequest<{ districts: District[] }>('/locations/districts', {
    query: { province_id },
  });
}

export function getSectors(district_id: number) {
  return apiRequest<{ sectors: Sector[] }>(`/locations/sectors/${district_id}`);
}

export interface UpiParseResult {
  isValid: boolean;
  canonicalUpi: string;
  rawInput?: string;
  error?: string;
  hierarchy?: {
    provinceCode: string;
    provinceName: string;
    provinceId: number;
    districtCode: string;
    districtName: string;
    districtId: number | null;
    sectorCode: string;
    sectorName: string;
    sectorId: number | null;
    cellCode: string;
    parcelNumber: string;
  };
  cadastralOffice?: string;
  lawCompliance?: string;
  estimatedZoning?: string;
  estimatedLandUse?: string;
  tenureTypeRecommended?: string;
  status?: string;
}

export function parseUpi(upi: string) {
  return apiRequest<UpiParseResult>('/locations/upi/parse', {
    method: 'POST',
    body: { upi },
  });
}

