-- ============================================================
-- GW LAND & CONSTRUCTION — RICH SEED DATA
-- Idempotent PostgreSQL seed script for gw_land_db
-- Run AFTER schema.sql and seed_locations.sql.
-- Default test credentials:
--   admin@gwland.com / Passw0rd!123
--   subadmin@gwland.com / Passw0rd!123
--   seller@test.com / Passw0rd!123
--   seller@gwland.com / Passw0rd!123
--   buyer@test.com / TestPass123!
--   buyer@gwland.com / TestPass123!
-- ============================================================

-- 1. PRICING PLANS
INSERT INTO pricing_plans (id, plan_key, label, description, amount_rwf, amount_usd, billing_cycle, is_active) VALUES
  ('10000000-0000-0000-0000-000000000001', 'listing_fee', 'Basic Listing Fee', 'Standard fee to publish a land parcel listing on GW Land.', 15000.00, 12.00, 'one_time', TRUE),
  ('10000000-0000-0000-0000-000000000002', 'featured_placement', 'Featured Listing Boost', 'Pin your property to the top of homepage & marketplace search results for 30 days.', 35000.00, 26.00, 'one_time', TRUE),
  ('10000000-0000-0000-0000-000000000003', 'subscription_monthly', 'Pro Agent Monthly Plan', 'Unlimited active land listings, priority moderation, and verified broker badge.', 50000.00, 38.00, 'monthly', TRUE)
ON CONFLICT (plan_key) DO NOTHING;

-- 2. SYSTEM SETTINGS
INSERT INTO system_settings (setting_key, setting_value, description) VALUES
  ('tour_fee', '5000', 'Default fee for scheduling a property tour in RWF'),
  ('initial_payment_percentage', '50', 'Required initial payment percentage to reserve a property'),
  ('agent_commission_percentage', '3', 'Commission rate percentage earned by agents on sales'),
  ('platform_fee_percentage', '1', 'Platform fee rate percentage earned by platform on sales'),
  ('reservation_duration_days', '7', 'Duration in days a property remains reserved after initial payment'),
  ('pay_after_visit_enabled', 'true', 'Allows customers to select Pay After Visit option for tours')
ON CONFLICT (setting_key) DO NOTHING;

-- 3. PROPERTY CATEGORIES
INSERT INTO property_categories (name, description, is_active) VALUES
  ('Residential Land', 'Land zoned for housing and residential building projects', TRUE),
  ('Agricultural Acreage', 'Farming land, crop fields, livestock & agricultural acreage', TRUE),
  ('Commercial Land', 'Plots zoned for commercial centers, offices, and stores', TRUE),
  ('Modern Villa / House', 'Stand-alone modern residential houses and luxury villas', TRUE),
  ('Apartment / Unit', 'Multi-family residential units and modern apartments', TRUE),
  ('Industrial Zone', 'Land suitable for factories, warehouses, and logistics centers', TRUE)
ON CONFLICT (name) DO NOTHING;

-- 4. PERMISSIONS & ROLE PERMISSIONS
INSERT INTO permissions (code, description) VALUES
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
ON CONFLICT (code) DO NOTHING;

INSERT INTO role_permissions (role, permission_code)
SELECT 'super_admin', code FROM permissions
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role, permission_code)
SELECT 'admin', code FROM permissions WHERE code NOT IN ('MANAGE_ROLES', 'MANAGE_PERMISSIONS')
ON CONFLICT DO NOTHING;

INSERT INTO role_permissions (role, permission_code) VALUES
  ('sub_admin', 'VIEW_PROPERTIES'), ('sub_admin', 'APPROVE_PROPERTY'), ('sub_admin', 'REJECT_PROPERTY'),
  ('sub_admin', 'VIEW_PURCHASE_REQUESTS'), ('sub_admin', 'VIEW_TOUR_REQUESTS'), ('sub_admin', 'MANAGE_TOUR_REQUESTS'),
  ('sub_admin', 'VIEW_USERS'), ('sub_admin', 'VIEW_SUPPORT'), ('sub_admin', 'RESPOND_TO_SUPPORT'),
  ('agent', 'VIEW_PROPERTIES'), ('agent', 'CREATE_PROPERTY'), ('agent', 'EDIT_OWN_PROPERTY'),
  ('agent', 'VIEW_TOUR_REQUESTS'), ('agent', 'VIEW_SUPPORT'),
  ('seller', 'VIEW_PROPERTIES'), ('seller', 'CREATE_PROPERTY'), ('seller', 'EDIT_OWN_PROPERTY'),
  ('buyer', 'VIEW_PROPERTIES')
ON CONFLICT DO NOTHING;

-- 5. USERS
INSERT INTO users (id, role, full_name, email, password_hash, phone, whatsapp_number, photo_url, is_verified, status) VALUES
  ('11111111-1111-1111-1111-111111111111', 'admin', 'System Admin', 'admin@gwland.com', '$2a$10$OAjXZvKJoESX0kzCub/4m.hwgQN/Tht53CyX0oqXH/a1.N4Wbs7dS', '+250788000001', '+250788000001', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=200&q=80', TRUE, 'approved'),
  ('22222222-2222-2222-2222-222222222222', 'sub_admin', 'Moderation SubAdmin', 'subadmin@gwland.com', '$2a$10$OAjXZvKJoESX0kzCub/4m.hwgQN/Tht53CyX0oqXH/a1.N4Wbs7dS', '+250788000002', '+250788000002', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80', TRUE, 'approved'),
  ('33333333-3333-3333-3333-333333333333', 'seller', 'Kigali Prime Real Estate', 'seller@test.com', '$2a$10$OAjXZvKJoESX0kzCub/4m.hwgQN/Tht53CyX0oqXH/a1.N4Wbs7dS', '+250788123456', '+250788123456', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80', TRUE, 'approved'),
  ('33333333-3333-3333-3333-555555555555', 'seller', 'Cedric Mugisha (Agent)', 'seller@gwland.com', '$2a$10$OAjXZvKJoESX0kzCub/4m.hwgQN/Tht53CyX0oqXH/a1.N4Wbs7dS', '+250788654321', '+250788654321', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80', TRUE, 'approved'),
  ('44444444-4444-4444-4444-444444444444', 'buyer', 'Development Buyer', 'buyer@test.com', '$2a$10$1Y8.RElcFo7hggPz6Pod9.hNzY2wqxCtq436BvI3SI5SXGmtzb8/G', '+250789999000', '+250789999000', 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80', TRUE, 'approved'),
  ('44444444-4444-4444-4444-666666666666', 'buyer', 'Diane Umutoni', 'buyer@gwland.com', '$2a$10$1Y8.RElcFo7hggPz6Pod9.hNzY2wqxCtq436BvI3SI5SXGmtzb8/G', '+250788777666', '+250788777666', 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80', FALSE, 'approved')
ON CONFLICT (email) DO NOTHING;

-- 6. LISTINGS (8 realistic Rwandan land & property listings)
INSERT INTO listings (
  id, seller_id, title, slug, description, district_id, sector_id,
  latitude, longitude, price_rwf, price_usd, size_value, size_unit,
  upi, upi_verified, tenure_type, land_use, has_road_access, has_water, has_electricity,
  status, is_featured, is_premium, view_count, category
) VALUES
(
  'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '33333333-3333-3333-3333-333333333333',
  'Prime Residential Plot in Kinyinya - Gasabo',
  'prime-residential-plot-kinyinya-gasabo-01',
  'Beautiful level plot in a fast-growing neighborhood of Kinyinya. Ideal for a modern family villa. Direct access to tarmac road, water, and electricity on site.',
  (SELECT id FROM districts WHERE name = 'Gasabo' LIMIT 1),
  (SELECT s.id FROM sectors s JOIN districts d ON s.district_id = d.id WHERE d.name = 'Gasabo' AND s.name = 'Kinyinya' LIMIT 1),
  -1.916700, 30.083300, 45000000.00, 35000.00, 600.00, 'sqm',
  '1/02/03/04/1001', TRUE, 'freehold', 'residential', TRUE, TRUE, TRUE,
  'approved', TRUE, TRUE, 342, 'Residential Land'
),
(
  'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  '33333333-3333-3333-3333-333333333333',
  'Commercial Land Near Kigali Convention Center',
  'commercial-land-kacyiru-gasabo-02',
  'Strategic commercial development plot in Kacyiru. High visibility, clear masterplan zoning for commercial buildings or mixed-use complex.',
  (SELECT id FROM districts WHERE name = 'Gasabo' LIMIT 1),
  (SELECT s.id FROM sectors s JOIN districts d ON s.district_id = d.id WHERE d.name = 'Gasabo' AND s.name = 'Kacyiru' LIMIT 1),
  -1.950000, 30.090000, 120000000.00, 95000.00, 1200.00, 'sqm',
  '1/02/08/01/2005', TRUE, 'leasehold', 'commercial', TRUE, TRUE, TRUE,
  'approved', TRUE, FALSE, 518, 'Commercial Land'
),
(
  'c3333333-cccc-cccc-cccc-cccccccccccc',
  '33333333-3333-3333-3333-333333333333',
  'Spacious Residential Plot in Kanombe Near Airport',
  'spacious-residential-plot-kanombe-kicukiro-03',
  'Corner plot located in quiet residential street in Kanombe. Titled land ready for immediate building permits.',
  (SELECT id FROM districts WHERE name = 'Kicukiro' LIMIT 1),
  (SELECT s.id FROM sectors s JOIN districts d ON s.district_id = d.id WHERE d.name = 'Kicukiro' AND s.name = 'Kanombe' LIMIT 1),
  -1.967000, 30.133000, 28000000.00, 22000.00, 450.00, 'sqm',
  '2/05/12/03/3010', FALSE, 'freehold', 'residential', TRUE, TRUE, TRUE,
  'approved', FALSE, FALSE, 189, 'Residential Land'
),
(
  'd4444444-dddd-dddd-dddd-dddddddddddd',
  '33333333-3333-3333-3333-555555555555',
  'Agricultural Acreage in Nyamata - Bugesera',
  'agricultural-acreage-nyamata-bugesera-04',
  'Expansive fertile land in Nyamata suitable for commercial farming, greenhouse agriculture, or future resort investment.',
  (SELECT id FROM districts WHERE name = 'Bugesera' LIMIT 1),
  (SELECT s.id FROM sectors s JOIN districts d ON s.district_id = d.id WHERE d.name = 'Bugesera' AND s.name = 'Rilima' LIMIT 1),
  -2.150000, 30.083300, 35000000.00, 27500.00, 2.50, 'hectare',
  '4/01/05/09/4040', TRUE, 'customary', 'agricultural', TRUE, TRUE, FALSE,
  'approved', TRUE, TRUE, 412, 'Agricultural Acreage'
),
(
  'e5555555-eeee-eeee-eeee-eeeeeeeeeeee',
  '33333333-3333-3333-3333-555555555555',
  'Scenic Hillside Plot in Nyamirambo - Nyarugenge',
  'scenic-hillside-plot-nyamirambo-nyarugenge-05',
  'Panoramic views over Kigali city. Excellent slope for split-level architectural design in vibrant Nyamirambo district.',
  (SELECT id FROM districts WHERE name = 'Nyarugenge' LIMIT 1),
  (SELECT s.id FROM sectors s JOIN districts d ON s.district_id = d.id WHERE d.name = 'Nyarugenge' AND s.name = 'Nyamirambo' LIMIT 1),
  -1.983300, 30.050000, 32000000.00, 25000.00, 500.00, 'sqm',
  '3/03/01/08/5050', FALSE, 'freehold', 'residential', TRUE, TRUE, TRUE,
  'pending', FALSE, FALSE, 64, 'Residential Land'
),
(
  'f6666666-ffff-ffff-ffff-ffffffffffff',
  '33333333-3333-3333-3333-333333333333',
  'Modern 4-Bedroom Luxury Villa in Gacuriro',
  'modern-4-bedroom-luxury-villa-gacuriro-06',
  'Spectacular contemporary residence featuring 4 en-suite bedrooms, open-plan European kitchen, private swimming pool, sunlit terrace, and landscaped gardens.',
  (SELECT id FROM districts WHERE name = 'Gasabo' LIMIT 1),
  (SELECT s.id FROM sectors s JOIN districts d ON s.district_id = d.id WHERE d.name = 'Gasabo' AND s.name = 'Kimironko' LIMIT 1),
  -1.921500, 30.089200, 145000000.00, 115000.00, 750.00, 'sqm',
  '1/02/04/08/6060', TRUE, 'freehold', 'residential', TRUE, TRUE, TRUE,
  'approved', TRUE, TRUE, 890, 'Modern Villa / House'
),
(
  'f7777777-1111-2222-3333-444444444444',
  '33333333-3333-3333-3333-333333333333',
  'Contemporary Family Home with Garden in Rebero',
  'contemporary-family-home-rebero-07',
  'Charming newly built 3-bedroom family home enjoying unobstructed panoramic views of Kigali hills. Spacious lounge, modern fitted kitchen, and fenced compound.',
  (SELECT id FROM districts WHERE name = 'Kicukiro' LIMIT 1),
  (SELECT s.id FROM sectors s JOIN districts d ON s.district_id = d.id WHERE d.name = 'Kicukiro' AND s.name = 'Niboye' LIMIT 1),
  -1.984000, 30.075000, 85000000.00, 68000.00, 520.00, 'sqm',
  '2/04/07/02/7070', TRUE, 'freehold', 'residential', TRUE, TRUE, TRUE,
  'approved', TRUE, FALSE, 645, 'Modern Villa / House'
),
(
  'f8888888-1111-2222-3333-555555555555',
  '33333333-3333-3333-3333-333333333333',
  'Executive Residence & Grounds in Nyarutarama',
  'executive-residence-grounds-nyarutarama-08',
  'Prestigious executive mansion situated in Kigali prime diplomatic neighborhood of Nyarutarama. Features 5 bedrooms, infinity swimming pool, and mature botanical garden.',
  (SELECT id FROM districts WHERE name = 'Gasabo' LIMIT 1),
  (SELECT s.id FROM sectors s JOIN districts d ON s.district_id = d.id WHERE d.name = 'Gasabo' AND s.name = 'Remera' LIMIT 1),
  -1.938000, 30.101000, 280000000.00, 220000.00, 1400.00, 'sqm',
  '1/01/05/11/8080', TRUE, 'freehold', 'residential', TRUE, TRUE, TRUE,
  'approved', TRUE, TRUE, 1420, 'Modern Villa / House'
)
ON CONFLICT (slug) DO NOTHING;

-- 7. LISTING IMAGES (Multi-photo galleries, seeded only if empty)
INSERT INTO listing_images (listing_id, image_url, display_order)
SELECT v.listing_id::uuid, v.image_url, v.display_order
FROM (VALUES
  ('a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', 0),
  ('a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80', 1),
  ('a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 'https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?auto=format&fit=crop&w=1200&q=80', 2),
  ('b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80', 0),
  ('b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80', 1),
  ('c3333333-cccc-cccc-cccc-cccccccccccc', 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80', 0),
  ('c3333333-cccc-cccc-cccc-cccccccccccc', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', 1),
  ('d4444444-dddd-dddd-dddd-dddddddddddd', 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80', 0),
  ('d4444444-dddd-dddd-dddd-dddddddddddd', 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80', 1),
  ('e5555555-eeee-eeee-eeee-eeeeeeeeeeee', 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80', 0),
  ('e5555555-eeee-eeee-eeee-eeeeeeeeeeee', 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=1200&q=80', 1),
  ('f6666666-ffff-ffff-ffff-ffffffffffff', 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1200&q=80', 0),
  ('f6666666-ffff-ffff-ffff-ffffffffffff', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', 1),
  ('f7777777-1111-2222-3333-444444444444', 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&w=1200&q=80', 0),
  ('f7777777-1111-2222-3333-444444444444', 'https://images.unsplash.com/photo-1576941089067-2de3c901e126?auto=format&fit=crop&w=1200&q=80', 1),
  ('f8888888-1111-2222-3333-555555555555', 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=1200&q=80', 0),
  ('f8888888-1111-2222-3333-555555555555', 'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80', 1)
) AS v(listing_id, image_url, display_order)
WHERE NOT EXISTS (
  SELECT 1 FROM listing_images li WHERE li.listing_id = v.listing_id::uuid
);

-- 8. FAVORITES
INSERT INTO favorites (user_id, listing_id) VALUES
  ('44444444-4444-4444-4444-444444444444', 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa'),
  ('44444444-4444-4444-4444-444444444444', 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb')
ON CONFLICT (user_id, listing_id) DO NOTHING;

-- 9. OFFERS
INSERT INTO offers (
  id, listing_id, buyer_id, seller_id, buyer_name, buyer_email, buyer_phone,
  offered_price_rwf, offered_price_usd, down_payment_pct, financing_type, mortgage_bank,
  validity_days, expires_at, contingency_clauses, buyer_notes, status,
  counter_price_rwf, counter_price_usd, counter_notes, countered_at, accepted_at
) VALUES
(
  'f1a2b3c4-5555-4444-3333-222211110001',
  'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '44444444-4444-4444-4444-444444444444',
  '33333333-3333-3333-3333-333333333333',
  'Development Buyer', 'buyer@test.com', '+250789999000',
  42000000.00, 31111.00, 30.00, 'BANK_MORTGAGE', 'Bank of Kigali (BK)',
  7, now() + INTERVAL '5 days',
  '["Official RLMA Cadastral Registry Search (No encumbrance / Nta Nzitizi)","Physical boundary pegging verification with certified surveyor","Spousal marital consent verification under Law N° 27/2021"]'::jsonb,
  'Ready to proceed with immediate 30% earnest deposit once clean title certificate is provided from Irembo.',
  'COUNTERED', 43500000.00, 32222.00,
  'We can accept 43,500,000 RWF provided the down payment is settled via notary escrow within 14 calendar days.',
  now() - INTERVAL '12 hours', NULL
),
(
  'f1a2b3c4-5555-4444-3333-222211110002',
  'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  '44444444-4444-4444-4444-444444444444',
  '33333333-3333-3333-3333-333333333333',
  'Development Buyer', 'buyer@test.com', '+250789999000',
  118000000.00, 87407.00, 100.00, 'CASH', NULL,
  14, now() + INTERVAL '10 days',
  '["Clean RLMA title with no REMA environmental setback dispute","Immediate notary contract signature via Irembo Gov portal"]'::jsonb,
  'Full cash payment ready. Requesting expedited transfer at Gasabo One-Stop Centre.',
  'ACCEPTED', NULL, NULL, NULL, NULL, now() - INTERVAL '1 day'
)
ON CONFLICT (id) DO NOTHING;

-- 10. MESSAGES
INSERT INTO messages (id, listing_id, sender_id, receiver_id, body, is_read, created_at) VALUES
  ('20000000-0000-0000-0000-000000000001', 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-333333333333', 'Hello, I am interested in this Kinyinya plot. Is the title deed ready for transfer and verified by the NLA?', TRUE, now() - INTERVAL '26 hours'),
  ('20000000-0000-0000-0000-000000000002', 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '33333333-3333-3333-3333-333333333333', '44444444-4444-4444-4444-444444444444', 'Hello David! Yes, the UPI certificate (UPI 1/02/03/04/1001) is 100% verified and free of encumbrance. Would you like to schedule a site visit this Saturday morning?', FALSE, now() - INTERVAL '4 hours'),
  ('20000000-0000-0000-0000-000000000003', 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '44444444-4444-4444-4444-444444444444', '33333333-3333-3333-3333-555555555555', 'Hi Cedric, I would like to inquire about the master plan zoning classification for this commercial plot in Kacyiru.', TRUE, now() - INTERVAL '48 hours'),
  ('20000000-0000-0000-0000-000000000004', 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '33333333-3333-3333-3333-555555555555', '44444444-4444-4444-4444-444444444444', 'Hi David! Yes, this parcel is zoned C1 Commercial according to the Kigali Master Plan 2050, allowing G+4 mixed developments.', FALSE, now() - INTERVAL '2 hours')
ON CONFLICT (id) DO NOTHING;

-- 11. PAYMENTS
INSERT INTO payments (id, user_id, listing_id, amount, currency, payment_type, provider, reference_note, confirmed_by, plan_key, status, created_at) VALUES
  ('91111111-1111-1111-1111-111111111111', '33333333-3333-3333-3333-333333333333', 'a1111111-aaaa-aaaa-aaaa-aaaaaaaaaaaa', 35000.00, 'RWF', 'featured_placement', 'momo', 'MOMO-893201', '11111111-1111-1111-1111-111111111111', 'featured_placement', 'completed', now() - INTERVAL '3 days'),
  ('92222222-2222-2222-2222-222222222222', '33333333-3333-3333-3333-555555555555', NULL, 50000.00, 'RWF', 'subscription', 'momo', 'MOMO-482019', '11111111-1111-1111-1111-111111111111', 'subscription_monthly', 'completed', now() - INTERVAL '7 days'),
  ('93333333-3333-3333-3333-333333333333', '33333333-3333-3333-3333-333333333333', 'b2222222-bbbb-bbbb-bbbb-bbbbbbbbbbbb', 15000.00, 'RWF', 'listing_fee', 'card', 'VISA-9021', NULL, 'listing_fee', 'pending', now() - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

-- 12. REPORTS, NOTIFICATIONS & ACTIVITY LOG
INSERT INTO reports (id, listing_id, reporter_id, reporter_email, reason_category, reason, status, created_at) VALUES
  ('30000000-0000-0000-0000-000000000001', 'c3333333-cccc-cccc-cccc-cccccccccccc', '44444444-4444-4444-4444-444444444444', 'buyer@test.com', 'incorrect_info', 'The boundary measurement notes differ slightly from the parcel map.', 'pending', now() - INTERVAL '1 day')
ON CONFLICT (id) DO NOTHING;

INSERT INTO notifications (id, user_id, type, message, related_id, is_read, created_at) VALUES
  ('40000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'new_listing', 'New listing submitted for review: Scenic Hillside Plot in Nyamirambo - Nyarugenge', 'e5555555-eeee-eeee-eeee-eeeeeeeeeeee', FALSE, now() - INTERVAL '2 hours'),
  ('40000000-0000-0000-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'new_user', 'New seller registered: Cedric Mugisha (seller@gwland.com)', '33333333-3333-3333-3333-555555555555', FALSE, now() - INTERVAL '6 hours'),
  ('40000000-0000-0000-0000-000000000003', '22222222-2222-2222-2222-222222222222', 'new_listing', 'New listing submitted for review: Scenic Hillside Plot in Nyamirambo - Nyarugenge', 'e5555555-eeee-eeee-eeee-eeeeeeeeeeee', FALSE, now() - INTERVAL '2 hours')
ON CONFLICT (id) DO NOTHING;

INSERT INTO activity_log (id, user_id, action, detail, created_at) VALUES
  ('50000000-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'listing_approved', 'Approved Prime Residential Plot in Kinyinya - Gasabo', now() - INTERVAL '10 days'),
  ('50000000-0000-0000-0000-000000000002', '33333333-3333-3333-3333-333333333333', 'listing_created', 'Submitted Commercial Land Near Kigali Convention Center', now() - INTERVAL '8 days'),
  ('50000000-0000-0000-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'payment_confirmed', 'Confirmed Featured Placement payment RWF 35,000', now() - INTERVAL '3 days')
ON CONFLICT (id) DO NOTHING;
