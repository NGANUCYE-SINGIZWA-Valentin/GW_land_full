// server/config/db.js
// Provides PostgreSQL pool with stateful in-memory fallback when Postgres is offline or not yet initialized.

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
            database: process.env.DB_NAME || 'gw_land_db',
            user: process.env.DB_USER || 'postgres',
            password: process.env.DB_PASSWORD || '',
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

const dbReadyPromise = (async () => {
  if (!realPool) return false;
  try {
    const check = await realPool.query(`SELECT to_regclass('public.users') AS tbl`);
    if (check.rows[0]?.tbl) {
      useRealDb = true;
      console.log('[DB] Connected to PostgreSQL database');
      return true;
    }
    console.warn('[DB] PostgreSQL connected, but schema is not initialized (run `npm run db:init`). Using in-memory store.');
    return false;
  } catch (err) {
    console.warn(`[DB] PostgreSQL unavailable (${err.message}). Using stateful in-memory store.`);
    return false;
  }
})();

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
    google_id: null,
    facebook_id: null,
    last_login_at: null,
    created_at: new Date('2024-01-01T00:00:00Z').toISOString(),
    updated_at: new Date('2024-01-01T00:00:00Z').toISOString(),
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
    google_id: null,
    facebook_id: null,
    last_login_at: null,
    created_at: new Date('2024-01-01T00:00:00Z').toISOString(),
    updated_at: new Date('2024-01-01T00:00:00Z').toISOString(),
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
    google_id: null,
    facebook_id: null,
    last_login_at: null,
    created_at: new Date('2024-01-05T00:00:00Z').toISOString(),
    updated_at: new Date('2024-01-05T00:00:00Z').toISOString(),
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
    google_id: null,
    facebook_id: null,
    last_login_at: null,
    created_at: new Date('2024-01-05T00:00:00Z').toISOString(),
    updated_at: new Date('2024-01-05T00:00:00Z').toISOString(),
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
    google_id: null,
    facebook_id: null,
    last_login_at: null,
    created_at: new Date('2024-01-05T00:00:00Z').toISOString(),
    updated_at: new Date('2024-01-05T00:00:00Z').toISOString(),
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
    google_id: null,
    facebook_id: null,
    last_login_at: null,
    created_at: new Date('2024-01-10T00:00:00Z').toISOString(),
    updated_at: new Date('2024-01-10T00:00:00Z').toISOString(),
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
    google_id: null,
    facebook_id: null,
    last_login_at: null,
    created_at: new Date('2024-01-10T00:00:00Z').toISOString(),
    updated_at: new Date('2024-01-10T00:00:00Z').toISOString(),
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    full_name: 'Development Buyer',
    email: 'buyer@test.com',
    password_hash: buyerPasswordHash,
    role: 'buyer',
    status: 'approved',
    is_verified: true,
    phone: '+250789999000',
    whatsapp_number: '+250789999000',
    photo_url: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80',
    google_id: null,
    facebook_id: null,
    last_login_at: null,
    created_at: new Date('2024-01-15T00:00:00Z').toISOString(),
    updated_at: new Date('2024-01-15T00:00:00Z').toISOString(),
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
    google_id: null,
    facebook_id: null,
    last_login_at: null,
    created_at: new Date('2024-01-15T00:00:00Z').toISOString(),
    updated_at: new Date('2024-01-15T00:00:00Z').toISOString(),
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
    rejection_reason: null,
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
    rejection_reason: null,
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
    rejection_reason: null,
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
    rejection_reason: null,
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
    rejection_reason: null,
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
    rejection_reason: null,
    is_featured: true,
    is_premium: true,
    view_count: 890,
    created_at: new Date('2024-02-22T08:00:00Z').toISOString(),
    updated_at: new Date('2024-02-22T08:00:00Z').toISOString(),
  },
  {
    id: 'f7777777-1111-2222-3333-444444444444',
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
    rejection_reason: null,
    is_featured: true,
    is_premium: false,
    view_count: 645,
    created_at: new Date('2024-02-25T11:20:00Z').toISOString(),
    updated_at: new Date('2024-02-25T11:20:00Z').toISOString(),
  },
  {
    id: 'f8888888-1111-2222-3333-555555555555',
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
    rejection_reason: null,
    is_featured: true,
    is_premium: true,
    view_count: 1420,
    created_at: new Date('2024-03-01T15:00:00Z').toISOString(),
    updated_at: new Date('2024-03-01T15:00:00Z').toISOString(),
  },
];

const mockPhotos = [
  { id: 1, listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 2, listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 3, listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 4, listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },
  { id: 5, listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 5 },

  { id: 6, listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 7, listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', url: 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 8, listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', url: 'https://images.unsplash.com/photo-1524813686514-a57563d77965?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 9, listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },

  { id: 10, listing_id: 'c3333333-cccc-cccc-cccc-cccccccccccc', url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 11, listing_id: 'c3333333-cccc-cccc-cccc-cccccccccccc', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 12, listing_id: 'c3333333-cccc-cccc-cccc-cccccccccccc', url: 'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 13, listing_id: 'c3333333-cccc-cccc-cccc-cccccccccccc', url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },
  { id: 14, listing_id: 'c3333333-cccc-cccc-cccc-cccccccccccc', url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 5 },

  { id: 15, listing_id: 'd4444444-dddd-dddd-dddd-dddddddddddd', url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 16, listing_id: 'd4444444-dddd-dddd-dddd-dddddddddddd', url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 17, listing_id: 'd4444444-dddd-dddd-dddd-dddddddddddd', url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },

  { id: 18, listing_id: 'e5555555-eeee-eeee-eeee-eeeeeeeeeeee', url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 19, listing_id: 'e5555555-eeee-eeee-eeee-eeeeeeeeeeee', url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 20, listing_id: 'e5555555-eeee-eeee-eeee-eeeeeeeeeeee', url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },

  { id: 21, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 22, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 23, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 24, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },
  { id: 25, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 5 },
  { id: 26, listing_id: 'f6666666-ffff-ffff-ffff-ffffffffffff', url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 6 },

  { id: 27, listing_id: 'f7777777-1111-2222-3333-444444444444', url: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 28, listing_id: 'f7777777-1111-2222-3333-444444444444', url: 'https://images.unsplash.com/photo-1576941089067-2de3c901e126?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 29, listing_id: 'f7777777-1111-2222-3333-444444444444', url: 'https://images.unsplash.com/photo-1600573472592-401b489a3cdc?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 30, listing_id: 'f7777777-1111-2222-3333-444444444444', url: 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },
  { id: 31, listing_id: 'f7777777-1111-2222-3333-444444444444', url: 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 5 },

  { id: 32, listing_id: 'f8888888-1111-2222-3333-555555555555', url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80', is_cover: true, display_order: 1 },
  { id: 33, listing_id: 'f8888888-1111-2222-3333-555555555555', url: 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 2 },
  { id: 34, listing_id: 'f8888888-1111-2222-3333-555555555555', url: 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 3 },
  { id: 35, listing_id: 'f8888888-1111-2222-3333-555555555555', url: 'https://images.unsplash.com/photo-1600585154526-990dced4db0d?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 4 },
  { id: 36, listing_id: 'f8888888-1111-2222-3333-555555555555', url: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', is_cover: false, display_order: 5 },
];

const mockDocuments = [];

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
    sender_name: 'Development Buyer',
    sender_email: 'buyer@test.com',
    sender_phone: '+250789999000',
    receiver_name: 'Kigali Prime Real Estate',
    receiver_email: 'seller@test.com',
    listing_title: 'Prime Residential Plot in Kinyinya - Gasabo',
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
    body: 'Hello! Yes, the UPI certificate (UPI 1/02/03/04/1001) is 100% verified and free of encumbrance. Would you like to schedule a site visit this Saturday morning?',
    message: 'Hello! Yes, the UPI certificate (UPI 1/02/03/04/1001) is 100% verified and free of encumbrance. Would you like to schedule a site visit this Saturday morning?',
    sender_name: 'Kigali Prime Real Estate',
    sender_email: 'seller@test.com',
    receiver_name: 'Development Buyer',
    receiver_email: 'buyer@test.com',
    listing_title: 'Prime Residential Plot in Kinyinya - Gasabo',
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
    body: 'Hi Cedric, I would like to inquire about the master plan zoning classification for this commercial plot in Kacyiru. Is multi-story mixed-use allowed?',
    message: 'Hi Cedric, I would like to inquire about the master plan zoning classification for this commercial plot in Kacyiru. Is multi-story mixed-use allowed?',
    sender_name: 'Development Buyer',
    sender_email: 'buyer@test.com',
    sender_phone: '+250789999000',
    receiver_name: 'Cedric Mugisha (Agent)',
    receiver_email: 'seller@gwland.com',
    listing_title: 'Commercial Land Near Kigali Convention Center',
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
    body: 'Hi! Yes, this parcel is zoned C1 Commercial according to the Kigali Master Plan 2050, allowing G+4 mixed commercial and residential developments.',
    message: 'Hi! Yes, this parcel is zoned C1 Commercial according to the Kigali Master Plan 2050, allowing G+4 mixed commercial and residential developments.',
    sender_name: 'Cedric Mugisha (Agent)',
    sender_email: 'seller@gwland.com',
    receiver_name: 'Development Buyer',
    receiver_email: 'buyer@test.com',
    listing_title: 'Commercial Land Near Kigali Convention Center',
    listing_slug: 'commercial-land-kacyiru-gasabo-02',
    is_read: false,
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
];

const mockPricingPlans = [
  {
    id: 'p1111111-1111-1111-1111-111111111111',
    plan_key: 'listing_fee',
    label: 'Basic Listing Fee',
    description: 'Standard fee to publish and verify a land parcel listing on GW Land.',
    amount_rwf: '15000.00',
    amount_usd: '12.00',
    billing_cycle: 'one_time',
    is_active: true,
    updated_at: new Date().toISOString(),
  },
  {
    id: 'p2222222-2222-2222-2222-222222222222',
    plan_key: 'featured_placement',
    label: 'Featured Listing Boost',
    description: 'Pin your property to the top of homepage & marketplace search results for 30 days.',
    amount_rwf: '35000.00',
    amount_usd: '26.00',
    billing_cycle: 'one_time',
    is_active: true,
    updated_at: new Date().toISOString(),
  },
  {
    id: 'p3333333-3333-3333-3333-333333333333',
    plan_key: 'subscription_monthly',
    label: 'Pro Agent Monthly Plan',
    description: 'Unlimited active land listings, priority moderation, and verified broker badge.',
    amount_rwf: '50000.00',
    amount_usd: '38.00',
    billing_cycle: 'monthly',
    is_active: true,
    updated_at: new Date().toISOString(),
  },
];

const mockPayments = [
  {
    id: '91111111-1111-1111-1111-111111111111',
    user_id: '33333333-3333-3333-3333-333333333333',
    listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    amount: '35000.00',
    currency: 'RWF',
    payment_type: 'featured_placement',
    provider: 'momo',
    reference_note: 'MOMO-893201',
    confirmed_by: '11111111-1111-1111-1111-111111111111',
    plan_key: 'featured_placement',
    status: 'completed',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: '92222222-2222-2222-2222-222222222222',
    user_id: '33333333-3333-3333-3333-555555555555',
    listing_id: null,
    amount: '50000.00',
    currency: 'RWF',
    payment_type: 'subscription',
    provider: 'momo',
    reference_note: 'MOMO-482019',
    confirmed_by: '11111111-1111-1111-1111-111111111111',
    plan_key: 'subscription_monthly',
    status: 'completed',
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: '93333333-3333-3333-3333-333333333333',
    user_id: '33333333-3333-3333-3333-333333333333',
    listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    amount: '15000.00',
    currency: 'RWF',
    payment_type: 'listing_fee',
    provider: 'card',
    reference_note: 'VISA-9021',
    confirmed_by: null,
    plan_key: 'listing_fee',
    status: 'pending',
    created_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

const mockSubscriptions = [];

const mockNotifications = [
  {
    id: 'n1111111-1111-1111-1111-111111111111',
    user_id: '11111111-1111-1111-1111-111111111111',
    type: 'new_listing',
    message: 'New listing submitted for review: Scenic Hillside Plot in Nyamirambo - Nyarugenge',
    related_id: 'e5555555-eeee-eeee-eeee-eeeeeeeeeeee',
    is_read: false,
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'n2222222-2222-2222-2222-222222222222',
    user_id: '11111111-1111-1111-1111-111111111111',
    type: 'new_user',
    message: 'New seller registered: Cedric Mugisha (seller@gwland.com)',
    related_id: '33333333-3333-3333-3333-555555555555',
    is_read: false,
    created_at: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
  {
    id: 'n3333333-3333-3333-3333-333333333333',
    user_id: '22222222-2222-2222-2222-222222222222',
    type: 'new_listing',
    message: 'New listing submitted for review: Scenic Hillside Plot in Nyamirambo - Nyarugenge',
    related_id: 'e5555555-eeee-eeee-eeee-eeeeeeeeeeee',
    is_read: false,
    created_at: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
];

const mockReports = [
  {
    id: 'r1111111-1111-1111-1111-111111111111',
    listing_id: 'c3333333-cccc-cccc-cccc-cccccccccccc',
    reporter_id: '44444444-4444-4444-4444-444444444444',
    reporter_email: 'buyer@test.com',
    reason_category: 'incorrect_info',
    reason: 'The boundary measurement notes differ slightly from the parcel map.',
    status: 'pending',
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

const mockOffers = [
  {
    id: 'f1a2b3c4-5555-4444-3333-222211110001',
    listing_id: 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
    buyer_id: '44444444-4444-4444-4444-444444444444',
    buyer_name: 'Development Buyer',
    buyer_email: 'buyer@test.com',
    buyer_phone: '+250789999000',
    seller_id: '33333333-3333-3333-3333-333333333333',
    offered_price_rwf: 42000000,
    offered_price_usd: 31111,
    down_payment_pct: 30,
    financing_type: 'BANK_MORTGAGE',
    mortgage_bank: 'Bank of Kigali (BK)',
    validity_days: 7,
    expires_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    contingency_clauses: [
      'Official RLMA Cadastral Registry Search (No encumbrance / Nta Nzitizi)',
      'Physical boundary pegging verification with certified surveyor',
      'Spousal marital consent verification under Law N° 27/2021',
    ],
    buyer_notes: 'Ready to proceed with immediate 30% earnest deposit once clean title certificate is provided from Irembo.',
    status: 'COUNTERED',
    counter_price_rwf: 43500000,
    counter_price_usd: 32222,
    counter_notes: 'We can accept 43,500,000 RWF provided the down payment is settled via notary escrow within 14 calendar days.',
    countered_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    accepted_at: null,
    rejected_at: null,
    created_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'f1a2b3c4-5555-4444-3333-222211110002',
    listing_id: 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
    buyer_id: '44444444-4444-4444-4444-444444444444',
    buyer_name: 'Development Buyer',
    buyer_email: 'buyer@test.com',
    buyer_phone: '+250789999000',
    seller_id: '33333333-3333-3333-3333-333333333333',
    offered_price_rwf: 118000000,
    offered_price_usd: 87407,
    down_payment_pct: 100,
    financing_type: 'CASH',
    mortgage_bank: null,
    validity_days: 14,
    expires_at: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    contingency_clauses: [
      'Clean RLMA title with no REMA environmental setback dispute',
      'Immediate notary contract signature via Irembo Gov portal',
    ],
    buyer_notes: 'Full cash payment ready. Requesting expedited transfer at Gasabo One-Stop Centre.',
    status: 'ACCEPTED',
    counter_price_rwf: null,
    counter_price_usd: null,
    counter_notes: null,
    countered_at: null,
    accepted_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    rejected_at: null,
    created_at: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
];

const mockActivityLogs = [
  { id: 'act-1', user_id: '11111111-1111-1111-1111-111111111111', action: 'login', detail: 'Admin session started', created_at: new Date(Date.now() - 3600000 * 5).toISOString() },
  { id: 'act-2', user_id: '33333333-3333-3333-3333-333333333333', action: 'listing_created', detail: 'Prime Residential Plot in Kinyinya - Gasabo', created_at: new Date(Date.now() - 3600000 * 24).toISOString() },
  { id: 'act-3', user_id: '44444444-4444-4444-4444-444444444444', action: 'login', detail: 'Buyer account login', created_at: new Date(Date.now() - 3600000 * 12).toISOString() },
];

const mockPasswordResetTokens = [];
const mockNewsletterSubscribers = [];
const mockTourRequests = [];

function enrichTour(t) {
  const listing = mockListings.find((l) => l.id === t.listing_id);
  const district = listing ? mockDistricts.find((d) => d.id === Number(listing.district_id)) : null;
  const sector = listing ? mockSectors.find((s) => s.id === Number(listing.sector_id)) : null;
  return {
    ...t,
    listing_title: listing?.title || 'Land Parcel',
    listing_slug: listing?.slug || '',
    district: district?.name || '',
    sector: sector?.name || '',
  };
}

// Helper to format listing with joined fields
function enrichListing(l) {
  const district = mockDistricts.find((d) => d.id === Number(l.district_id));
  const sector = mockSectors.find((s) => s.id === Number(l.sector_id));
  const seller = mockUsers.find((u) => u.id === l.seller_id);
  const photos = mockPhotos
    .filter((p) => p.listing_id === l.id)
    .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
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

function enrichPayment(p) {
  const user = mockUsers.find((u) => u.id === p.user_id);
  const listing = mockListings.find((l) => l.id === p.listing_id);
  return {
    ...p,
    user_name: user?.full_name || 'Seller',
    user_email: user?.email || 'seller@gwland.com',
    listing_title: listing?.title || null,
  };
}

function enrichReport(r) {
  const listing = mockListings.find((l) => l.id === r.listing_id);
  return {
    ...r,
    listing_title: listing?.title || null,
    listing_slug: listing?.slug || null,
  };
}

function enrichOffer(o) {
  const listing = mockListings.find((l) => l.id === o.listing_id);
  const seller = mockUsers.find((u) => u.id === o.seller_id);
  return {
    ...o,
    listing_title: listing?.title || 'Rwanda Cadastral Land Parcel',
    listing_slug: listing?.slug || '',
    listing_price_rwf: listing?.price_rwf != null ? Number(listing.price_rwf) : Number(o.offered_price_rwf || 0),
    seller_name: seller?.full_name || 'Parcel Owner / Certified Agent',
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

  // 2. Locations (Provinces, Districts, Sectors)
  if (lower.includes('from provinces')) {
    return { rows: [...mockProvinces].sort((a, b) => a.name.localeCompare(b.name)) };
  }

  if (lower.includes('from districts d, sectors s')) {
    const district = mockDistricts.find((d) => d.id === Number(params[0]));
    const sector = mockSectors.find((s) => s.id === Number(params[1]));
    return { rows: [{ district: district?.name || 'Gasabo', sector: sector?.name || 'Kinyinya' }] };
  }

  if (lower.includes('from sectors s join districts d')) {
    const sector = mockSectors.find((s) => s.id === Number(params[0]) && s.district_id === Number(params[1]));
    const district = sector ? mockDistricts.find((d) => d.id === sector.district_id) : null;
    if (!sector || !district) return { rows: [] };
    return { rows: [{ sector_name: sector.name, district_name: district.name }] };
  }

  if (lower.includes('from districts')) {
    if (lower.includes('lower(name) = lower($1)')) {
      const target = String(params[0] || '').toLowerCase();
      const matched = mockDistricts.filter((d) => d.name.toLowerCase() === target);
      return { rows: matched };
    }
    if (params.length > 0 && lower.includes('province_id = $1')) {
      return { rows: mockDistricts.filter((d) => d.province_id === Number(params[0])) };
    }
    return { rows: [...mockDistricts] };
  }

  if (lower.includes('from sectors')) {
    if (lower.includes('lower(name) = lower($2)')) {
      const distId = Number(params[0]);
      const sectName = String(params[1] || '').toLowerCase();
      return { rows: mockSectors.filter((s) => s.district_id === distId && s.name.toLowerCase() === sectName) };
    }
    if (params.length > 0 && lower.includes('district_id = $1')) {
      return { rows: mockSectors.filter((s) => s.district_id === Number(params[0])) };
    }
    return { rows: [...mockSectors] };
  }

  // 3. Pricing Plans
  if (lower.includes('from pricing_plans')) {
    if (lower.includes('plan_key = $1')) {
      const plan = mockPricingPlans.find((p) => p.plan_key === String(params[0]) && p.is_active);
      return { rows: plan ? [{ ...plan }] : [] };
    }
    return { rows: mockPricingPlans.filter((p) => p.is_active).map((p) => ({ ...p })) };
  }

  if (lower.includes('update pricing_plans')) {
    const planKey = String(params[4] || '');
    const plan = mockPricingPlans.find((p) => p.plan_key === planKey);
    if (!plan) return { rows: [] };
    if (params[0] !== undefined && params[0] !== null) plan.amount_rwf = Number(params[0]).toFixed(2);
    if (params[1] !== undefined) plan.amount_usd = params[1] != null ? Number(params[1]).toFixed(2) : null;
    if (params[2]) plan.label = params[2];
    if (params[3] !== undefined && params[3] !== null) plan.description = params[3];
    plan.updated_at = new Date().toISOString();
    return { rows: [{ ...plan }] };
  }

  // 4. Payments & Revenue Summary
  if (lower.includes('from payments') && lower.includes('filter (where status')) {
    const totalRwf = mockPayments
      .filter((p) => p.status === 'completed' && p.currency === 'RWF')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const totalUsd = mockPayments
      .filter((p) => p.status === 'completed' && p.currency === 'USD')
      .reduce((sum, p) => sum + Number(p.amount || 0), 0);
    const pendingCount = mockPayments.filter((p) => p.status === 'pending').length;
    const completedCount = mockPayments.filter((p) => p.status === 'completed').length;
    return {
      rows: [{
        total_rwf: String(totalRwf),
        total_usd: String(totalUsd),
        pending_count: String(pendingCount),
        completed_count: String(completedCount),
      }],
    };
  }

  if (lower.includes('from payments') && lower.includes('group by payment_type')) {
    const grouped = new Map();
    for (const p of mockPayments) {
      if (p.status !== 'completed') continue;
      const cur = grouped.get(p.payment_type) || { payment_type: p.payment_type, count: 0, total_rwf: 0 };
      cur.count += 1;
      if (p.currency === 'RWF') cur.total_rwf += Number(p.amount || 0);
      grouped.set(p.payment_type, cur);
    }
    return {
      rows: Array.from(grouped.values()).map((g) => ({
        payment_type: g.payment_type,
        count: String(g.count),
        total_rwf: String(g.total_rwf),
      })),
    };
  }

  if (lower.includes('generate_series') && lower.includes('from generate_series') && lower.includes('left join payments')) {
    const days = [];
    const now = new Date();
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const isoDay = d.toISOString().split('T')[0];
      const dayTotal = mockPayments
        .filter((p) => p.status === 'completed' && p.currency === 'RWF' && p.created_at.slice(0, 10) === isoDay)
        .reduce((sum, p) => sum + Number(p.amount || 0), 0);
      days.push({ day: isoDay, total_rwf: String(dayTotal) });
    }
    return { rows: days };
  }

  if (lower.includes('insert into payments')) {
    const newPayment = {
      id: crypto.randomUUID(),
      user_id: params[0],
      listing_id: params[1] || null,
      amount: String(Number(params[2] || 0).toFixed(2)),
      currency: params[3] || 'RWF',
      payment_type: params[4] || 'listing_fee',
      provider: params[5] || 'momo',
      reference_note: params[6] || null,
      confirmed_by: null,
      plan_key: params[7] || 'listing_fee',
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockPayments.unshift(newPayment);
    return { rows: [enrichPayment(newPayment)] };
  }

  if (lower.includes('update payments')) {
    if (lower.includes("status = 'completed'") && lower.includes('confirmed_by = $1')) {
      const payment = mockPayments.find((p) => p.id === String(params[1]));
      if (!payment) return { rows: [] };
      payment.status = 'completed';
      payment.confirmed_by = params[0];
      payment.updated_at = new Date().toISOString();
      return { rows: [enrichPayment(payment)] };
    }
    if (lower.includes("status = 'completed'") && lower.includes('where id = $2')) {
      const payment = mockPayments.find((p) => p.id === String(params[1]));
      if (!payment) return { rows: [] };
      payment.status = 'completed';
      payment.reference_note = payment.reference_note || params[0];
      payment.updated_at = new Date().toISOString();
      return { rows: [enrichPayment(payment)] };
    }
    if (lower.includes("status = 'failed'")) {
      const idParam = lower.includes('confirmed_by = $1') ? String(params[1]) : String(params[0]);
      const payment = mockPayments.find((p) => p.id === idParam && (!lower.includes("status = 'pending'") || p.status === 'pending'));
      if (!payment) return { rows: [] };
      payment.status = 'failed';
      if (lower.includes('confirmed_by = $1')) payment.confirmed_by = params[0];
      payment.updated_at = new Date().toISOString();
      return { rows: [enrichPayment(payment)] };
    }
  }

  if (lower.includes('from payments')) {
    if (lower.includes('where id = $1')) {
      const payment = mockPayments.find((p) => p.id === String(params[0]));
      return { rows: payment ? [enrichPayment(payment)] : [] };
    }
    if (lower.includes('where p.user_id = $1')) {
      const list = mockPayments
        .filter((p) => p.user_id === String(params[0]))
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .map(enrichPayment);
      return { rows: list };
    }
    const all = [...mockPayments]
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map(enrichPayment);
    return { rows: all };
  }

  if (lower.includes('insert into subscriptions')) {
    const sub = {
      id: crypto.randomUUID(),
      user_id: params[0],
      plan_name: 'Agent Monthly Plan',
      price: params[1],
      currency: params[2],
      billing_cycle: 'monthly',
      start_date: params[3],
      end_date: params[4],
      status: 'active',
      created_at: new Date().toISOString(),
    };
    mockSubscriptions.push(sub);
    return { rows: [sub] };
  }

  // 5. Auth & Users
  if (lower.includes('select') && lower.includes('from users') && lower.includes("role in ('admin'")) {
    return {
      rows: mockUsers
        .filter((u) => ['admin', 'super_admin', 'sub_admin'].includes(u.role))
        .map((u) => ({ id: u.id })),
    };
  }

  if (lower.includes('select') && lower.includes('from users') && lower.includes('email = $1')) {
    const rawTarget = String(params[0] || '').trim().toLowerCase();
    const user = mockUsers.find((u) => u.email.toLowerCase() === rawTarget);
    return { rows: user ? [{ ...user }] : [] };
  }

  if (lower.includes('select') && lower.includes('from users') && (lower.includes('google_id = $1') || lower.includes('facebook_id = $1'))) {
    const col = lower.includes('google_id = $1') ? 'google_id' : 'facebook_id';
    const user = mockUsers.find((u) => u[col] && u[col] === String(params[0]));
    return { rows: user ? [{ ...user }] : [] };
  }

  if (lower.includes('select') && lower.includes('from users') && lower.includes('select full_name, phone')) {
    const user = mockUsers.find((u) => u.id === String(params[0]));
    return {
      rows: user
        ? [{
            full_name: user.full_name,
            phone: user.phone,
            whatsapp_number: user.whatsapp_number,
            is_verified: user.is_verified,
          }]
        : [],
    };
  }

  if (lower.includes('select') && lower.includes('from users') && lower.includes('id = $1')) {
    const user = mockUsers.find((u) => u.id === String(params[0]));
    return { rows: user ? [{ ...user }] : [] };
  }

  if (lower.includes('insert into users')) {
    const isAdminCreate = lower.includes("'approved'") && params.length === 5 && !lower.includes('is_verified');
    const newUser = {
      id: crypto.randomUUID(),
      role: params[0] || 'buyer',
      full_name: params[1],
      email: String(params[2]).toLowerCase(),
      password_hash: params[3],
      phone: isAdminCreate ? (params[4] || null) : (lower.includes('whatsapp_number') ? (params[4] || null) : null),
      whatsapp_number: lower.includes('whatsapp_number') ? (params[5] || null) : null,
      photo_url: lower.includes('photo_url') ? (params[4] || null) : null,
      is_verified: false,
      status: 'approved',
      google_id: lower.includes('google_id') ? params[5] : null,
      facebook_id: lower.includes('facebook_id') ? params[5] : null,
      last_login_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockUsers.push(newUser);
    const sanitized = { ...newUser };
    delete sanitized.password_hash;
    return { rows: [sanitized] };
  }

  if (lower.includes('update users set last_login_at')) {
    const user = mockUsers.find((u) => u.id === String(params[0]));
    if (user) user.last_login_at = new Date().toISOString();
    return { rows: user ? [{ ...user }] : [] };
  }

  if (lower.includes('update users set photo_url = $1')) {
    const user = mockUsers.find((u) => u.id === String(params[1]));
    if (!user) return { rows: [] };
    user.photo_url = params[0];
    user.updated_at = new Date().toISOString();
    return { rows: [{ id: user.id, full_name: user.full_name, photo_url: user.photo_url }] };
  }

  if (lower.includes('update users set password_hash = $1')) {
    const user = mockUsers.find((u) => u.id === String(params[1]));
    if (!user) return { rows: [] };
    user.password_hash = params[0];
    user.updated_at = new Date().toISOString();
    return { rows: [{ id: user.id }] };
  }

  if (lower.includes('update users set status = $1')) {
    const user = mockUsers.find((u) => u.id === String(params[1]));
    if (!user) return { rows: [] };
    user.status = params[0];
    user.updated_at = new Date().toISOString();
    return { rows: [{ id: user.id, role: user.role, full_name: user.full_name, email: user.email, status: user.status }] };
  }

  if (lower.includes('update users set is_verified = $1')) {
    const user = mockUsers.find((u) => u.id === String(params[1]) && ['seller', 'agent', 'buyer'].includes(u.role));
    if (!user) return { rows: [] };
    user.is_verified = Boolean(params[0]);
    user.updated_at = new Date().toISOString();
    return { rows: [{ id: user.id, full_name: user.full_name, email: user.email, is_verified: user.is_verified }] };
  }

  if (lower.includes('update users set google_id') || lower.includes('update users set facebook_id')) {
    const col = lower.includes('google_id') ? 'google_id' : 'facebook_id';
    const user = mockUsers.find((u) => u.id === String(params[1]));
    if (!user) return { rows: [] };
    user[col] = params[0];
    user.updated_at = new Date().toISOString();
    return { rows: [{ ...user }] };
  }

  if (lower.includes('update users set') && lower.includes('full_name = coalesce')) {
    if (lower.includes('role = coalesce')) {
      const user = mockUsers.find((u) => u.id === String(params[4]));
      if (!user) return { rows: [] };
      if (params[0] != null) user.full_name = params[0];
      if (params[1] != null) user.email = String(params[1]).toLowerCase();
      if (params[2] !== undefined) user.phone = params[2];
      if (params[3] != null) user.role = params[3];
      user.updated_at = new Date().toISOString();
      const copy = { ...user };
      delete copy.password_hash;
      return { rows: [copy] };
    }
    const user = mockUsers.find((u) => u.id === String(params[3]));
    if (!user) return { rows: [] };
    if (params[0] != null) user.full_name = params[0];
    if (params[1] !== undefined) user.phone = params[1];
    if (params[2] !== undefined) user.whatsapp_number = params[2];
    user.updated_at = new Date().toISOString();
    const copy = { ...user };
    delete copy.password_hash;
    return { rows: [copy] };
  }

  if (lower.includes('delete from users where id = $1')) {
    const idx = mockUsers.findIndex((u) => u.id === String(params[0]));
    if (idx === -1) return { rows: [] };
    const [removed] = mockUsers.splice(idx, 1);
    return { rows: [{ id: removed.id, email: removed.email }] };
  }

  if (lower.includes('from users u') && lower.includes('join listings l') && lower.includes('group by u.id')) {
    const sellers = mockUsers
      .filter((u) => ['seller', 'agent'].includes(u.role))
      .map((u) => {
        const approvedListings = mockListings.filter((l) => l.seller_id === u.id && l.status === 'approved');
        const totalViews = approvedListings.reduce((sum, l) => sum + (l.view_count || 0), 0);
        return {
          id: u.id,
          full_name: u.full_name,
          email: u.email,
          photo_url: u.photo_url || null,
          is_verified: Boolean(u.is_verified),
          listing_count: String(approvedListings.length),
          total_views: String(totalViews),
        };
      })
      .filter((s) => Number(s.listing_count) > 0)
      .sort((a, b) => Number(b.listing_count) - Number(a.listing_count) || Number(b.total_views) - Number(a.total_views));
    return { rows: sellers };
  }

  if (lower.includes('count(*)') && lower.includes('from users')) {
    return { rows: [{ count: String(mockUsers.length) }] };
  }

  if (lower.includes('select') && lower.includes('from users')) {
    return {
      rows: [...mockUsers]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .map((u) => {
          const copy = { ...u };
          delete copy.password_hash;
          return copy;
        }),
    };
  }

  // 5b. Password Reset Tokens
  if (lower.includes('insert into password_reset_tokens')) {
    mockPasswordResetTokens.push({
      id: crypto.randomUUID(),
      user_id: params[0],
      token: params[1],
      expires_at: new Date(params[2]).toISOString(),
      created_at: new Date().toISOString(),
    });
    return { rows: [], rowCount: 1 };
  }

  if (lower.includes('from password_reset_tokens')) {
    const now = Date.now();
    const row = mockPasswordResetTokens.find(
      (t) => t.token === String(params[0]) && new Date(t.expires_at).getTime() > now
    );
    return { rows: row ? [row] : [] };
  }

  if (lower.includes('delete from password_reset_tokens')) {
    for (let i = mockPasswordResetTokens.length - 1; i >= 0; i--) {
      if (mockPasswordResetTokens[i].user_id === String(params[0])) {
        mockPasswordResetTokens.splice(i, 1);
      }
    }
    return { rows: [], rowCount: 1 };
  }

  // 6. Listings Queries & Mutations
  if (lower.includes('from listings') && lower.includes('total_listings')) {
    const sellerId = String(params[0] || '');
    const mine = mockListings.filter((l) => l.seller_id === sellerId);
    return {
      rows: [{
        total_listings: String(mine.length),
        pending: String(mine.filter((l) => l.status === 'pending').length),
        approved: String(mine.filter((l) => l.status === 'approved').length),
        sold: String(mine.filter((l) => l.status === 'sold').length),
        rejected: String(mine.filter((l) => l.status === 'rejected').length),
        total_views: String(mine.reduce((sum, l) => sum + Number(l.view_count || 0), 0)),
      }],
    };
  }

  if (lower.includes('from listings') && lower.includes('filter (where status')) {
    const total = String(mockListings.length);
    const active = String(mockListings.filter((l) => l.status === 'approved').length);
    const pending = String(mockListings.filter((l) => l.status === 'pending').length);
    const sold = String(mockListings.filter((l) => l.status === 'sold').length);
    return { rows: [{ total, active, pending, sold }] };
  }

  if (lower.includes('update listings') && lower.includes('view_count') && (lower.includes('slug = $1') || lower.includes('id::text = $1'))) {
    const key = String(params[0] || '');
    const listing = mockListings.find(
      (l) => (l.slug === key || l.id === key) && (!lower.includes("status = 'approved'") || l.status === 'approved')
    );
    if (!listing) return { rows: [] };
    listing.view_count = (listing.view_count || 0) + 1;
    return { rows: [enrichListing(listing)] };
  }

  if (lower.includes('update listings')) {
    // Admin approve
    if (lower.includes("status = 'approved'")) {
      const listing = mockListings.find((l) => l.id === String(params[0]));
      if (!listing) return { rows: [] };
      listing.status = 'approved';
      listing.rejection_reason = null;
      listing.updated_at = new Date().toISOString();
      return { rows: [enrichListing(listing)] };
    }
    // Admin reject
    if (lower.includes("status = 'rejected'")) {
      const listing = mockListings.find((l) => l.id === String(params[1]));
      if (!listing) return { rows: [] };
      listing.status = 'rejected';
      listing.rejection_reason = params[0];
      listing.updated_at = new Date().toISOString();
      return { rows: [enrichListing(listing)] };
    }
    // Seller mark sold
    if (lower.includes("status = 'sold'")) {
      const listing = mockListings.find((l) => l.id === String(params[0]));
      if (!listing) return { rows: [] };
      listing.status = 'sold';
      listing.updated_at = new Date().toISOString();
      return { rows: [enrichListing(listing)] };
    }
    // Feature toggle (or payment confirm auto-feature)
    if (lower.includes('is_featured = true')) {
      const listing = mockListings.find((l) => l.id === String(params[0]));
      if (!listing) return { rows: [] };
      listing.is_featured = true;
      listing.updated_at = new Date().toISOString();
      return { rows: [enrichListing(listing)] };
    }
    if (lower.includes('is_featured = $1')) {
      const listing = mockListings.find((l) => l.id === String(params[1]) && l.status === 'approved');
      if (!listing) return { rows: [] };
      listing.is_featured = Boolean(params[0]);
      listing.updated_at = new Date().toISOString();
      return { rows: [enrichListing(listing)] };
    }
    // Premium toggle
    if (lower.includes('is_premium = $1')) {
      const listing = mockListings.find((l) => l.id === String(params[1]) && l.status === 'approved');
      if (!listing) return { rows: [] };
      listing.is_premium = Boolean(params[0]);
      listing.updated_at = new Date().toISOString();
      return { rows: [enrichListing(listing)] };
    }
    // UPI verify toggle
    if (lower.includes('upi_verified = $1')) {
      const listing = mockListings.find((l) => l.id === String(params[1]));
      if (!listing) return { rows: [] };
      listing.upi_verified = Boolean(params[0]);
      listing.updated_at = new Date().toISOString();
      return { rows: [enrichListing(listing)] };
    }
    // Seller updateListing
    if (lower.includes('title = coalesce($1')) {
      const listing = mockListings.find((l) => l.id === String(params[13]));
      if (!listing) return { rows: [] };
      if (params[0] != null) listing.title = params[0];
      if (params[1] != null) listing.description = params[1];
      if (params[2] != null) listing.price_rwf = Number(params[2]);
      if (params[3] != null) listing.price_usd = Number(params[3]);
      if (params[4] != null) listing.size_value = Number(params[4]);
      if (params[5] != null) listing.size_unit = params[5];
      if (params[6] != null) listing.upi = params[6];
      if (params[7] != null) listing.tenure_type = params[7];
      if (params[8] != null) listing.land_use = params[8];
      listing.has_road_access = Boolean(params[9]);
      listing.has_water = Boolean(params[10]);
      listing.has_electricity = Boolean(params[11]);
      listing.status = params[12];
      listing.rejection_reason = null;
      listing.updated_at = new Date().toISOString();
      return { rows: [enrichListing(listing)] };
    }
    return { rows: [{ id: params[0] || 'updated' }] };
  }

  if (lower.includes('delete from listings where id = $1')) {
    const idx = mockListings.findIndex((l) => l.id === String(params[0]));
    if (idx === -1) return { rows: [] };
    const [removed] = mockListings.splice(idx, 1);
    return { rows: [{ id: removed.id, title: removed.title }] };
  }

  if (lower.includes('select') && lower.includes('from listings') && (lower.includes('slug = $1') || lower.includes('id::text = $1'))) {
    const key = String(params[0] || '');
    const listing = mockListings.find(
      (l) => (l.slug === key || l.id === key) && (!lower.includes("status = 'approved'") || l.status === 'approved')
    );
    if (!listing) return { rows: [] };
    return { rows: [enrichListing(listing)] };
  }

  if (lower.includes('select') && lower.includes('from listings') && !lower.includes('count(*)') && /\b(?:l\.)?id\s*=\s*\$1\b/.test(lower)) {
    const listing = mockListings.find(
      (l) => l.id === String(params[0]) && (!lower.includes("status = 'approved'") || l.status === 'approved')
    );
    return { rows: listing ? [enrichListing(listing)] : [] };
  }

  if (lower.includes('insert into listing_images')) {
    mockPhotos.push({
      id: mockPhotos.length + 1,
      listing_id: params[0],
      url: params[1],
      is_cover: Number(params[2] || 0) === 0,
      display_order: Number(params[2] || 0) + 1,
    });
    return { rows: [], rowCount: 1 };
  }

  if (lower.includes('insert into listing_documents')) {
    mockDocuments.push({
      id: crypto.randomUUID(),
      listing_id: params[0],
      document_url: params[1],
      document_label: params[2],
      created_at: new Date().toISOString(),
    });
    return { rows: [], rowCount: 1 };
  }

  if ((lower.includes('from listing_photos') || lower.includes('from listing_images')) && lower.includes('listing_id = $1')) {
    const targetId = String(params[0]);
    const photos = mockPhotos
      .filter((p) => p.listing_id === targetId)
      .sort((a, b) => (a.display_order ?? 0) - (b.display_order ?? 0));
    return { rows: photos.map((p) => ({ ...p, image_url: p.url })) };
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
      price_rwf: params[8] ? Number(params[8]) : null,
      price_usd: params[9] ? Number(params[9]) : null,
      size_value: params[10] ? Number(params[10]) : 500,
      size_unit: params[11] || 'sqm',
      upi: params[12] || null,
      upi_verified: false,
      tenure_type: params[13] || null,
      land_use: params[14] || null,
      has_road_access: Boolean(params[15]),
      has_water: Boolean(params[16]),
      has_electricity: Boolean(params[17]),
      status: 'pending',
      rejection_reason: null,
      is_featured: false,
      is_premium: false,
      view_count: 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockListings.unshift(newListing);
    return { rows: [enrichListing(newListing)] };
  }

  if (lower.includes('count(*)') && lower.includes('from listings')) {
    const rows = filterMockListings(lower, params);
    return { rows: [{ count: String(rows.length) }] };
  }

  if (lower.includes('select') && lower.includes('from listings')) {
    let rows = filterMockListings(lower, params);

    if (lower.includes('order by view_count desc')) {
      rows.sort((a, b) => Number(b.view_count || 0) - Number(a.view_count || 0));
    } else if (lower.includes('order by l.is_featured desc')) {
      rows.sort((a, b) => {
        if (Boolean(b.is_featured) !== Boolean(a.is_featured)) {
          return Number(Boolean(b.is_featured)) - Number(Boolean(a.is_featured));
        }
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    } else if (lower.includes('created_at desc')) {
      rows.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    const limitParamMatch = lower.match(/limit\s+\$(\d+)/);
    const limitStaticMatch = lower.match(/limit\s+(\d+)/);
    const offsetMatch = lower.match(/offset\s+\$(\d+)/);
    const offsetVal = offsetMatch && params[Number(offsetMatch[1]) - 1] !== undefined ? Number(params[Number(offsetMatch[1]) - 1]) : 0;
    const limitVal = limitParamMatch && params[Number(limitParamMatch[1]) - 1] !== undefined
      ? Number(params[Number(limitParamMatch[1]) - 1])
      : (limitStaticMatch ? Number(limitStaticMatch[1]) : rows.length);
    rows = rows.slice(offsetVal, offsetVal + limitVal);

    return { rows, rowCount: rows.length };
  }

  // 7. Offers
  if (lower.includes('insert into offers')) {
    const clauses = (() => {
      try {
        return JSON.parse(params[13] || '[]');
      } catch {
        return Array.isArray(params[13]) ? params[13] : [];
      }
    })();
    const newOffer = {
      id: crypto.randomUUID(),
      listing_id: params[0],
      buyer_id: params[1] || null,
      seller_id: params[2],
      buyer_name: params[3],
      buyer_email: params[4],
      buyer_phone: params[5],
      offered_price_rwf: Number(params[6]),
      offered_price_usd: Number(params[7]),
      down_payment_pct: Number(params[8]),
      financing_type: params[9] || 'CASH',
      mortgage_bank: params[10] || null,
      validity_days: Number(params[11] || 7),
      expires_at: params[12],
      contingency_clauses: clauses,
      buyer_notes: params[14] || null,
      status: 'PENDING',
      counter_price_rwf: null,
      counter_price_usd: null,
      counter_notes: null,
      countered_at: null,
      accepted_at: null,
      rejected_at: null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockOffers.unshift(newOffer);
    return { rows: [enrichOffer(newOffer)] };
  }

  if (lower.includes('update offers')) {
    const offer = mockOffers.find((o) => o.id === String(params[0]));
    if (!offer) return { rows: [] };
    if (lower.includes("status = 'accepted'")) {
      offer.status = 'ACCEPTED';
      offer.accepted_at = new Date().toISOString();
    } else if (lower.includes("status = 'rejected'")) {
      offer.status = 'REJECTED';
      offer.rejected_at = new Date().toISOString();
    } else if (lower.includes("status = 'countered'")) {
      offer.status = 'COUNTERED';
      offer.counter_price_rwf = Number(params[1]);
      offer.counter_price_usd = Number(params[2]);
      offer.counter_notes = params[3];
      offer.countered_at = new Date().toISOString();
    } else if (lower.includes("status = 'withdrawn'")) {
      offer.status = 'WITHDRAWN';
    }
    offer.updated_at = new Date().toISOString();
    return { rows: [enrichOffer(offer)] };
  }

  if (lower.includes('from offers')) {
    if (lower.includes('where id = $1')) {
      const offer = mockOffers.find((o) => o.id === String(params[0]));
      return { rows: offer ? [enrichOffer(offer)] : [] };
    }
    if (lower.includes('where o.seller_id = $1')) {
      return {
        rows: mockOffers
          .filter((o) => o.seller_id === String(params[0]))
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .map(enrichOffer),
      };
    }
    if (lower.includes('where o.buyer_id = $1')) {
      return {
        rows: mockOffers
          .filter((o) => o.buyer_id === String(params[0]))
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .map(enrichOffer),
      };
    }
    if (lower.includes('where o.listing_id = $1')) {
      return {
        rows: mockOffers
          .filter((o) => o.listing_id === String(params[0]))
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .map(enrichOffer),
      };
    }
    return {
      rows: [...mockOffers]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .map(enrichOffer),
    };
  }

  // 8. Favorites
  if (lower.includes('insert into favorites')) {
    const exists = mockFavorites.some(
      (f) => String(f.user_id) === String(params[0]) && String(f.listing_id) === String(params[1])
    );
    if (!exists) {
      mockFavorites.push({
        user_id: String(params[0]),
        listing_id: String(params[1]),
        created_at: new Date().toISOString(),
      });
    }
    return { rows: [{ success: true }] };
  }

  if (lower.includes('delete from favorites')) {
    const idx = mockFavorites.findIndex(
      (f) => String(f.user_id) === String(params[0]) && String(f.listing_id) === String(params[1])
    );
    if (idx >= 0) mockFavorites.splice(idx, 1);
    return { rows: [{ success: true }] };
  }

  if (lower.includes('count(*)') && lower.includes('from favorites')) {
    return { rows: [{ count: String(mockFavorites.length) }] };
  }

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
      const favs = mockFavorites.filter((f) => String(f.user_id) === String(params[0]));
      if (lower.includes('listing_id')) {
        const fullFavs = favs
          .map((f) => {
            const l = mockListings.find((item) => String(item.id) === String(f.listing_id));
            return l ? enrichListing(l) : null;
          })
          .filter(Boolean);
        return { rows: fullFavs };
      }
      return { rows: favs };
    }
    return { rows: [...mockFavorites] };
  }

  // 9. Messages
  if (lower.includes('update messages') && lower.includes('is_read = true')) {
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

  if (lower.includes('count(*)') && lower.includes('from messages')) {
    if (lower.includes('receiver_id = $1')) {
      const receiverId = String(params[0] || '');
      const unread = mockMessages.filter((m) => String(m.receiver_id || m.recipient_id || '') === receiverId && !m.is_read);
      return { rows: [{ count: String(unread.length) }] };
    }
    return { rows: [{ count: String(mockMessages.length) }] };
  }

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
    const newMsg = enrichMessage({
      id: crypto.randomUUID(),
      listing_id: params[0] || null,
      sender_id: params[1],
      receiver_id: params[2],
      recipient_id: params[2],
      body: params[3] || '',
      message: params[3] || '',
      is_read: false,
      created_at: new Date().toISOString(),
    });
    mockMessages.push(newMsg);
    return { rows: [newMsg] };
  }

  // 10. Notifications
  if (lower.includes('insert into notifications')) {
    const n = {
      id: crypto.randomUUID(),
      user_id: params[0],
      type: params[1],
      message: params[2],
      related_id: params[3] || null,
      is_read: false,
      created_at: new Date().toISOString(),
    };
    mockNotifications.unshift(n);
    return { rows: [n] };
  }

  if (lower.includes('update notifications set is_read = true')) {
    const n = mockNotifications.find((item) => item.id === String(params[0]) && item.user_id === String(params[1]));
    if (!n) return { rows: [] };
    n.is_read = true;
    return { rows: [{ ...n }] };
  }

  if (lower.includes('from notifications')) {
    const userId = String(params[0] || '');
    const rows = mockNotifications
      .filter((n) => !userId || n.user_id === userId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    return { rows };
  }

  // 11. Reports
  if (lower.includes('count(*)') && lower.includes('from reports')) {
    return { rows: [{ count: String(mockReports.length) }] };
  }

  if (lower.includes('insert into reports')) {
    const rep = {
      id: crypto.randomUUID(),
      listing_id: params[0],
      reporter_id: params[1] || null,
      reporter_email: params[2] || null,
      reason_category: params[3] || 'other',
      reason: params[4] || null,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    mockReports.unshift(rep);
    return { rows: [enrichReport(rep)] };
  }

  if (lower.includes('update reports set status = $1')) {
    const rep = mockReports.find((r) => r.id === String(params[1]));
    if (!rep) return { rows: [] };
    rep.status = params[0];
    return { rows: [enrichReport(rep)] };
  }

  if (lower.includes('delete from reports where id = $1')) {
    const idx = mockReports.findIndex((r) => r.id === String(params[0]));
    if (idx === -1) return { rows: [] };
    const [removed] = mockReports.splice(idx, 1);
    return { rows: [{ id: removed.id }] };
  }

  if (lower.includes('from reports')) {
    return {
      rows: [...mockReports]
        .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
        .map(enrichReport),
    };
  }

  // 12. Activity Log & Newsletter & Analytics Series
  if (lower.includes('insert into activity_log')) {
    const entry = {
      id: crypto.randomUUID(),
      user_id: params[0],
      action: params[1],
      detail: params[2] || null,
      created_at: new Date().toISOString(),
    };
    mockActivityLogs.unshift(entry);
    return { rows: [entry] };
  }

  if (lower.includes('from activity_log')) {
    if (lower.includes('user_id = $1')) {
      return {
        rows: mockActivityLogs
          .filter((a) => a.user_id === String(params[0]))
          .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
          .slice(0, 30),
      };
    }
    return { rows: [...mockActivityLogs] };
  }

  if (lower.includes('insert into newsletter_subscribers')) {
    const email = String(params[0] || '').toLowerCase();
    if (!mockNewsletterSubscribers.some((n) => n.email === email)) {
      mockNewsletterSubscribers.push({ id: crypto.randomUUID(), email, created_at: new Date().toISOString() });
    }
    return { rows: [], rowCount: 1 };
  }

  if (lower.includes('generate_series')) {
    const days = [];
    const now = new Date();
    const isUsers = lower.includes('left join users');
    const source = isUsers ? mockUsers : mockListings;
    for (let i = 29; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const isoDay = d.toISOString().split('T')[0];
      const count = source.filter((item) => (item.created_at || '').slice(0, 10) === isoDay).length;
      days.push({ day: isoDay, count: String(count) });
    }
    return { rows: days };
  }

  if (lower.includes('from subscriptions')) {
    return { rows: [...mockSubscriptions] };
  }

  if (lower.includes('insert into tour_requests')) {
    const newTour = {
      id: crypto.randomUUID(),
      listing_id: params[0],
      customer_id: params[1] || null,
      full_name: params[2],
      email: params[3],
      phone: params[4],
      requested_date: params[5],
      requested_time: params[6],
      tour_fee: 0,
      payment_option: 'free_request',
      payment_status: 'not_required',
      tour_status: 'pending',
      payment_reference: params[7] || null,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };
    mockTourRequests.unshift(newTour);
    return { rows: [enrichTour(newTour)] };
  }

  if (lower.includes('from tour_requests')) {
    const customerId = params[0] ? String(params[0]) : null;
    const rows = mockTourRequests
      .filter((t) => !customerId || t.customer_id === customerId)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())
      .map(enrichTour);
    return { rows };
  }

  if (lower.includes('count(*)')) {
    return { rows: [{ count: '0' }] };
  }

  return { rows: [], rowCount: 0 };
}

// Unified export interface
const pool = {
  query: async (text, params) => {
    await dbReadyPromise;
    if (realPool && useRealDb) {
      return await realPool.query(text, params);
    }
    return await executeMockQuery(text, params);
  },
  connect: async () => {
    await dbReadyPromise;
    if (realPool && useRealDb) {
      return await realPool.connect();
    }
    return {
      query: async (text, params) => executeMockQuery(text, params),
      release: () => {},
    };
  },
  on: (event, handler) => {
    if (realPool) realPool.on(event, handler);
  },
  end: async () => {
    if (realPool) await realPool.end();
  },
  isPostgresActive: () => useRealDb,
};

module.exports = pool;
