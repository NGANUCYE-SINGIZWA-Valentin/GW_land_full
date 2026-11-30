// db/seed_rich_data.js
// Seeding rich, realistic data for GW Land platform dashboards, marketplace, offers, and settings

require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');

async function seed() {
  console.log('🌱 Starting database seeding for GW Land dashboards...');

  try {
    const defaultPasswordHash = await bcrypt.hash('Passw0rd!123', 10);
    const buyerPasswordHash = await bcrypt.hash('TestPass123!', 10);

    // 0. Seed Pricing Plans, System Settings, Property Categories, Permissions & Role Permissions
    console.log('⚙️  Seeding pricing plans, settings, categories & permissions...');
    await pool.query(
      `INSERT INTO pricing_plans (plan_key, label, description, amount_rwf, amount_usd, billing_cycle, is_active) VALUES
       ('listing_fee', 'Basic Listing Fee', 'Standard fee to publish a land parcel listing on GW Land.', 15000.00, 12.00, 'one_time', true),
       ('featured_placement', 'Featured Listing Boost', 'Pin your property to the top of homepage & marketplace search results for 30 days.', 35000.00, 26.00, 'one_time', true),
       ('subscription_monthly', 'Pro Agent Monthly Plan', 'Unlimited active land listings, priority moderation, and verified broker badge.', 50000.00, 38.00, 'monthly', true)
       ON CONFLICT (plan_key) DO NOTHING;`
    );

    await pool.query(
      `INSERT INTO system_settings (setting_key, setting_value, description) VALUES
       ('tour_fee', '5000', 'Default fee for scheduling a property tour in RWF'),
       ('initial_payment_percentage', '50', 'Required initial payment percentage to reserve a property'),
       ('agent_commission_percentage', '3', 'Commission rate percentage earned by agents on sales'),
       ('platform_fee_percentage', '1', 'Platform fee rate percentage earned by platform on sales'),
       ('reservation_duration_days', '7', 'Duration in days a property remains reserved after initial payment'),
       ('pay_after_visit_enabled', 'true', 'Allows customers to select Pay After Visit option for tours')
       ON CONFLICT (setting_key) DO NOTHING;`
    );

    await pool.query(
      `INSERT INTO property_categories (name, description, is_active) VALUES
       ('Residential Land', 'Land zoned for housing and residential building projects', true),
       ('Agricultural Acreage', 'Farming land, crop fields, livestock & agricultural acreage', true),
       ('Commercial Land', 'Plots zoned for commercial centers, offices, and stores', true),
       ('Modern Villa / House', 'Stand-alone modern residential houses and luxury villas', true),
       ('Apartment / Unit', 'Multi-family residential units and modern apartments', true),
       ('Industrial Zone', 'Land suitable for factories, warehouses, and logistics centers', true)
       ON CONFLICT (name) DO NOTHING;`
    );

    await pool.query(
      `INSERT INTO permissions (code, description) VALUES
       ('VIEW_PROPERTIES', 'Browse and view properties'),
       ('CREATE_PROPERTY', 'Upload a new property listing'),
       ('EDIT_OWN_PROPERTY', 'Edit properties owned/listed by self'),
       ('EDIT_ANY_PROPERTY', 'Edit any property listing'),
       ('APPROVE_PROPERTY', 'Approve pending property listings'),
       ('REJECT_PROPERTY', 'Reject pending property listings'),
       ('VIEW_PURCHASE_REQUESTS', 'View purchase requests'),
       ('MANAGE_PURCHASE_REQUESTS', 'Approve/reject purchase requests'),
       ('VIEW_TOUR_REQUESTS', 'View scheduled tours'),
       ('MANAGE_TOUR_REQUESTS', 'Confirm, reschedule, or cancel tours'),
       ('VIEW_USERS', 'View registered user list'),
       ('CREATE_USERS', 'Create user accounts'),
       ('EDIT_USERS', 'Edit user roles and status'),
       ('MANAGE_ROLES', 'Manage role definitions'),
       ('MANAGE_PERMISSIONS', 'Assign permissions to roles'),
       ('VIEW_PAYMENTS', 'View financial payments'),
       ('VERIFY_PAYMENTS', 'Verify payment receipts'),
       ('VIEW_SUPPORT', 'View agent support tickets'),
       ('RESPOND_TO_SUPPORT', 'Reply to support tickets'),
       ('MANAGE_TRANSACTIONS', 'View and complete financial transactions'),
       ('MANAGE_SYSTEM', 'Manage system settings and business rules')
       ON CONFLICT (code) DO NOTHING;`
    );

    await pool.query(
      `INSERT INTO role_permissions (role, permission_code)
       SELECT 'super_admin', code FROM permissions
       ON CONFLICT DO NOTHING;`
    );
    await pool.query(
      `INSERT INTO role_permissions (role, permission_code)
       SELECT 'admin', code FROM permissions WHERE code NOT IN ('MANAGE_ROLES', 'MANAGE_PERMISSIONS')
       ON CONFLICT DO NOTHING;`
    );
    await pool.query(
      `INSERT INTO role_permissions (role, permission_code) VALUES
       ('sub_admin', 'VIEW_PROPERTIES'), ('sub_admin', 'APPROVE_PROPERTY'), ('sub_admin', 'REJECT_PROPERTY'),
       ('sub_admin', 'VIEW_PURCHASE_REQUESTS'), ('sub_admin', 'VIEW_TOUR_REQUESTS'), ('sub_admin', 'MANAGE_TOUR_REQUESTS'),
       ('sub_admin', 'VIEW_USERS'), ('sub_admin', 'VIEW_SUPPORT'), ('sub_admin', 'RESPOND_TO_SUPPORT'),
       ('agent', 'VIEW_PROPERTIES'), ('agent', 'CREATE_PROPERTY'), ('agent', 'EDIT_OWN_PROPERTY'),
       ('agent', 'VIEW_TOUR_REQUESTS'), ('agent', 'VIEW_SUPPORT'),
       ('seller', 'VIEW_PROPERTIES'), ('seller', 'CREATE_PROPERTY'), ('seller', 'EDIT_OWN_PROPERTY'),
       ('buyer', 'VIEW_PROPERTIES')
       ON CONFLICT DO NOTHING;`
    );

    // 1. Ensure/Upsert Test Users
    console.log('👤 Seeding users...');

    const adminRes = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, status, is_verified, phone, whatsapp_number)
       VALUES ('System Admin', 'admin@gwland.com', $1, 'admin', 'approved', true, '+250788000001', '+250788000001')
       ON CONFLICT (email) DO UPDATE SET password_hash = $1, role = 'admin', status = 'approved', is_verified = true
       RETURNING id;`,
      [defaultPasswordHash]
    );
    const adminId = adminRes.rows[0].id;

    const subAdminRes = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, status, is_verified, phone, whatsapp_number)
       VALUES ('Moderation SubAdmin', 'subadmin@gwland.com', $1, 'sub_admin', 'approved', true, '+250788000002', '+250788000002')
       ON CONFLICT (email) DO UPDATE SET password_hash = $1, role = 'sub_admin', status = 'approved'
       RETURNING id;`,
      [defaultPasswordHash]
    );
    const subAdminId = subAdminRes.rows[0].id;

    const sellerRes = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, status, is_verified, phone, whatsapp_number)
       VALUES ('Kigali Prime Real Estate', 'seller@test.com', $1, 'seller', 'approved', true, '+250788123456', '+250788123456')
       ON CONFLICT (email) DO UPDATE SET password_hash = $1, role = 'seller', status = 'approved', is_verified = true
       RETURNING id;`,
      [defaultPasswordHash]
    );
    const sellerId = sellerRes.rows[0].id;

    const seller2Res = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, status, is_verified, phone, whatsapp_number)
       VALUES ('Cedric Mugisha (Agent)', 'seller@gwland.com', $1, 'seller', 'approved', true, '+250788654321', '+250788654321')
       ON CONFLICT (email) DO UPDATE SET password_hash = $1, role = 'seller', status = 'approved', is_verified = true
       RETURNING id;`,
      [defaultPasswordHash]
    );
    const seller2Id = seller2Res.rows[0].id;

    const buyerRes = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, status, is_verified, phone, whatsapp_number)
       VALUES ('David Buyer', 'buyer@test.com', $1, 'buyer', 'approved', true, '+250789999000', '+250789999000')
       ON CONFLICT (email) DO UPDATE SET password_hash = $1, role = 'buyer', status = 'approved'
       RETURNING id;`,
      [buyerPasswordHash]
    );
    const buyerId = buyerRes.rows[0].id;

    const buyer2Res = await pool.query(
      `INSERT INTO users (full_name, email, password_hash, role, status, is_verified, phone, whatsapp_number)
       VALUES ('Diane Umutoni', 'buyer@gwland.com', $1, 'buyer', 'approved', false, '+250788777666', '+250788777666')
       ON CONFLICT (email) DO UPDATE SET password_hash = $1, role = 'buyer', status = 'approved'
       RETURNING id;`,
      [buyerPasswordHash]
    );
    const buyer2Id = buyer2Res.rows[0].id;

    // 2. Fetch District & Sector IDs for realistic location mapping
    console.log('📍 Fetching location metadata...');
    const gasabo = (await pool.query("SELECT id FROM districts WHERE name ILIKE '%Gasabo%' LIMIT 1")).rows[0]?.id || 1;
    const kicukiro = (await pool.query("SELECT id FROM districts WHERE name ILIKE '%Kicukiro%' LIMIT 1")).rows[0]?.id || 2;
    const nyarugenge = (await pool.query("SELECT id FROM districts WHERE name ILIKE '%Nyarugenge%' LIMIT 1")).rows[0]?.id || 3;
    const bugesera = (await pool.query("SELECT id FROM districts WHERE name ILIKE '%Bugesera%' LIMIT 1")).rows[0]?.id || 4;

    const getSector = async (districtId, name, fallback) => {
      const r = await pool.query('SELECT id FROM sectors WHERE district_id = $1 AND name ILIKE $2 LIMIT 1', [districtId, `%${name}%`]);
      if (r.rows[0]?.id) return r.rows[0].id;
      const first = await pool.query('SELECT id FROM sectors WHERE district_id = $1 LIMIT 1', [districtId]);
      return first.rows[0]?.id || fallback;
    };

    const kinyinyaSec = await getSector(gasabo, 'Kinyinya', 1);
    const kacyiruSec = await getSector(gasabo, 'Kacyiru', 2);
    const kimironkoSec = await getSector(gasabo, 'Kimironko', 3);
    const remeraSec = await getSector(gasabo, 'Remera', 4);
    const kanombeSec = await getSector(kicukiro, 'Kanombe', 5);
    const niboyeSec = await getSector(kicukiro, 'Niboye', 6);
    const nyamiramboSec = await getSector(nyarugenge, 'Nyamirambo', 7);
    const rilimaSec = await getSector(bugesera, 'Rilima', 8);

    // 3. Seed Realistic Land Listings
    console.log('🏞️ Seeding land & property listings...');

    const listingsData = [
      {
        seller_id: sellerId,
        title: 'Prime Residential Plot in Kinyinya - Gasabo',
        slug: 'prime-residential-plot-kinyinya-gasabo-01',
        description: 'Beautiful level plot in a fast-growing neighborhood of Kinyinya. Ideal for a modern family villa. Direct access to tarmac road, water, and electricity on site.',
        district_id: gasabo,
        sector_id: kinyinyaSec,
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
        category: 'Residential Land',
        images: [
          'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80',
        ]
      },
      {
        seller_id: sellerId,
        title: 'Commercial Land Near Kigali Convention Center',
        slug: 'commercial-land-kacyiru-gasabo-02',
        description: 'Strategic commercial development plot in Kacyiru. High visibility, clear masterplan zoning for commercial buildings or mixed-use complex.',
        district_id: gasabo,
        sector_id: kacyiruSec,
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
        category: 'Commercial Land',
        images: [
          'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
          'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80',
        ]
      },
      {
        seller_id: sellerId,
        title: 'Spacious Residential Plot in Kanombe Near Airport',
        slug: 'spacious-residential-plot-kanombe-kicukiro-03',
        description: 'Corner plot located in quiet residential street in Kanombe. Titled land ready for immediate building permits.',
        district_id: kicukiro,
        sector_id: kanombeSec,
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
        category: 'Residential Land',
        images: [
          'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
        ]
      },
      {
        seller_id: seller2Id,
        title: 'Agricultural Acreage in Nyamata - Bugesera',
        slug: 'agricultural-acreage-nyamata-bugesera-04',
        description: 'Expansive fertile land in Nyamata suitable for commercial farming, greenhouse agriculture, or future resort investment.',
        district_id: bugesera,
        sector_id: rilimaSec,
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
        category: 'Agricultural Acreage',
        images: [
          'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
        ]
      },
      {
        seller_id: seller2Id,
        title: 'Scenic Hillside Plot in Nyamirambo - Nyarugenge',
        slug: 'scenic-hillside-plot-nyamirambo-nyarugenge-05',
        description: 'Panoramic views over Kigali city. Excellent slope for split-level architectural design in vibrant Nyamirambo district.',
        district_id: nyarugenge,
        sector_id: nyamiramboSec,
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
        category: 'Residential Land',
        images: [
          'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
        ]
      },
      {
        seller_id: sellerId,
        title: 'Modern 4-Bedroom Luxury Villa in Gacuriro',
        slug: 'modern-4-bedroom-luxury-villa-gacuriro-06',
        description: 'Spectacular contemporary residence featuring 4 en-suite bedrooms, open-plan European kitchen, private swimming pool, sunlit terrace, and landscaped gardens.',
        district_id: gasabo,
        sector_id: kimironkoSec,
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
        category: 'Modern Villa / House',
        images: [
          'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80',
        ]
      },
      {
        seller_id: sellerId,
        title: 'Contemporary Family Home with Garden in Rebero',
        slug: 'contemporary-family-home-rebero-07',
        description: 'Charming newly built 3-bedroom family home enjoying unobstructed panoramic views of Kigali hills.',
        district_id: kicukiro,
        sector_id: niboyeSec,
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
        category: 'Modern Villa / House',
        images: [
          'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80',
        ]
      },
      {
        seller_id: sellerId,
        title: 'Executive Residence & Grounds in Nyarutarama',
        slug: 'executive-residence-grounds-nyarutarama-08',
        description: 'Prestigious executive mansion situated in Kigali prime diplomatic neighborhood of Nyarutarama.',
        district_id: gasabo,
        sector_id: remeraSec,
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
        category: 'Modern Villa / House',
        images: [
          'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80',
        ]
      }
    ];

    const insertedListingIds = [];

    for (const item of listingsData) {
      const res = await pool.query(
        `INSERT INTO listings (
          seller_id, title, slug, description, district_id, sector_id,
          latitude, longitude, price_rwf, price_usd, size_value, size_unit,
          upi, upi_verified, tenure_type, land_use, has_road_access, has_water, has_electricity,
          status, is_featured, is_premium, view_count, category
        ) VALUES (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, $20, $21, $22, $23, $24
        ) ON CONFLICT (slug) DO UPDATE SET
          price_rwf = EXCLUDED.price_rwf, status = EXCLUDED.status, view_count = EXCLUDED.view_count, is_featured = EXCLUDED.is_featured
        RETURNING id;`,
        [
          item.seller_id, item.title, item.slug, item.description, item.district_id, item.sector_id,
          item.latitude, item.longitude, item.price_rwf, item.price_usd, item.size_value, item.size_unit,
          item.upi, item.upi_verified, item.tenure_type, item.land_use, item.has_road_access, item.has_water, item.has_electricity,
          item.status, item.is_featured, item.is_premium, item.view_count, item.category
        ]
      );
      const listingId = res.rows[0].id;
      insertedListingIds.push(listingId);

      const existingImgs = await pool.query('SELECT COUNT(*) FROM listing_images WHERE listing_id = $1', [listingId]);
      if (Number(existingImgs.rows[0].count) === 0) {
        for (let idx = 0; idx < item.images.length; idx++) {
          await pool.query(
            `INSERT INTO listing_images (listing_id, image_url, display_order) VALUES ($1, $2, $3);`,
            [listingId, item.images[idx], idx]
          );
        }
      }
    }

    // 4. Favorites & Offers
    console.log('💼 Seeding favorites & structured offers...');
    const firstListingId = insertedListingIds[0];
    const secondListingId = insertedListingIds[1];

    if (firstListingId && buyerId) {
      await pool.query(
        `INSERT INTO favorites (user_id, listing_id) VALUES ($1, $2) ON CONFLICT (user_id, listing_id) DO NOTHING;`,
        [buyerId, firstListingId]
      );
    }
    if (secondListingId && buyerId) {
      await pool.query(
        `INSERT INTO favorites (user_id, listing_id) VALUES ($1, $2) ON CONFLICT (user_id, listing_id) DO NOTHING;`,
        [buyerId, secondListingId]
      );
    }

    const existingOffers = await pool.query('SELECT COUNT(*) FROM offers');
    if (Number(existingOffers.rows[0].count) === 0 && firstListingId && secondListingId) {
      await pool.query(
        `INSERT INTO offers (
          listing_id, buyer_id, seller_id, buyer_name, buyer_email, buyer_phone,
          offered_price_rwf, offered_price_usd, down_payment_pct, financing_type, mortgage_bank,
          validity_days, expires_at, contingency_clauses, buyer_notes, status,
          counter_price_rwf, counter_price_usd, counter_notes, countered_at
        ) VALUES (
          $1, $2, $3, 'David Buyer', 'buyer@test.com', '+250789999000',
          42000000, 31111, 30, 'BANK_MORTGAGE', 'Bank of Kigali (BK)',
          7, now() + INTERVAL '5 days',
          '["Official RLMA Cadastral Registry Search","Physical boundary pegging verification","Spousal marital consent verification"]'::jsonb,
          'Ready to proceed with 30% earnest deposit upon verified clean title.',
          'COUNTERED', 43500000, 32222, 'Acceptable at 43.5M RWF within 14 days via notary escrow.', now() - INTERVAL '12 hours'
        );`,
        [firstListingId, buyerId, sellerId]
      );
      await pool.query(
        `INSERT INTO offers (
          listing_id, buyer_id, seller_id, buyer_name, buyer_email, buyer_phone,
          offered_price_rwf, offered_price_usd, down_payment_pct, financing_type,
          validity_days, expires_at, contingency_clauses, buyer_notes, status, accepted_at
        ) VALUES (
          $1, $2, $3, 'David Buyer', 'buyer@test.com', '+250789999000',
          118000000, 87407, 100, 'CASH',
          14, now() + INTERVAL '10 days',
          '["Clean RLMA title verification","Immediate notary transfer via Irembo"]'::jsonb,
          'Full cash payment ready for Gasabo One-Stop Centre transfer.',
          'ACCEPTED', now() - INTERVAL '1 day'
        );`,
        [secondListingId, buyerId, sellerId]
      );
    }

    // 5. Seed Messages
    console.log('💬 Seeding messaging conversations...');
    const existingMessages = await pool.query('SELECT COUNT(*) FROM messages');
    if (Number(existingMessages.rows[0].count) === 0 && firstListingId && secondListingId) {
      await pool.query(
        `INSERT INTO messages (listing_id, sender_id, receiver_id, body, is_read, created_at) VALUES
         ($1, $2, $3, 'Hello! Is this plot in Kinyinya still available for inspection this Saturday?', true, now() - INTERVAL '2 days'),
         ($1, $3, $2, 'Hello David! Yes, it is fully available. We can schedule a visit at 10 AM.', true, now() - INTERVAL '1 day'),
         ($1, $2, $3, 'Great! Please confirm the meeting point near the main tarmac road.', false, now() - INTERVAL '3 hours'),
         ($4, $5, $3, 'Interested in the commercial plot in Kacyiru. Are the land zoning documents verified?', false, now() - INTERVAL '5 hours');`,
        [firstListingId, buyerId, sellerId, secondListingId, buyer2Id]
      );
    }

    // 6. Seed Payments & Revenue History
    console.log('💳 Seeding payment history...');
    const existingPayments = await pool.query('SELECT COUNT(*) FROM payments');
    if (Number(existingPayments.rows[0].count) === 0) {
      const paymentRecords = [
        { user_id: sellerId, listing_id: firstListingId, amount: 35000, currency: 'RWF', type: 'featured_placement', provider: 'momo', plan: 'featured_placement', status: 'completed', daysAgo: 25 },
        { user_id: sellerId, listing_id: firstListingId, amount: 15000, currency: 'RWF', type: 'listing_fee', provider: 'momo', plan: 'listing_fee', status: 'completed', daysAgo: 20 },
        { user_id: seller2Id, listing_id: insertedListingIds[3], amount: 50000, currency: 'RWF', type: 'subscription', provider: 'momo', plan: 'subscription_monthly', status: 'completed', daysAgo: 15 },
        { user_id: sellerId, listing_id: secondListingId, amount: 35000, currency: 'RWF', type: 'featured_placement', provider: 'card', plan: 'featured_placement', status: 'completed', daysAgo: 8 },
        { user_id: seller2Id, listing_id: insertedListingIds[4], amount: 15000, currency: 'RWF', type: 'listing_fee', provider: 'momo', plan: 'listing_fee', status: 'pending', daysAgo: 2 }
      ];
      for (const p of paymentRecords) {
        await pool.query(
          `INSERT INTO payments (user_id, listing_id, amount, currency, payment_type, provider, confirmed_by, plan_key, status, created_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, now() - ($10 || ' days')::INTERVAL)`,
          [p.user_id, p.listing_id || null, p.amount, p.currency, p.type, p.provider, adminId, p.plan, p.status, p.daysAgo]
        );
      }
    }

    // 7. Seed Reports, Notifications & Activity Logs
    console.log('🚩 Seeding reports, notifications & activity trail...');
    const existingReports = await pool.query('SELECT COUNT(*) FROM reports');
    if (Number(existingReports.rows[0].count) === 0 && insertedListingIds[2]) {
      await pool.query(
        `INSERT INTO reports (listing_id, reporter_id, reporter_email, reason_category, reason, status)
         VALUES ($1, $2, 'buyer@test.com', 'incorrect_info', 'The land size listed differs slightly from masterplan map.', 'pending');`,
        [insertedListingIds[2], buyerId]
      );
    }

    const existingNotifs = await pool.query('SELECT COUNT(*) FROM notifications');
    if (Number(existingNotifs.rows[0].count) === 0) {
      await pool.query(
        `INSERT INTO notifications (user_id, type, message, is_read, created_at) VALUES
         ($1, 'new_listing', 'New listing submitted for review: Scenic Hillside Plot in Nyamirambo', false, now() - INTERVAL '4 hours'),
         ($1, 'new_user', 'New seller registered: Cedric Mugisha (seller@gwland.com)', true, now() - INTERVAL '1 day'),
         ($2, 'new_listing', 'New listing submitted for review: Scenic Hillside Plot in Nyamirambo', false, now() - INTERVAL '4 hours');`,
        [adminId, subAdminId]
      );
    }

    const existingActivity = await pool.query('SELECT COUNT(*) FROM activity_log');
    if (Number(existingActivity.rows[0].count) === 0) {
      await pool.query(
        `INSERT INTO activity_log (user_id, action, detail, created_at) VALUES
         ($1, 'listing_approved', 'Approved Kinyinya Residential Plot', now() - INTERVAL '25 days'),
         ($2, 'listing_created', 'Submitted Kanombe plot for approval', now() - INTERVAL '20 days'),
         ($1, 'payment_confirmed', 'Confirmed Featured Placement payment RWF 35,000', now() - INTERVAL '8 days'),
         ($3, 'listing_created', 'Submitted Nyamirambo plot for approval', now() - INTERVAL '1 day');`,
        [adminId, sellerId, seller2Id]
      );
    }

    console.log('✅ Seeding completed successfully!');
  } catch (err) {
    console.error('❌ Seeding error:', err.message);
  } finally {
    await pool.end();
  }
}

seed();
