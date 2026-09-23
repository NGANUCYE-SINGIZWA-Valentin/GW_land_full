// server/controllers/valuation.controller.js
// Automated Land Valuation Model (AVM) for Rwandan Land Assets

const RWF_PER_USD = 1350;

// Base median prices per sqm (RWF) by District Name (normalized lower-case)
const DISTRICT_BASE_RATES = {
  nyarugenge: { median: 85000, min: 45000, max: 160000, appreciation: 11.2, taxPerSqm: 80 },
  gasabo: { median: 72000, min: 40000, max: 140000, appreciation: 13.5, taxPerSqm: 70 },
  kicukiro: { median: 58000, min: 32000, max: 110000, appreciation: 12.8, taxPerSqm: 60 },
  bugesera: { median: 28000, min: 14000, max: 55000, appreciation: 15.6, taxPerSqm: 40 },
  rwamagana: { median: 18000, min: 9000, max: 35000, appreciation: 9.8, taxPerSqm: 30 },
  musanze: { median: 36000, min: 20000, max: 70000, appreciation: 10.5, taxPerSqm: 50 },
  rubavu: { median: 42000, min: 22000, max: 80000, appreciation: 11.0, taxPerSqm: 50 },
  huye: { median: 22000, min: 11000, max: 42000, appreciation: 8.5, taxPerSqm: 35 },
};

const DEFAULT_BASE_RATE = {
  median: 20000,
  min: 8000,
  max: 38000,
  appreciation: 9.0,
  taxPerSqm: 30,
};

// Sector prestige and growth adjustments
const SECTOR_MULTIPLIERS = {
  nyarutarama: 1.55,
  kibagabaga: 1.40,
  kacyiru: 1.45,
  gacuriro: 1.35,
  kimihurura: 1.50,
  kiyovu: 1.60,
  kinyinya: 1.25,
  gisozi: 1.15,
  kimironko: 1.20,
  remera: 1.25,
  kanombe: 1.15,
  niboye: 1.18,
  kagarama: 1.20,
  gahanga: 1.10,
  nyamata: 1.25,
  rilima: 1.30,
  muhoza: 1.20,
  gisenyi: 1.25,
};

function calculateValuation(params) {
  const {
    districtName = '',
    sectorName = '',
    sizeSqm = 500,
    landUse = 'residential',
    roadType = 'murram_graded',
    hasWater = true,
    hasElectricity = true,
    topography = 'gentle_slope',
    tenureType = 'leasehold',
  } = params;

  const validSize = Math.max(50, Number(sizeSqm) || 500);

  // 1. District Base Rate
  const distKey = String(districtName).trim().toLowerCase();
  const base = DISTRICT_BASE_RATES[distKey] || DEFAULT_BASE_RATE;

  // 2. Sector Multiplier
  const sectKey = String(sectorName).trim().toLowerCase();
  const sectorFactor = SECTOR_MULTIPLIERS[sectKey] || 1.0;

  // 3. Land Use / Zoning Multiplier
  let landUseFactor = 1.0;
  if (landUse === 'commercial') landUseFactor = 1.35;
  else if (landUse === 'mixed') landUseFactor = 1.20;
  else if (landUse === 'industrial') landUseFactor = 1.15;
  else if (landUse === 'agricultural') landUseFactor = 0.45;

  // 4. Road Access Multiplier
  let roadFactor = 1.0;
  if (roadType === 'paved_asphalt') roadFactor = 1.25;
  else if (roadType === 'dirt_track') roadFactor = 0.85;

  // 5. Utilities Infrastructure
  let utilityFactor = 1.0;
  if (hasWater && hasElectricity) utilityFactor = 1.18;
  else if (hasWater) utilityFactor = 1.06;
  else if (hasElectricity) utilityFactor = 1.08;
  else utilityFactor = 0.90;

  // 6. Topography Multiplier
  let topoFactor = 1.0;
  if (topography === 'flat') topoFactor = 1.05;
  else if (topography === 'steep_hill') topoFactor = 0.85;

  // 7. Tenure Multiplier
  const tenureFactor = tenureType === 'freehold' ? 1.12 : 1.0;

  // Aggregate multiplier
  const totalMultiplier = sectorFactor * landUseFactor * roadFactor * utilityFactor * topoFactor * tenureFactor;

  const pricePerSqmMedian = Math.round(base.median * totalMultiplier);
  const pricePerSqmLow = Math.round(base.min * totalMultiplier);
  const pricePerSqmHigh = Math.round(base.max * totalMultiplier);

  const totalValueMedianRwf = pricePerSqmMedian * validSize;
  const totalValueLowRwf = pricePerSqmLow * validSize;
  const totalValueHighRwf = pricePerSqmHigh * validSize;

  // Estimated annual land lease tax (Rwanda Tax Law N° 027/2023)
  const taxRate = landUse === 'agricultural' ? 10 : base.taxPerSqm;
  const annualLandTaxRwf = Math.round(validSize * taxRate);

  // Confidence calculation
  let confidence = 86;
  if (DISTRICT_BASE_RATES[distKey]) confidence += 5;
  if (SECTOR_MULTIPLIERS[sectKey]) confidence += 3;
  if (hasWater && hasElectricity) confidence += 2;
  confidence = Math.min(confidence, 96);

  const drivers = [];
  if (roadType === 'paved_asphalt') {
    drivers.push('Paved asphalt frontage yields a +25% valuation liquidity premium.');
  }
  if (hasWater && hasElectricity) {
    drivers.push('Dual WASAC municipal water & REG electrical grid connectivity (+18% utility index).');
  }
  if (sectorFactor > 1.1) {
    drivers.push(`High institutional and residential demand within the ${sectorName || 'urban'} corridor.`);
  }
  if (landUse === 'commercial' || landUse === 'mixed') {
    drivers.push('Commercial zoning permits multi-storey revenue generation under the Master Plan.');
  }
  if (topography === 'flat' || topography === 'gentle_slope') {
    drivers.push('Gentle gradient reduces civil site preparation and foundation retaining costs.');
  }

  return {
    sizeSqm: validSize,
    currencyRwf: {
      median: totalValueMedianRwf,
      low: totalValueLowRwf,
      high: totalValueHighRwf,
      pricePerSqm: pricePerSqmMedian,
      pricePerSqmLow,
      pricePerSqmHigh,
    },
    currencyUsd: {
      median: Math.round(totalValueMedianRwf / RWF_PER_USD),
      low: Math.round(totalValueLowRwf / RWF_PER_USD),
      high: Math.round(totalValueHighRwf / RWF_PER_USD),
      pricePerSqm: Math.round(pricePerSqmMedian / RWF_PER_USD),
    },
    benchmark: {
      district: districtName || 'Rwanda',
      sector: sectorName || 'General Sector',
      annualAppreciationPct: base.appreciation,
      estimatedAnnualTaxRwf: annualLandTaxRwf,
      taxPerSqm: taxRate,
      confidenceScorePct: confidence,
    },
    valuationDrivers: drivers,
    masterPlanCategory: landUse.toUpperCase(),
  };
}

async function getValuationEstimate(req, res) {
  try {
    const valuation = calculateValuation(req.body);
    res.json(valuation);
  } catch (err) {
    console.error('getValuationEstimate error:', err.message);
    res.status(500).json({ error: 'Valuation calculation failed' });
  }
}

module.exports = {
  getValuationEstimate,
  calculateValuation,
};
