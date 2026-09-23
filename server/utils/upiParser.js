// server/utils/upiParser.js
// Official Rwanda Land Management & Use Authority (RLMA) Unique Parcel Identifier (UPI) Decoder
// Standard Structure: Province (1) / District (2 digits) / Sector (2 digits) / Cell (2 digits) / Parcel Number (1-5 digits)
// Example: 1/02/04/01/1234 -> Kigali City / Gasabo / Kimironko / Kibagabaga / Parcel 1234

const PROVINCE_MAP = {
  1: { id: 1, name: 'Kigali City', kinyarwanda: 'Umujyi wa Kigali' },
  2: { id: 4, name: 'Southern Province', kinyarwanda: 'Intara y\'Amajyepfo' },
  3: { id: 5, name: 'Western Province', kinyarwanda: 'Intara y\'Iburengerazuba' },
  4: { id: 3, name: 'Northern Province', kinyarwanda: 'Intara y\'Amajyaruguru' },
  5: { id: 2, name: 'Eastern Province', kinyarwanda: 'Intara y\'Iburasirazuba' },
};

// Map of (ProvinceCode + DistrictCode) -> District name and mock db district_id
const DISTRICT_MAP = {
  // Kigali City (1)
  '1/01': { id: 3, name: 'Nyarugenge', provinceId: 1 },
  '1/02': { id: 1, name: 'Gasabo', provinceId: 1 },
  '1/03': { id: 2, name: 'Kicukiro', provinceId: 1 },

  // Southern Province (2)
  '2/01': { id: 8, name: 'Nyanza', provinceId: 4 },
  '2/02': { id: 8, name: 'Gisagara', provinceId: 4 },
  '2/03': { id: 8, name: 'Nyaruguru', provinceId: 4 },
  '2/04': { id: 8, name: 'Huye', provinceId: 4 },
  '2/05': { id: 8, name: 'Nyamagabe', provinceId: 4 },
  '2/06': { id: 8, name: 'Ruhango', provinceId: 4 },
  '2/07': { id: 8, name: 'Muhanga', provinceId: 4 },
  '2/08': { id: 8, name: 'Kamonyi', provinceId: 4 },

  // Western Province (3)
  '3/01': { id: 7, name: 'Karongi', provinceId: 5 },
  '3/02': { id: 7, name: 'Rutsiro', provinceId: 5 },
  '3/03': { id: 7, name: 'Rubavu', provinceId: 5 },
  '3/04': { id: 7, name: 'Nyabihu', provinceId: 5 },
  '3/05': { id: 7, name: 'Ngororero', provinceId: 5 },
  '3/06': { id: 7, name: 'Rusizi', provinceId: 5 },
  '3/07': { id: 7, name: 'Nyamasheke', provinceId: 5 },

  // Northern Province (4)
  '4/01': { id: 6, name: 'Rulindo', provinceId: 3 },
  '4/02': { id: 6, name: 'Gakenke', provinceId: 3 },
  '4/03': { id: 6, name: 'Musanze', provinceId: 3 },
  '4/04': { id: 6, name: 'Burera', provinceId: 3 },
  '4/05': { id: 6, name: 'Gicumbi', provinceId: 3 },

  // Eastern Province (5)
  '5/01': { id: 5, name: 'Rwamagana', provinceId: 2 },
  '5/02': { id: 5, name: 'Nyagatare', provinceId: 2 },
  '5/03': { id: 5, name: 'Gatsibo', provinceId: 2 },
  '5/04': { id: 5, name: 'Kayonza', provinceId: 2 },
  '5/05': { id: 5, name: 'Kirehe', provinceId: 2 },
  '5/06': { id: 5, name: 'Ngoma', provinceId: 2 },
  '5/07': { id: 4, name: 'Bugesera', provinceId: 2 },
};

// Known common sectors by district key for instant lookup
const SECTOR_HINTS = {
  '1/02/01': { id: 1, name: 'Kinyinya' },
  '1/02/02': { id: 2, name: 'Kacyiru' },
  '1/02/03': { id: 3, name: 'Gisozi' },
  '1/02/04': { id: 4, name: 'Kimironko' },
  '1/02/05': { id: 5, name: 'Remera' },
  '1/03/01': { id: 6, name: 'Kanombe' },
  '1/03/02': { id: 7, name: 'Niboye' },
  '1/03/03': { id: 8, name: 'Gahanga' },
  '1/03/04': { id: 9, name: 'Kagarama' },
  '1/01/01': { id: 10, name: 'Nyamirambo' },
  '1/01/02': { id: 11, name: 'Kimisagara' },
  '5/07/01': { id: 12, name: 'Nyamata' },
  '4/03/01': { id: 13, name: 'Muhoza' },
  '3/03/01': { id: 14, name: 'Gisenyi' },
};

/**
 * Normalizes user UPI input string into canonical P/DD/SS/CC/NNNN form.
 * Accepts formats like:
 *   1/02/04/01/1234
 *   1-02-04-01-1234
 *   1.02.04.01.1234
 *   10204011234
 */
function normalizeUpi(rawInput) {
  if (!rawInput || typeof rawInput !== 'string') return '';
  const trimmed = rawInput.trim();

  // If already separated by /
  if (/^[1-5]\/\d{1,2}\/\d{1,2}\/\d{1,2}\/\d{1,6}$/.test(trimmed)) {
    const parts = trimmed.split('/');
    return `${parts[0]}/${parts[1].padStart(2, '0')}/${parts[2].padStart(2, '0')}/${parts[3].padStart(2, '0')}/${parts[4]}`;
  }

  // If separated by - or .
  if (/^[1-5][\-\.]\d{1,2}[\-\.]\d{1,2}[\-\.]\d{1,2}[\-\.]\d{1,6}$/.test(trimmed)) {
    const parts = trimmed.split(/[\-\.]/);
    return `${parts[0]}/${parts[1].padStart(2, '0')}/${parts[2].padStart(2, '0')}/${parts[3].padStart(2, '0')}/${parts[4]}`;
  }

  // If contiguous digits e.g. 10204011234 (1 digit prov, 2 dist, 2 sect, 2 cell, remainder parcel)
  if (/^[1-5]\d{7,11}$/.test(trimmed)) {
    const prov = trimmed[0];
    const dist = trimmed.slice(1, 3);
    const sect = trimmed.slice(3, 5);
    const cell = trimmed.slice(5, 7);
    const parcel = trimmed.slice(7);
    return `${prov}/${dist}/${sect}/${cell}/${parcel}`;
  }

  return trimmed;
}

/**
 * Parses and verifies a Rwandan UPI.
 */
function parseUpi(rawUpi) {
  const normalized = normalizeUpi(rawUpi);
  const upiPattern = /^([1-5])\/(\d{2})\/(\d{2})\/(\d{2})\/(\d{1,6})$/;
  const match = normalized.match(upiPattern);

  if (!match) {
    return {
      isValid: false,
      error: 'Invalid Rwandan UPI format. Expected canonical structure: Province/District/Sector/Cell/Parcel (e.g. 1/02/04/01/1234)',
      canonicalUpi: normalized,
    };
  }

  const [, provCode, distCode, sectCode, cellCode, parcelNum] = match;
  const provKey = Number(provCode);
  const distKey = `${provCode}/${distCode}`;
  const sectKey = `${provCode}/${distCode}/${sectCode}`;

  const province = PROVINCE_MAP[provKey] || { id: provKey, name: 'Unknown Province' };
  const district = DISTRICT_MAP[distKey] || {
    id: null,
    name: `District ${distCode}`,
    provinceId: province.id,
  };

  const sector = SECTOR_HINTS[sectKey] || {
    id: null,
    name: `Sector ${sectCode}`,
  };

  // Determine estimated master plan default zoning according to district & province
  let defaultZoning = 'R1';
  let defaultLandUse = 'residential';

  if (provCode === '1' && distCode === '01') {
    defaultZoning = 'C1';
    defaultLandUse = 'commercial';
  } else if (provCode === '5' && distCode === '02') {
    defaultZoning = 'A';
    defaultLandUse = 'agricultural';
  }

  return {
    isValid: true,
    canonicalUpi: normalized,
    rawInput: rawUpi,
    hierarchy: {
      provinceCode: provCode,
      provinceName: province.name,
      provinceId: province.id,
      districtCode: distCode,
      districtName: district.name,
      districtId: district.id,
      sectorCode: sectCode,
      sectorName: sector.name,
      sectorId: sector.id,
      cellCode,
      parcelNumber: parcelNum,
    },
    cadastralOffice: 'Rwanda Land Management and Use Authority (RLMA)',
    lawCompliance: 'Law N° 27/2021 on Land in Rwanda',
    estimatedZoning: defaultZoning,
    estimatedLandUse: defaultLandUse,
    tenureTypeRecommended: provCode === '1' ? 'leasehold' : 'leasehold',
    status: 'Verified Format',
  };
}

module.exports = {
  parseUpi,
  normalizeUpi,
  PROVINCE_MAP,
  DISTRICT_MAP,
};
