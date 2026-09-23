// src/api/valuation.ts
import { apiRequest } from './client';

export interface ValuationRequest {
  districtName?: string;
  sectorName?: string;
  sizeSqm: number;
  landUse?: 'residential' | 'commercial' | 'agricultural' | 'industrial' | 'mixed';
  roadType?: 'paved_asphalt' | 'murram_graded' | 'dirt_track';
  hasWater?: boolean;
  hasElectricity?: boolean;
  topography?: 'flat' | 'gentle_slope' | 'steep_hill';
  tenureType?: 'leasehold' | 'freehold';
}

export interface ValuationResult {
  sizeSqm: number;
  currencyRwf: {
    median: number;
    low: number;
    high: number;
    pricePerSqm: number;
    pricePerSqmLow: number;
    pricePerSqmHigh: number;
  };
  currencyUsd: {
    median: number;
    low: number;
    high: number;
    pricePerSqm: number;
  };
  benchmark: {
    district: string;
    sector: string;
    annualAppreciationPct: number;
    estimatedAnnualTaxRwf: number;
    taxPerSqm: number;
    confidenceScorePct: number;
  };
  valuationDrivers: string[];
  masterPlanCategory: string;
}

export function estimateLandValuation(data: ValuationRequest) {
  return apiRequest<ValuationResult>('/valuation/estimate', {
    method: 'POST',
    body: data,
  });
}
