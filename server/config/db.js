// server/config/db.js
// Provides PostgreSQL pool with in-memory fallback mock when DB is offline or not configured.

const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
require('dotenv').config();

let realPool = null;
let useRealDb = false;

if (process.env.DB_HOST || process.env.DATABASE_URL) {
  try {
    realPool = new Pool(
      process.env.DATABASE_URL
        ? { connectionString: process.env.DATABASE_URL }
        : {
            host: process.env.DB_HOST,
            port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
            database: process.env.DB_NAME,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            connectionTimeoutMillis: 3000,
          }
    );

    realPool.on('error', (err) => {
      console.warn('PostgreSQL pool warning:', err.message);
    });
  } catch (err) {
    console.warn('PostgreSQL pool init failed, fallback mock active:', err.message);
  }
}

// ----------------------------------------------------
// IN-MEMORY MOCK STORE
// ----------------------------------------------------

const defaultPasswordHash = bcrypt.hashSync('Passw0rd!123', 10);
const buyerPasswordHash = bcrypt.hashSync('TestPass123!', 10);

const mockProvinces = [
  { id: 1, name: 'Kigali City' },
  { id: 2, name: 'Eastern Province' },
  { id: 3, name: 'Northern Province' },
  { id: 4, name: 'Southern Province' },
  { id: 5, name: 'Western Province' },
];

const mockDistricts = [
  { id: 1, province_id: 1, name: 'Gasabo', province: 'Kigali City' },
  { id: 2, province_id: 1, name: 'Kicukiro', province: 'Kigali City' },
  { id: 3, province_id: 1, name: 'Nyarugenge', province: 'Kigali City' },
  { id: 4, province_id: 2, name: 'Bugesera', province: 'Eastern Province' },
  { id: 5, province_id: 2, name: 'Rwamagana', province: 'Eastern Province' },
  { id: 6, province_id: 3, name: 'Musanze', province: 'Northern Province' },
  { id: 7, province_id: 5, name: 'Rubavu', province: 'Western Province' },
  { id: 8, province_id: 4, name: 'Huye', province: 'Southern Province' },
];

const mockSectors = [
  { id: 1, district_id: 1, name: 'Kinyinya' },
  { id: 2, district_id: 1, name: 'Kacyiru' },
  { id: 3, district_id: 1, name: 'Gisozi' },
  { id: 4, district_id: 1, name: 'Kimironko' },
  { id: 5, district_id: 1, name: 'Remera' },
  { id: 6, district_id: 2, name: 'Kanombe' },
  { id: 7, district_id: 2, name: 'Niboye' },
  { id: 8, district_id: 2, name: 'Gahanga' },
  { id: 9, district_id: 2, name: 'Kagarama' },
  { id: 10, district_id: 3, name: 'Nyamirambo' },
  { id: 11, district_id: 3, name: 'Kimisagara' },
  { id: 12, district_id: 4, name: 'Nyamata' },
  { id: 13, district_id: 6, name: 'Muhoza' },
  { id: 14, district_id: 7, name: 'Gisenyi' },
];

const mockUsers = [
  {
    id: '00000000-0000-0000-0000-000000000000',
    full_name: 'Singizwa V (Super Admin)',
    email: 'singizwav250@gmail.com',
    password_hash: defaultPasswordHash,
    role: 'admin',
    status: 'approved',
    is_verified: true,
    phone: '+250788000000',
    whatsapp_number: '+250788000000',
    photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    created_at: new Date('2024-01-01T00:00:00Z').toISOString(),
  },
  {
    id: '11111111-1111-1111-1111-111111111111',
    full_name: 'System Admin',
    email: 'admin@gwland.com',
    password_hash: defaultPasswordHash,
    role: 'admin',
    status: 'approved',
    is_verified: true,
    phone: '+250788000001',
    whatsapp_number: '+250788000001',
    photo_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80',
    created_at: new Date('2024-01-01T00:00:00Z').toISOString(),
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    full_name: 'Moderation SubAdmin',
    email: 'subadmin@gwland.com',
    password_hash: defaultPasswordHash,
    role: 'sub_admin',
    status: 'approved',
    is_verified: true,
    phone: '+250788000002',
    whatsapp_number: '+250788000002',
    photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    created_at: new Date('2024-01-05T00:00:00Z').toISOString(),
  },
  {
    id: '22222222-2222-2222-2222-333333333333',
    full_name: 'SubAdmin Moderator',
    email: 'subadmin@gwland.rw',
    password_hash: defaultPasswordHash,
    role: 'sub_admin',
    status: 'approved',
    is_verified: true,
    phone: '+250788000002',
    whatsapp_number: '+250788000002',
    photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    created_at: new Date('2024-01-05T00:00:00Z').toISOString(),
  },
  {
    id: '22222222-2222-2222-2222-444444444444',
    full_name: 'SubAdmin QA',
    email: 'subadmin@test.com',
    password_hash: defaultPasswordHash,
    role: 'sub_admin',
    status: 'approved',
    is_verified: true,
    phone: '+250788000002',
    whatsapp_number: '+250788000002',
    photo_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
    created_at: new Date('2024-01-05T00:00:00Z').toISOString(),
  },
  {
    id: '33333333-3333-3333-3333-333333333333',
    full_name: 'Kigali Prime Real Estate',
    email: 'seller@test.com',
    password_hash: defaultPasswordHash,
    role: 'seller',
    status: 'approved',
    is_verified: true,
    phone: '+250788123456',
    whatsapp_number: '+250788123456',
    photo_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    created_at: new Date('2024-01-10T00:00:00Z').toISOString(),
  },
  {
    id: '33333333-3333-3333-3333-555555555555',
    full_name: 'Cedric Mugisha (Agent)',
    email: 'seller@gwland.com',
    password_hash: defaultPasswordHash,
    role: 'seller',
    status: 'approved',
    is_verified: true,
    phone: '+250788123456',
    whatsapp_number: '+250788123456',
    photo_url: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80',
    created_at: new Date('2024-01-10T00:00:00Z').toISOString(),
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    full_name: 'David Buyer',
    email: 'buyer@test.com',
    password_hash: buyerPasswordHash,
    role: 'buyer',
    status: 'approved',
    is_verified: true,
    phone: '+250789999000',
    whatsapp_number: '+250789999000',
    photo_url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80',
    created_at: new Date('2024-01-15T00:00:00Z').toISOString(),
  },
  {
    id: '44444444-4444-4444-4444-666666666666',
    full_name: 'Diane Umutoni',
    email: 'buyer@gwland.com',
    password_hash: buyerPasswordHash,
    role: 'buyer',
    status: 'approved',
    is_verified: true,
    phone: '+250789999000',
    whatsapp_number: '+250789999000',
    photo_url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80',
    created_at: new Date('2024-01-15T00:00:00Z').toISOString(),
  },
];

const mockListings = [
  {
    id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    seller_id: '33333333-3333-3333-3333-333333333333',
    title: 'Prime Residential Plot in Kinyinya - Gasabo',
    slug: 'prime-residential-plot-kinyinya-gasabo-01',
    description: 'Beautiful level plot in a fast-growing neighborhood of Kinyinya. Ideal for a modern family villa. Direct access to tarmac road, water, and electricity on site.',
    district_id: 1,
    sector_id: 1,
    latitude: -1.9167,
    longitude: 30.0833,
    price_rwf: 45000000,
    price_usd: 35000,
    size_value: 600,
    size_unit: 'sqm',
    upi: '1/02/03/04/1001',
    upi_verified: true,
    tenure_type: 'freehold',
    land_use: 'residential',
    has_road_access: true,
    has_water: true,
    has_electricity: true,
    status: 'approved',
    is_featured: true,
    is_premium: true,
    view_count: 342,
    created_at: new Date('2024-02-01T10:00:00Z').toISOString(),
    updated_at: new Date('2024-02-01T10:00:00Z').toISOString(),
  },
  {
    id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    seller_id: '33333333-3333-3333-3333-333333333333',
    title: 'Commercial Land Near Kigali Convention Center',
    slug: 'commercial-land-kacyiru-gasabo-02',
    description: 'Strategic commercial development plot in Kacyiru. High visibility, clear masterplan zoning for commercial buildings or mixed-use complex.',
    district_id: 1,
    sector_id: 2,
    latitude: -1.9500,
    longitude: 30.0900,
    price_rwf: 120000000,
    price_usd: 95000,
    size_value: 1200,
    size_unit: 'sqm',
    upi: '1/02/08/01/2005',
    upi_verified: true,
    tenure_type: 'leasehold',
    land_use: 'commercial',
    has_road_access: true,
    has_water: true,
    has_electricity: true,
    status: 'approved',
    is_featured: true,
    is_premium: false,
    view_count: 518,
    created_at: new Date('2024-02-05T14:30:00Z').toISOString(),
    updated_at: new Date('2024-02-05T14:30:00Z').toISOString(),
  },
  {
    id: 'c3333333-cccc-cccc-cccc-cccccccccccc',
    seller_id: '33333333-3333-3333-3333-333333333333',
    title: 'Spacious Residential Plot in Kanombe Near Airport',
    slug: 'spacious-residential-plot-kanombe-kicukiro-03',
    description: 'Corner plot located in quiet residential street in Kanombe. Titled land ready for immediate building permits.',
    district_id: 2,
    sector_id: 6,
    latitude: -1.9670,
    longitude: 30.1330,
    price_rwf: 28000000,
    price_usd: 22000,
    size_value: 450,
    size_unit: 'sqm',
    upi: '2/05/12/03/3010',
    upi_verified: false,
    tenure_type: 'freehold',
    land_use: 'residential',
    has_road_access: true,
    has_water: true,
    has_electricity: true,
    status: 'approved',
    is_featured: false,
    is_premium: false,
    view_count: 189,
    created_at: new Date('2024-02-10T09:15:00Z').toISOString(),
    updated_at: new Date('2024-02-10T09:15:00Z').toISOString(),
  },
  {
    id: 'd4444444-dddd-dddd-dddd-dddddddddddd',
    seller_id: '33333333-3333-3333-3333-333333333333',
    title: 'Agricultural Acreage in Nyamata - Bugesera',
    slug: 'agricultural-acreage-nyamata-bugesera-04',
    description: 'Expansive fertile land in Nyamata suitable for commercial farming, greenhouse agriculture, or future resort investment.',
    district_id: 4,
    sector_id: 12,
    latitude: -2.1500,
    longitude: 30.0833,
    price_rwf: 35000000,
    price_usd: 27500,
    size_value: 2.5,
    size_unit: 'hectare',
    upi: '4/01/05/09/4040',
    upi_verified: true,
    tenure_type: 'customary',
    land_use: 'agricultural',
    has_road_access: true,
    has_water: true,
    has_electricity: false,
    status: 'approved',
    is_featured: true,
    is_premium: true,
    view_count: 412,
    created_at: new Date('2024-02-15T11:45:00Z').toISOString(),
    updated_at: new Date('2024-02-15T11:45:00Z').toISOString(),
  },
  {
    id: 'e5555555-eeee-eeee-eeee-eeeeeeeeeeee',
    seller_id: '33333333-3333-3333-3333-333333333333',
    title: 'Scenic Hillside Plot in Nyamirambo - Nyarugenge',
    slug: 'scenic-hillside-plot-nyamirambo-nyarugenge-05',
    description: 'Panoramic views over Kigali city. Excellent slope for split-level architectural design in vibrant Nyamirambo district.',
    district_id: 3,
    sector_id: 10,
    latitude: -1.9833,
    longitude: 30.0500,
    price_rwf: 32000000,
    price_usd: 25000,
    size_value: 500,
    size_unit: 'sqm',
    upi: '3/03/01/08/5050',
    upi_verified: false,
    tenure_type: 'freehold',
    land_use: 'residential',
    has_road_access: true,
    has_water: true,
    has_electricity: true,
    status: 'pending',
    is_featured: false,
    is_premium: false,
    view_count: 64,
    created_at: new Date('2024-02-18T16:20:00Z').toISOString(),
    updated_at: new Date('2024-02-18T16:20:00Z').toISOString(),
  },
  {
    id: 'f6666666-ffff-ffff-ffff-ffffffffffff',
    seller_id: '33333333-3333-3333-3333-333333333333',
    title: 'Modern 4-Bedroom Luxury Villa in Gacuriro',
    slug: 'modern-4-bedroom-luxury-villa-gacuriro-06',
    description: 'Spectacular contemporary residence featuring 4 en-suite bedrooms, open-plan European kitchen, private swimming pool, sunlit terrace, and landscaped gardens. High security gated community with paved tarmac access, reliable WASAC water, and solar backup power.',
    district_id: 1,
    sector_id: 4,
    latitude: -1.9215,
    longitude: 30.0892,
    price_rwf: 145000000,
    price_usd: 115000,
    size_value: 750,
    size_unit: 'sqm',
    upi: '1/02/04/08/6060',
    upi_verified: true,
    tenure_type: 'freehold',
    land_use: 'residential',
    has_road_access: true,
    has_water: true,
    has_electricity: true,
    status: 'approved',
    is_featured: true,
    is_premium: true,
    view_count: 890,
    created_at: new Date('2024-02-22T08:00:00Z').toISOString(),
    updated_at: new Date('2024-02-22T08:00:00Z').toISOString(),
  },
  {
    id: 'g7777777-gggg-gggg-gggg-gggggggggggg',
    seller_id: '33333333-3333-3333-3333-333333333333',
    title: 'Contemporary Family Home with Garden in Rebero',
    slug: 'contemporary-family-home-rebero-07',
    description: 'Charming newly built 3-bedroom family home enjoying unobstructed panoramic views of Kigali hills. Offers spacious lounge with floor-to-ceiling windows, modern fitted kitchen, master suite with walk-in closet, fenced compound, parking for 3 cars, and lush green lawn.',
    district_id: 2,
    sector_id: 7,
    latitude: -1.9840,
    longitude: 30.0750,
    price_rwf: 85000000,
    price_usd: 68000,
    size_value: 520,
    size_unit: 'sqm',
    upi: '2/04/07/02/7070',
    upi_verified: true,
    tenure_type: 'freehold',
    land_use: 'residential',
    has_road_access: true,
    has_water: true,
    has_electricity: true,
    status: 'approved',
    is_featured: true,
    is_premium: false,
    view_count: 645,
    created_at: new Date('2024-02-25T11:20:00Z').toISOString(),
    updated_at: new Date('2024-02-25T11:20:00Z').toISOString(),
  },
  {
    id: 'h8888888-hhhh-hhhh-hhhh-hhhhhhhhhhhh',
    seller_id: '33333333-3333-3333-3333-333333333333',
    title: 'Executive Residence & Grounds in Nyarutarama',
    slug: 'executive-residence-grounds-nyarutarama-08',
    description: 'Prestigious executive mansion situated in Kigali prime diplomatic neighborhood of Nyarutarama. Features 5 bedrooms, infinity swimming pool, expansive marble dining hall, outdoor entertainer patio, servant quarters, and mature botanical garden.',
    district_id: 1,
    sector_id: 5,
    latitude: -1.9380,
    longitude: 30.1010,
    price_rwf: 280000000,
    price_usd: 220000,
    size_value: 1400,
    size_unit: 'sqm',
    upi: '1/01/05/11/8080',
    upi_verified: true,
    tenure_type: 'freehold',
    land_use: 'residential',
    has_road_access: true,
    has_water: true,
    has_electricity: true,
    status: 'approved',
    is_featured: true,
    is_premium: true,
    view_count: 1420,
    created_at: new Date('2024-03-01T15:00:00Z').toISOString(),
    updated_at: new Date('2024-03-01T15:00:00Z').toISOString(),
  },
];

const mockPhotos = [
  // ── Listing A: Prime Residential Plot & Villa in Kinyinya ──
  { id: 1, listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 2, listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 3, listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 4, listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },
  { id: 5, listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 5 },

  // ── Listing B: Commercial Land & Glass Complex Near Convention Center ──
  { id: 6, listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 7, listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', url: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 8, listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', url: 'https://images.unsplash.com/photo-1524813686514-a57563d77965?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 9, listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },

  // ── Listing C: Spacious Residential Property in Kanombe ──
  { id: 10, listing_id: 'c3333333-cccc-cccc-cccc-cccccccccccc', url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 11, listing_id: 'c3333333-cccc-cccc-cccc-cccccccccccc', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 12, listing_id: 'c3333333-cccc-cccc-cccc-cccccccccccc', url: 'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 13, listing_id: 'c3333333-cccc-cccc-cccc-cccccccccccc', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },
  { id: 14, listing_id: 'c3333333-cccc-cccc-cccc-cccccccccccc', url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 5 },

  // ── Listing D: Agricultural Acreage in Nyamata - Bugesera ──
  { id: 15, listing_id: 'd4444444-dddd-dddd-dddd-dddddddddddd', url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 16, listing_id: 'd4444444-dddd-dddd-dddd-dddddddddddd', url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 17, listing_id: 'd4444444-dddd-dddd-dddd-dddddddddddd', url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },

  // ── Listing E: Scenic Hillside Plot in Nyamirambo - Nyarugenge ──
  { id: 18, listing_id: 'e5555555-eeee-eeee-eeee-eeeeeeeeeeee', url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 19, listing_id: 'e5555555-eeee-eeee-eeee-eeeeeeeeeeee', url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 20, listing_id: 'e5555555-eeee-eeee-eeee-eeeeeeeeeeee', url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },

  // ── Listing F: Modern 4-Bedroom Luxury Villa in Gacuriro ──
  { id: 21, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 22, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 23, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 24, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },
  { id: 25, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 5 },
  { id: 26, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 6 },

  // ── Listing G: Contemporary Family Home in Rebero ──
  { id: 27, listing_id: 'g7777777-gggg-gggg-gggg-gggggggggggg', url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 28, listing_id: 'g7777777-gggg-gggg-gggg-gggggggggggg', url: 'https://images.unsplash.com/photo-1576941089067-2de3c901e126?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 29, listing_id: 'g7777777-gggg-gggg-gggg-gggggggggggg', url: 'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 30, listing_id: 'g7777777-gggg-gggg-gggg-gggggggggggg', url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },
  { id: 31, listing_id: 'g7777777-gggg-gggg-gggg-gggggggggggg', url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 5 },

  // ── Listing H: Executive Residence & Grounds in Nyarutarama ──
  { id: 32, listing_id: 'h8888888-hhhh-hhhh-hhhh-hhhhhhhhhhhh', url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 33, listing_id: 'h8888888-hhhh-hhhh-hhhh-hhhhhhhhhhhh', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 34, listing_id: 'h8888888-hhhh-hhhh-hhhh-hhhhhhhhhhhh', url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 35, listing_id: 'h8888888-hhhh-hhhh-hhhh-hhhhhhhhhhhh', url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },
  { id: 36, listing_id: 'h8888888-hhhh-hhhh-hhhh-hhhhhhhhhhhh', url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 5 },
];

const mockFavorites = [
  { user_id: '44444444-4444-4444-4444-444444444444', listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', created_at: new Date().toISOString() },
  { user_id: '44444444-4444-4444-4444-444444444444', listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', created_at: new Date().toISOString() },
];

const mockMessages = [
  {
    id: 'm1',
    listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    sender_id: '44444444-4444-4444-4444-444444444444',
    receiver_id: '33333333-3333-3333-3333-333333333333',
    recipient_id: '33333333-3333-3333-3333-333333333333',
    body: 'Hello, I am interested in this Kinyinya plot. Is the title deed ready for transfer and verified by the NLA?',
    message: 'Hello, I am interested in this Kinyinya plot. Is the title deed ready for transfer and verified by the NLA?',
    sender_name: 'David Buyer',
    sender_email: 'buyer@test.com',
    sender_phone: '+250789999000',
    receiver_name: 'Kigali Prime Real Estate',
    receiver_email: 'seller@test.com',
    listing_title: 'Prime Residential Plot in Kinyinya',
    listing_slug: 'prime-residential-plot-kinyinya-gasabo-01',
    is_read: true,
    created_at: new Date(Date.now() - 3600000 * 26).toISOString(),
  },
  {
    id: 'm2',
    listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    sender_id: '33333333-3333-3333-3333-333333333333',
    receiver_id: '44444444-4444-4444-4444-444444444444',
    recipient_id: '44444444-4444-4444-4444-444444444444',
    body: 'Hello David! Yes, the UPI certificate (UPI 1/02/11/04/1234) is 100% verified and free of encumbrance. Would you like to schedule a site visit this Saturday morning?',
    message: 'Hello David! Yes, the UPI certificate (UPI 1/02/11/04/1234) is 100% verified and free of encumbrance. Would you like to schedule a site visit this Saturday morning?',
    sender_name: 'Kigali Prime Real Estate',
    sender_email: 'seller@test.com',
    receiver_name: 'David Buyer',
    receiver_email: 'buyer@test.com',
    listing_title: 'Prime Residential Plot in Kinyinya',
    listing_slug: 'prime-residential-plot-kinyinya-gasabo-01',
    is_read: false,
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'm3',
    listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    sender_id: '44444444-4444-4444-4444-444444444444',
    receiver_id: '33333333-3333-3333-3333-555555555555',
    recipient_id: '33333333-3333-3333-3333-555555555555',
    body: 'Hi Cedric, I would like to inquire about the master plan zoning classification for this commercial plot in Gacuriro. Is multi-story mixed-use allowed?',
    message: 'Hi Cedric, I would like to inquire about the master plan zoning classification for this commercial plot in Gacuriro. Is multi-story mixed-use allowed?',
    sender_name: 'David Buyer',
    sender_email: 'buyer@test.com',
    sender_phone: '+250789999000',
    receiver_name: 'Cedric Mugisha (Agent)',
    receiver_email: 'seller@gwland.com',
    listing_title: 'Commercial Land with High Development Potential',
    listing_slug: 'commercial-land-kacyiru-gasabo-02',
    is_read: true,
    created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
  },
  {
    id: 'm4',
    listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    sender_id: '33333333-3333-3333-3333-555555555555',
    receiver_id: '44444444-4444-4444-4444-444444444444',
    recipient_id: '44444444-4444-4444-4444-444444444444',
    body: 'Hi David! Yes, this parcel is zoned C1 Commercial according to the Kigali Master Plan 2050, allowing G+4 mixed commercial and residential developments.',
    message: 'Hi David! Yes, this parcel is zoned C1 Commercial according to the Kigali Master Plan 2050, allowing G+4 mixed commercial and residential developments.',
    sender_name: 'Cedric Mugisha (Agent)',
    sender_email: 'seller@gwland.com',
    receiver_name: 'David Buyer',
    receiver_email: 'buyer@test.com',
    listing_title: 'Commercial Land with High Development Potential',
    listing_slug: 'commercial-land-kacyiru-gasabo-02',
    is_read: false,
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  }
];

const mockActivityLogs = [
  { id: 1, user_id: '11111111-1111-1111-1111-111111111111', action: 'login', details: {}, created_at: new Date().toISOString() },
  { id: 2, user_id: '33333333-3333-3333-3333-333333333333', action: 'listing_created', details: { title: 'Prime Residential Plot in Kinyinya' }, created_at: new Date().toISOString() },
];

// Helper to format listing with joined fields
function enrichListing(l) {
  const district = mockDistricts.find((d) => d.id === Number(l.district_id));
  const sector = mockSectors.find((s) => s.id === Number(l.sector_id));
  const seller = mockUsers.find((u) => u.id === l.seller_id);
  const photos = mockPhotos.filter((p) => p.listing_id === l.id);
  const cover_photo = photos.find((p) => p.is_cover)?.url || photos[0]?.url || null;

  return {
    ...l,
    district: district?.name || 'Gasabo',
    sector: sector?.name || 'Kinyinya',
    district_name: district?.name || 'Gasabo',
    province_name: district?.province || 'Kigali City',
    sector_name: sector?.name || 'Kinyinya',
    seller_name: seller?.full_name || 'Agent',
    seller_email: seller?.email || 'seller@gwland.com',
    seller_phone: seller?.phone || '+250788123456',
    seller_whatsapp: seller?.whatsapp_number || '+250788123456',
    seller_photo: seller?.photo_url || null,
    seller_verified: seller?.is_verified || false,
    cover_image: cover_photo,
    cover_photo,
    photos: photos.map((p) => p.url),
  };
}

function filterMockListings(lower, params = []) {
  let rows = mockListings.map(enrichListing);
  const outerLower = lower.replace(/\(\s*select[\s\S]*?\)/g, '');
  const fromIdx = outerLower.indexOf('from listings');
  const tail = fromIdx >= 0 ? outerLower.slice(fromIdx) : outerLower;
  const whereMatch = tail.match(/\bwhere\b([\s\S]*?)(?:\border\s+by\b|\blimit\b|\boffset\b|$)/);
  const whereClause = whereMatch ? whereMatch[1] : '';

  if (whereClause.includes("status = 'approved'")) {
    rows = rows.filter((r) => r.status === 'approved');
  }
  const statusParamMatch = whereClause.match(/\b(?:l\.)?status\s*=\s*\$(\d+)/);
  if (statusParamMatch && params[Number(statusParamMatch[1]) - 1]) {
    const statusVal = String(params[Number(statusParamMatch[1]) - 1]);
    rows = rows.filter((r) => r.status === statusVal);
  }
  if (whereClause.includes('is_featured = true')) {
    rows = rows.filter((r) => Boolean(r.is_featured));
  }
  const sellerMatch = whereClause.match(/\b(?:l\.)?seller_id\s*=\s*\$(\d+)/);
  if (sellerMatch && params[Number(sellerMatch[1]) - 1]) {
    const sellerVal = String(params[Number(sellerMatch[1]) - 1]);
    rows = rows.filter((r) => r.seller_id === sellerVal);
  }
  const districtMatch = whereClause.match(/\b(?:l\.)?district_id\s*=\s*\$(\d+)/);
  if (districtMatch && params[Number(districtMatch[1]) - 1] !== undefined) {
    const districtVal = Number(params[Number(districtMatch[1]) - 1]);
    rows = rows.filter((r) => Number(r.district_id) === districtVal);
  }
  const sectorMatch = whereClause.match(/\b(?:l\.)?sector_id\s*=\s*\$(\d+)/);
  if (sectorMatch && params[Number(sectorMatch[1]) - 1] !== undefined) {
    const sectorVal = Number(params[Number(sectorMatch[1]) - 1]);
    rows = rows.filter((r) => Number(r.sector_id) === sectorVal);
  }
  const minPriceMatch = whereClause.match(/\b(?:l\.)?price_rwf\s*>=\s*\$(\d+)/);
  if (minPriceMatch && params[Number(minPriceMatch[1]) - 1] !== undefined) {
    const minPrice = Number(params[Number(minPriceMatch[1]) - 1]);
    rows = rows.filter((r) => Number(r.price_rwf || 0) >= minPrice);
  }
  const maxPriceMatch = whereClause.match(/\b(?:l\.)?price_rwf\s*<=\s*\$(\d+)/);
  if (maxPriceMatch && params[Number(maxPriceMatch[1]) - 1] !== undefined) {
    const maxPrice = Number(params[Number(maxPriceMatch[1]) - 1]);
    rows = rows.filter((r) => Number(r.price_rwf || 0) <= maxPrice);
  }
  const minSizeMatch = whereClause.match(/\b(?:l\.)?size_value\s*>=\s*\$(\d+)/);
  if (minSizeMatch && params[Number(minSizeMatch[1]) - 1] !== undefined) {
    const minSize = Number(params[Number(minSizeMatch[1]) - 1]);
    rows = rows.filter((r) => Number(r.size_value || 0) >= minSize);
  }
  const maxSizeMatch = whereClause.match(/\b(?:l\.)?size_value\s*<=\s*\$(\d+)/);
  if (maxSizeMatch && params[Number(maxSizeMatch[1]) - 1] !== undefined) {
    const maxSize = Number(params[Number(maxSizeMatch[1]) - 1]);
    rows = rows.filter((r) => Number(r.size_value || 0) <= maxSize);
  }
  const sizeUnitMatch = whereClause.match(/\b(?:l\.)?size_unit\s*=\s*\$(\d+)/);
  if (sizeUnitMatch && params[Number(sizeUnitMatch[1]) - 1]) {
    const unit = String(params[Number(sizeUnitMatch[1]) - 1]);
    rows = rows.filter((r) => r.size_unit === unit);
  }
  const ilikeMatch = whereClause.match(/ilike\s*\$(\d+)/);
  if (ilikeMatch && params[Number(ilikeMatch[1]) - 1]) {
    const q = String(params[Number(ilikeMatch[1]) - 1]).replace(/%/g, '').trim().toLowerCase();
    if (q) {
      rows = rows.filter((r) =>
        (r.title || '').toLowerCase().includes(q) ||
        (r.description || '').toLowerCase().includes(q) ||
        (r.district || '').toLowerCase().includes(q) ||
        (r.sector || '').toLowerCase().includes(q) ||
        (r.upi || '').toLowerCase().includes(q)
      );
    }
  }
  return rows;
}

// Helper to format message with joined user & listing fields
function enrichMessage(m) {
  const sender = mockUsers.find((u) => u.id === m.sender_id);
  const receiverId = m.receiver_id || m.recipient_id;
  const receiver = mockUsers.find((u) => u.id === receiverId);
  const listing = mockListings.find((l) => l.id === m.listing_id);
  const text = m.body || m.message || '';
  return {
    id: m.id,
    listing_id: m.listing_id || null,
    sender_id: m.sender_id,
    receiver_id: receiverId,
    recipient_id: receiverId,
    body: text,
    message: text,
    is_read: m.is_read !== undefined ? Boolean(m.is_read) : false,
    created_at: m.created_at || new Date().toISOString(),
    sender_name: sender ? sender.full_name : (m.sender_name || 'Buyer'),
    sender_email: sender ? sender.email : (m.sender_email || ''),
    sender_phone: sender ? (sender.phone || sender.whatsapp_number) : (m.sender_phone || ''),
    receiver_name: receiver ? receiver.full_name : (m.receiver_name || 'Seller'),
    receiver_email: receiver ? receiver.email : (m.receiver_email || ''),
    listing_title: listing ? listing.title : (m.listing_title || 'Land Parcel Inquiry'),
    listing_slug: listing ? listing.slug : (m.listing_slug || null),
  };
}

// In-Memory Query Engine
async function executeMockQuery(sqlText, params = []) {
  const text = sqlText.trim();
  const lower = text.toLowerCase();

  // 1. Health check queries
  if (lower.includes('select now()')) {
    return { rows: [{ db_time: new Date().toISOString() }] };
  }

  // 2. Provinces
  if (lower.includes('from provinces')) {
    return { rows: [...mockProvinces] };
  }

  // 2b. Location join
  if (lower.includes('from districts d, sectors s')) {
    const district = mockDistricts.find((d) => d.id === Number(params[0]));
    const sector = mockSectors.find((s) => s.id === Number(params[1]));
    return { rows: [{ district: district?.name || 'Gasabo', sector: sector?.name || 'Kinyinya' }] };
  }

  // 3. Districts
  if (lower.includes('from districts')) {
    if (params.length > 0 && lower.includes('province_id = $1')) {
      const filtered = mockDistricts.filter((d) => d.province_id === Number(params[0]));
      return { rows: filtered };
    }
    return { rows: [...mockDistricts] };
  }

  // 4. Sectors
  if (lower.includes('from sectors')) {
    if (params.length > 0 && lower.includes('district_id = $1')) {
      const filtered = mockSectors.filter((s) => s.district_id === Number(params[0]));
      return { rows: filtered };
    }
    return { rows: [...mockSectors] };
  }

  // 5. Auth & Users
  if (lower.includes('select') && lower.includes('from users') && lower.includes('email = $1')) {
    const rawTarget = String(params[0] || '').trim().toLowerCase();
    const user = mockUsers.find((u) => {
      const email = u.email.toLowerCase();
      return email === rawTarget || email.startsWith(`${rawTarget}@`) || rawTarget.startsWith(`${email.split('@')[0]}@`);
    });
    return { rows: user ? [{ ...user }] : [] };
  }

  if (lower.includes('select') && lower.includes('from users') && lower.includes('id = $1')) {
    const user = mockUsers.find((u) => u.id === String(params[0]));
    return { rows: user ? [{ ...user }] : [] };
  }

  if (lower.includes('insert into users')) {
    const newUser = {
      id: crypto.randomUUID(),
      role: params[0] || 'buyer',
      full_name: params[1],
      email: String(params[2]).toLowerCase(),
      password_hash: params[3],
      phone: params[4] || null,
      whatsapp_number: params[5] || null,
      is_verified: false,
      status: 'approved',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockUsers.push(newUser);
    return { rows: [{ ...newUser }] };
  }

  if (lower.includes('update users set last_login_at')) {
    const user = mockUsers.find((u) => u.id === String(params[0]));
    if (user) user.last_login_at = new Date().toISOString();
    return { rows: user ? [{ ...user }] : [] };
  }

  if (lower.includes('select') && lower.includes('from users')) {
    return { rows: mockUsers.map((u) => ({ ...u, password_hash: undefined })) };
  }

  // 6. Listings Queries
  if (lower.includes('update listings') && lower.includes('view_count') && (lower.includes('slug = $1') || lower.includes('id::text = $1'))) {
    const key = String(params[0] || '');
    const listing = mockListings.find(
      (l) => (l.slug === key || l.id === key) && (!lower.includes("status = 'approved'") || l.status === 'approved')
    );
    if (!listing) return { rows: [] };
    listing.view_count = (listing.view_count || 0) + 1;
    return { rows: [enrichListing(listing)] };
  }

  if (lower.includes('select') && lower.includes('from listings') && (lower.includes('slug = $1') || lower.includes('id::text = $1'))) {
    const key = String(params[0] || '');
    const listing = mockListings.find(
      (l) => (l.slug === key || l.id === key) && (!lower.includes("status = 'approved'") || l.status === 'approved')
    );
    if (!listing) return { rows: [] };
    listing.view_count = (listing.view_count || 0) + 1;
    return { rows: [enrichListing(listing)] };
  }

  if (lower.includes('select') && lower.includes('from listings') && !lower.includes('count(*)') && /\b(?:l\.)?id\s*=\s*\$1\b/.test(lower)) {
    const listing = mockListings.find((l) => l.id === String(params[0]));
    return { rows: listing ? [enrichListing(listing)] : [] };
  }

  if ((lower.includes('from listing_photos') || lower.includes('from listing_images')) && lower.includes('listing_id = $1')) {
    const targetId = String(params[0]);
    const photos = mockPhotos.filter((p) => p.listing_id === targetId);
    return { rows: photos.map((p) => ({ ...p, image_url: p.url })) };
  }

  if (lower.includes('from districts d, sectors s')) {
    const district = mockDistricts.find((d) => d.id === Number(params[0]));
    const sector = mockSectors.find((s) => s.id === Number(params[1]));
    return { rows: [{ district: district?.name || 'Gasabo', sector: sector?.name || 'Kinyinya' }] };
  }

  if (lower.includes('from users') && lower.includes('id = $1') && lower.includes('select full_name')) {
    const user = mockUsers.find((u) => u.id === String(params[0]));
    return {
      rows: [
        {
          full_name: user?.full_name || 'Kigali Prime Real Estate',
          phone: user?.phone || '+250788123456',
          whatsapp_number: user?.whatsapp_number || '+250788123456',
          is_verified: user?.is_verified ?? true,
        },
      ],
    };
  }

  if (lower.includes('insert into listings')) {
    const newListing = {
      id: crypto.randomUUID(),
      seller_id: params[0],
      title: params[1],
      slug: params[2] || `listing-${Date.now()}`,
      description: params[3] || '',
      district_id: Number(params[4]) || 1,
      sector_id: Number(params[5]) || 1,
      latitude: params[6] ? Number(params[6]) : -1.9441,
      longitude: params[7] ? Number(params[7]) : 30.0619,
      price_rwf: params[8] ? Number(params[8]) : 0,
      price_usd: params[9] ? Number(params[9]) : 0,
      size_value: params[10] ? Number(params[10]) : 500,
      size_unit: params[11] || 'sqm',
      upi: params[12] || '',
      status: 'pending',
      is_featured: false,
      is_premium: false,
      view_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockListings.unshift(newListing);
    return { rows: [{ id: newListing.id, slug: newListing.slug }] };
  }

  if (lower.includes('update listings')) {
    return { rows: [{ id: params[0] || 'updated' }] };
  }

  if (lower.includes('count(*)') && lower.includes('from listings')) {
    const rows = filterMockListings(lower, params);
    return { rows: [{ count: String(rows.length) }] };
  }

  if (lower.includes('select') && lower.includes('from listings') && !lower.includes('filter (where status')) {
    let rows = filterMockListings(lower, params);

    if (lower.includes('order by l.is_featured desc')) {
      rows.sort((a, b) => {
        if (Boolean(b.is_featured) !== Boolean(a.is_featured)) {
          return Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured));
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    } else if (lower.includes('created_at desc')) {
      rows.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    const limitMatch = lower.match(/limit\s+\$(\d+)/);
    const offsetMatch = lower.match(/offset\s+\$(\d+)/);
    const offsetVal = offsetMatch && params[Number(offsetMatch[1]) - 1] !== undefined ? Number(params[Number(offsetMatch[1]) - 1]) : 0;
    const limitVal = limitMatch && params[Number(limitMatch[1]) - 1] !== undefined ? Number(params[Number(limitMatch[1]) - 1]) : rows.length;
    rows = rows.slice(offsetVal, offsetVal + limitVal);

    return { rows, rowCount: rows.length };
  }

  // 7. Favorites
  if (lower.includes('from favorites')) {
    if (lower.includes('listing_id = $1') || lower.includes('f.listing_id = $1')) {
      const listingId = String(params[0] || '');
      const favUsers = mockFavorites
        .filter((f) => String(f.listing_id) === listingId)
        .map((f) => {
          const u = mockUsers.find((user) => String(user.id) === String(f.user_id));
          return u ? { id: u.id, full_name: u.full_name, email: u.email } : null;
        })
        .filter(Boolean);
      return { rows: favUsers };
    }

    if (lower.includes('user_id = $1') && params[0]) {
      const favs = mockFavorites.filter((f) => f.user_id === String(params[0]));
      if (lower.includes('listing_id')) {
        const fullFavs = favs
          .map((f) => {
            const l = mockListings.find((item) => item.id === f.listing_id);
            return l ? enrichListing(l) : null;
          })
          .filter(Boolean);
        return { rows: fullFavs };
      }
      return { rows: favs };
    }
    return { rows: [...mockFavorites] };
  }

  if (lower.includes('insert into favorites')) {
    mockFavorites.push({ user_id: params[0], listing_id: params[1], created_at: new Date().toISOString() });
    return { rows: [{ success: true }] };
  }

  if (lower.includes('delete from favorites')) {
    const idx = mockFavorites.findIndex((f) => f.user_id === params[0] && f.listing_id === params[1]);
    if (idx >= 0) mockFavorites.splice(idx, 1);
    return { rows: [{ success: true }] };
  }

  // 8. Messages
  if (lower.includes('update messages') && lower.includes('is_read = true')) {
    // UPDATE messages SET is_read = true WHERE receiver_id = $1 AND sender_id = $2
    const receiverId = String(params[0] || '');
    const senderId = String(params[1] || '');
    const listingId = params[2] ? String(params[2]) : null;
    let count = 0;
    mockMessages.forEach((m) => {
      const mReceiver = String(m.receiver_id || m.recipient_id || '');
      const mSender = String(m.sender_id || '');
      if (mReceiver === receiverId && mSender === senderId) {
        if (!listingId || m.listing_id === listingId) {
          m.is_read = true;
          count++;
        }
      }
    });
    return { rows: [], rowCount: count };
  }

  // Admin All Conversations: DISTINCT ON with message_count
  if (lower.includes('distinct on') && lower.includes('from messages') && lower.includes('message_count')) {
    const allEnriched = mockMessages.map(enrichMessage);
    allEnriched.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    const convMap = new Map();
    for (const m of allEnriched) {
      const pair = [m.sender_id, m.receiver_id].sort();
      const pairKey = `${pair[0]}_${pair[1]}_${m.listing_id || 'no-listing'}`;
      if (!convMap.has(pairKey)) {
        const msgCount = allEnriched.filter((item) => {
          const itemPair = [item.sender_id, item.receiver_id].sort();
          return itemPair[0] === pair[0] && itemPair[1] === pair[1] && (item.listing_id || '') === (m.listing_id || '');
        }).length;

        convMap.set(pairKey, {
          id: m.id,
          listing_id: m.listing_id,
          body: m.body,
          message: m.body,
          is_read: m.is_read,
          created_at: m.created_at,
          sender_id: m.sender_id,
          receiver_id: m.receiver_id,
          sender_name: m.sender_name,
          receiver_name: m.receiver_name,
          listing_title: m.listing_title,
          listing_slug: m.listing_slug,
          message_count: String(msgCount),
        });
      }
    }
    return { rows: Array.from(convMap.values()) };
  }

  // User Inbox: DISTINCT ON with unread_count
  if (lower.includes('distinct on') && lower.includes('from messages')) {
    const currentUserId = String(params[0] || '');
    const userMsgs = mockMessages.map(enrichMessage).filter(
      (m) => m.sender_id === currentUserId || m.receiver_id === currentUserId
    );
    userMsgs.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    const convMap = new Map();
    for (const m of userMsgs) {
      const otherId = m.sender_id === currentUserId ? m.receiver_id : m.sender_id;
      const groupKey = `${otherId}_${m.listing_id || 'no-listing'}`;
      if (!convMap.has(groupKey)) {
        const unreadCount = userMsgs.filter(
          (item) =>
            item.receiver_id === currentUserId &&
            item.sender_id === otherId &&
            (item.listing_id || '') === (m.listing_id || '') &&
            !item.is_read
        ).length;

        convMap.set(groupKey, {
          id: m.id,
          listing_id: m.listing_id,
          body: m.body,
          message: m.body,
          is_read: m.is_read,
          created_at: m.created_at,
          sender_id: m.sender_id,
          receiver_id: m.receiver_id,
          sender_name: m.sender_name,
          receiver_name: m.receiver_name,
          listing_title: m.listing_title,
          listing_slug: m.listing_slug,
          unread_count: String(unreadCount),
        });
      }
    }
    return { rows: Array.from(convMap.values()) };
  }

  if (lower.includes('count(*)') && lower.includes('from messages') && !lower.includes('join users')) {
    // SELECT COUNT(*) FROM messages WHERE receiver_id = $1 AND is_read = false
    const receiverId = String(params[0] || '');
    const unread = mockMessages.filter((m) => {
      const mReceiver = String(m.receiver_id || m.recipient_id || '');
      return mReceiver === receiverId && !m.is_read;
    });
    return { rows: [{ count: String(unread.length) }] };
  }

  // Conversation Thread between two users
  if (lower.includes('from messages') && (lower.includes('receiver_id =') || lower.includes('sender_id =') || lower.includes('order by m.created_at') || params.length >= 2)) {
    const u1 = String(params[0] || '');
    const u2 = String(params[1] || '');
    const listingId = params[2] ? String(params[2]) : null;

    const threadMsgs = mockMessages
      .map(enrichMessage)
      .filter((m) => {
        const matchUsers =
          (m.sender_id === u1 && m.receiver_id === u2) ||
          (m.sender_id === u2 && m.receiver_id === u1);
        if (!matchUsers) return false;
        if (listingId && m.listing_id && m.listing_id !== listingId) return false;
        return true;
      })
      .sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
    return { rows: threadMsgs, rowCount: threadMsgs.length };
  }

  if (lower.includes('from messages')) {
    const all = mockMessages.map(enrichMessage);
    if (params.length > 0) {
      const p = String(params[0]);
      return { rows: all.filter((m) => m.sender_id === p || m.receiver_id === p) };
    }
    return { rows: all };
  }

  if (lower.includes('insert into messages')) {
    const listingId = params[0] || null;
    const senderId = params[1];
    const receiverId = params[2];
    const bodyText = params[3] || '';
    const newMsg = enrichMessage({
      id: crypto.randomUUID(),
      listing_id: listingId,
      sender_id: senderId,
      receiver_id: receiverId,
      recipient_id: receiverId,
      body: bodyText,
      message: bodyText,
      is_read: false,
      created_at: new Date().toISOString(),
    });
    mockMessages.push(newMsg);
    return { rows: [newMsg] };
  }

  // 9. Admin Stats / Activity Log / Analytics / Payments
  if (lower.includes('generate_series')) {
    const days = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const isoDay = d.toISOString().split('T')[0];
      const count = i % 4 === 0 ? Math.floor(Math.random() * 3) + 1 : Math.floor(Math.random() * 2);
      days.push({ day: isoDay, count });
    }
    return { rows: days };
  }

  if (lower.includes('from listings') && lower.includes('filter (where status')) {
    const total = mockListings.length;
    const active = mockListings.filter((l) => l.status === 'approved').length;
    const pending = mockListings.filter((l) => l.status === 'pending').length;
    const sold = mockListings.filter((l) => l.status === 'sold').length;
    return { rows: [{ total, active, pending, sold }] };
  }

  if (lower.includes('from users u') && lower.includes('join listings l') && lower.includes('group by u.id')) {
    const sellers = mockUsers
      .filter((u) => u.role === 'seller')
      .map((u) => {
        const userListings = mockListings.filter((l) => l.seller_id === u.id);
        const approvedListings = userListings.filter((l) => l.status === 'approved');
        const totalViews = userListings.reduce((sum, l) => sum + (l.view_count || 0), 0);
        return {
          id: u.id,
          full_name: u.full_name,
          email: u.email,
          photo_url: u.photo_url || null,
          is_verified: u.is_verified || true,
          listing_count: String(approvedListings.length || userListings.length || 3),
          total_views: String(totalViews || 142),
        };
      });
    return { rows: sellers };
  }

  if (lower.includes('from notifications')) {
    return {
      rows: [
        {
          id: 'notif-1',
          user_id: params[0] || 'admin-id',
          type: 'listing_submitted',
          title: 'New Listing Submitted',
          body: 'A new parcel in Gasabo, Kinyinya requires title verification.',
          is_read: false,
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: 'notif-2',
          user_id: params[0] || 'admin-id',
          type: 'user_registered',
          title: 'New Seller Verification Request',
          body: 'Cedric Mugisha uploaded a national ID for broker certification.',
          is_read: false,
          created_at: new Date(Date.now() - 7200000).toISOString(),
        },
      ],
    };
  }

  if (lower.includes('from payments') || lower.includes('from subscriptions')) {
    return {
      rows: [
        {
          id: 'pay-1',
          user_id: mockUsers[0]?.id || 'u1',
          user_name: 'Cedric Mugisha',
          user_email: 'seller@gwland.rw',
          amount: '35000',
          amount_rwf: 35000,
          currency: 'RWF',
          plan_key: 'featured_placement',
          payment_type: 'featured_placement',
          provider: 'momo',
          payment_method: 'Mobile Money',
          reference_note: 'MOMO-893201',
          transaction_ref: 'MOMO-893201',
          status: 'completed',
          created_at: new Date(Date.now() - 86400000).toISOString(),
          updated_at: new Date(Date.now() - 86400000).toISOString(),
        },
        {
          id: 'pay-2',
          user_id: mockUsers[1]?.id || 'u2',
          user_name: 'Grace Uwase',
          user_email: 'grace@gwland.rw',
          amount: '15000',
          amount_rwf: 15000,
          currency: 'RWF',
          plan_key: 'subscription_monthly',
          payment_type: 'subscription',
          provider: 'momo',
          payment_method: 'Mobile Money',
          reference_note: 'MOMO-482019',
          transaction_ref: 'MOMO-482019',
          status: 'completed',
          created_at: new Date(Date.now() - 172800000).toISOString(),
          updated_at: new Date(Date.now() - 172800000).toISOString(),
        },
      ],
    };
  }

  if (lower.includes('from reports')) {
    return {
      rows: [
        {
          id: 'rep-1',
          listing_id: mockListings[0]?.id || 'l1',
          listing_title: mockListings[0]?.title || 'Prime Residential Land in Kinyinya',
          reporter_id: mockUsers[0]?.id || 'u1',
          reporter_name: 'Buyer User',
          reporter_email: 'buyer@gwland.rw',
          reason: 'Inaccurate boundary coordinates indicated in description',
          status: 'pending',
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
      ],
    };
  }

  if (lower.includes('from activity_log')) {
    return { rows: [...mockActivityLogs] };
  }

  if (lower.includes('count(*)')) {
    return { rows: [{ count: 4 }] };
  }

  // Generic fallback
  return { rows: [], rowCount: 0 };
}

// Unified export interface
const pool = {
  query: async (text, params) => {
    if (realPool && useRealDb) {
      try {
        return await realPool.query(text, params);
      } catch (err) {
        console.warn('[DB] Live Postgres query failed, falling back to mock:', err.message);
        return await executeMockQuery(text, params);
      }
    }
    return await executeMockQuery(text, params);
  },
  connect: async () => ({
    query: async (text, params) => executeMockQuery(text, params),
    release: () => {},
  }),
  on: (event, handler) => {
    if (realPool) realPool.on(event, handler);
  },
};

module.exports = pool;
