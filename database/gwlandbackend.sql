-- ============================================================================
-- GW LAND & CONSTRUCTION — COMPLETE UPDATED POSTGRESQL DATABASE (gw_land_db)
-- ============================================================================
-- Includes:
--   1. Full PostgreSQL schema (30 tables, 13 enums, indexes, triggers)
--   2. Extended features (offers, land valuation support, industrial zoning,
--      agent & super_admin roles, property categories, pricing plans, permissions)
--   3. Complete Rwanda Administrative Locations (5 Provinces, 30 Districts, Sectors)
--   4. Idempotent rich seed data (users, listings, galleries, offers, messages, payments)
--
-- Import on a fresh or existing PostgreSQL database:
--   createdb -U postgres gw_land_db
--   psql -U postgres -d gw_land_db -f database/gwlandbackend.sql
-- ============================================================================


-- ============================================================
-- GW LAND & CONSTRUCTION — COMPLETE DATABASE SCHEMA
-- PostgreSQL 18.4 (synced with gwlandbackend dump + offers/valuation features)
-- ============================================================
-- Run against gw_land_db (or run `npm run db:init` from project root):
--   psql -U postgres -d gw_land_db -f server/db/schema.sql
--   psql -U postgres -d gw_land_db -f server/db/seed_locations.sql
--   psql -U postgres -d gw_land_db -f server/db/seed.sql
-- ============================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ------------------------------------------------------------
-- ENUM TYPES
-- ------------------------------------------------------------
DO $$ BEGIN
  CREATE TYPE user_role AS ENUM ('admin', 'sub_admin', 'seller', 'buyer', 'agent', 'super_admin');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE user_status AS ENUM ('pending', 'approved', 'blocked');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE listing_status AS ENUM ('pending', 'approved', 'rejected', 'sold', 'draft', 'reserved', 'sale_pending', 'inactive');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE size_unit AS ENUM ('sqm', 'hectare');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE tenure_type AS ENUM ('freehold', 'leasehold', 'customary');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE land_use_type AS ENUM ('residential', 'commercial', 'agricultural', 'mixed', 'industrial');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE report_status AS ENUM ('pending', 'reviewed', 'dismissed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE report_reason AS ENUM ('fraudulent', 'incorrect_info', 'already_sold', 'inappropriate', 'duplicate', 'other');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_currency AS ENUM ('RWF', 'USD');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_type AS ENUM ('listing_fee', 'featured_placement', 'subscription');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_provider AS ENUM ('momo', 'card', 'bank_transfer');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE payment_status AS ENUM ('pending', 'completed', 'failed');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

DO $$ BEGIN
  CREATE TYPE subscription_status AS ENUM ('active', 'expired', 'cancelled');
EXCEPTION WHEN duplicate_object THEN NULL; END $$;

-- ------------------------------------------------------------
-- LOCATIONS — Rwanda Provinces, Districts & Sectors
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS provinces (
    id   SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS districts (
    id          SERIAL PRIMARY KEY,
    province_id INTEGER NOT NULL REFERENCES provinces(id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS sectors (
    id          SERIAL PRIMARY KEY,
    district_id INTEGER NOT NULL REFERENCES districts(id) ON DELETE CASCADE,
    name        VARCHAR(100) NOT NULL,
    UNIQUE (district_id, name)
);

-- ------------------------------------------------------------
-- USERS & ACCESS CONTROL
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    role            user_role NOT NULL DEFAULT 'buyer',
    full_name       VARCHAR(150) NOT NULL,
    email           VARCHAR(150) NOT NULL UNIQUE,
    password_hash   VARCHAR(255) NOT NULL,
    phone           VARCHAR(20),
    whatsapp_number VARCHAR(20),
    photo_url       TEXT,
    is_verified     BOOLEAN NOT NULL DEFAULT FALSE,
    status          user_status NOT NULL DEFAULT 'approved',
    google_id       VARCHAR(255) UNIQUE,
    facebook_id     VARCHAR(255) UNIQUE,
    last_login_at   TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_users_role   ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_status ON users(status);

CREATE TABLE IF NOT EXISTS password_reset_tokens (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token      VARCHAR(255) NOT NULL UNIQUE,
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS permissions (
    id          SERIAL PRIMARY KEY,
    code        VARCHAR(100) NOT NULL UNIQUE,
    description TEXT
);

CREATE TABLE IF NOT EXISTS role_permissions (
    role            VARCHAR(50) NOT NULL,
    permission_code VARCHAR(100) NOT NULL,
    PRIMARY KEY (role, permission_code)
);

CREATE TABLE IF NOT EXISTS property_categories (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    is_active   BOOLEAN NOT NULL DEFAULT TRUE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS system_settings (
    setting_key   VARCHAR(100) PRIMARY KEY,
    setting_value TEXT NOT NULL,
    description   TEXT,
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- LISTINGS, IMAGES, DOCUMENTS & STATUS HISTORY
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS listings (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    seller_id        UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    owner_id         UUID REFERENCES users(id) ON DELETE SET NULL,
    title            VARCHAR(200) NOT NULL,
    slug             VARCHAR(220) NOT NULL UNIQUE,
    description      TEXT,
    district_id      INTEGER REFERENCES districts(id),
    sector_id        INTEGER REFERENCES sectors(id),
    address          TEXT,
    latitude         NUMERIC(10,6),
    longitude        NUMERIC(10,6),
    price_rwf        NUMERIC(14,2),
    price_usd        NUMERIC(14,2),
    currency         VARCHAR(10) NOT NULL DEFAULT 'RWF',
    size_value       NUMERIC(12,2),
    size_unit        size_unit NOT NULL DEFAULT 'sqm',
    bedrooms         INTEGER DEFAULT 0,
    bathrooms        INTEGER DEFAULT 0,
    category         VARCHAR(100) DEFAULT 'Residential Land',
    upi              VARCHAR(50),
    upi_verified     BOOLEAN NOT NULL DEFAULT FALSE,
    tenure_type      tenure_type,
    land_use         land_use_type,
    has_road_access  BOOLEAN NOT NULL DEFAULT FALSE,
    has_water        BOOLEAN NOT NULL DEFAULT FALSE,
    has_electricity  BOOLEAN NOT NULL DEFAULT FALSE,
    status           listing_status NOT NULL DEFAULT 'pending',
    rejection_reason TEXT,
    is_featured      BOOLEAN NOT NULL DEFAULT FALSE,
    is_premium       BOOLEAN NOT NULL DEFAULT FALSE,
    view_count       INTEGER NOT NULL DEFAULT 0,
    created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
    CONSTRAINT chk_price_present CHECK (price_rwf IS NOT NULL OR price_usd IS NOT NULL)
);

CREATE INDEX IF NOT EXISTS idx_listings_status    ON listings(status);
CREATE INDEX IF NOT EXISTS idx_listings_district  ON listings(district_id);
CREATE INDEX IF NOT EXISTS idx_listings_sector    ON listings(sector_id);
CREATE INDEX IF NOT EXISTS idx_listings_seller    ON listings(seller_id);
CREATE INDEX IF NOT EXISTS idx_listings_featured  ON listings(is_featured);
CREATE INDEX IF NOT EXISTS idx_listings_price_rwf ON listings(price_rwf);

CREATE TABLE IF NOT EXISTS listing_images (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id    UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    image_url     TEXT NOT NULL,
    display_order INTEGER NOT NULL DEFAULT 0,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_listing_images_listing ON listing_images(listing_id);

CREATE TABLE IF NOT EXISTS listing_documents (
    id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id     UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    document_url   TEXT NOT NULL,
    document_label VARCHAR(150),
    created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS property_status_history (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id      UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    previous_status VARCHAR(50),
    new_status      VARCHAR(50) NOT NULL,
    changed_by      UUID REFERENCES users(id) ON DELETE SET NULL,
    reason          TEXT,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- STRUCTURED OFFERS & NEGOTIATIONS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS offers (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id          UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    buyer_id            UUID REFERENCES users(id) ON DELETE SET NULL,
    seller_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    buyer_name          VARCHAR(150) NOT NULL,
    buyer_email         VARCHAR(150) NOT NULL,
    buyer_phone         VARCHAR(30),
    offered_price_rwf   NUMERIC(14,2) NOT NULL,
    offered_price_usd   NUMERIC(14,2),
    down_payment_pct    NUMERIC(5,2) NOT NULL DEFAULT 20.00,
    financing_type      VARCHAR(30) NOT NULL DEFAULT 'CASH',
    mortgage_bank       VARCHAR(150),
    validity_days       INTEGER NOT NULL DEFAULT 7,
    expires_at          TIMESTAMPTZ NOT NULL,
    contingency_clauses JSONB NOT NULL DEFAULT '[]'::jsonb,
    buyer_notes         TEXT,
    status              VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    counter_price_rwf   NUMERIC(14,2),
    counter_price_usd   NUMERIC(14,2),
    counter_notes       TEXT,
    countered_at        TIMESTAMPTZ,
    accepted_at         TIMESTAMPTZ,
    rejected_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_offers_listing ON offers(listing_id);
CREATE INDEX IF NOT EXISTS idx_offers_buyer   ON offers(buyer_id);
CREATE INDEX IF NOT EXISTS idx_offers_seller  ON offers(seller_id);
CREATE INDEX IF NOT EXISTS idx_offers_status  ON offers(status);

-- ------------------------------------------------------------
-- MESSAGING, SUPPORT, REPORTS & FAVORITES
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS messages (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id  UUID REFERENCES listings(id) ON DELETE SET NULL,
    sender_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body        TEXT NOT NULL,
    is_read     BOOLEAN NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_messages_receiver ON messages(receiver_id, is_read);
CREATE INDEX IF NOT EXISTS idx_messages_listing  ON messages(listing_id);

CREATE TABLE IF NOT EXISTS reports (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id      UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    reporter_id     UUID REFERENCES users(id) ON DELETE SET NULL,
    reporter_email  VARCHAR(150),
    reason_category report_reason NOT NULL DEFAULT 'other',
    reason          TEXT,
    status          report_status NOT NULL DEFAULT 'pending',
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS favorites (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    listing_id UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (user_id, listing_id)
);

CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);

CREATE TABLE IF NOT EXISTS support_conversations (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    agent_id   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    subject    VARCHAR(200) NOT NULL,
    listing_id UUID REFERENCES listings(id) ON DELETE SET NULL,
    status     VARCHAR(20) NOT NULL DEFAULT 'open',
    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_conv_agent ON support_conversations(agent_id);

CREATE TABLE IF NOT EXISTS support_messages (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    conversation_id UUID NOT NULL REFERENCES support_conversations(id) ON DELETE CASCADE,
    sender_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    body            TEXT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_support_msg_conv ON support_messages(conversation_id);

-- ------------------------------------------------------------
-- PAYMENTS, PRICING PLANS, SUBSCRIPTIONS, TOURS, PURCHASES & TRANSACTIONS
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS payments (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id                 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    listing_id              UUID REFERENCES listings(id) ON DELETE SET NULL,
    amount                  NUMERIC(14,2) NOT NULL,
    currency                payment_currency NOT NULL DEFAULT 'RWF',
    payment_type            payment_type NOT NULL,
    provider                payment_provider NOT NULL DEFAULT 'momo',
    provider_transaction_id VARCHAR(150),
    reference_note          TEXT,
    confirmed_by            UUID REFERENCES users(id) ON DELETE SET NULL,
    plan_key                VARCHAR(50),
    status                  payment_status NOT NULL DEFAULT 'pending',
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_user   ON payments(user_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

CREATE TABLE IF NOT EXISTS pricing_plans (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    plan_key      VARCHAR(50) NOT NULL UNIQUE,
    label         VARCHAR(150) NOT NULL,
    description   TEXT,
    amount_rwf    NUMERIC(14,2) NOT NULL,
    amount_usd    NUMERIC(14,2),
    billing_cycle VARCHAR(20),
    is_active     BOOLEAN NOT NULL DEFAULT TRUE,
    updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscriptions (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    plan_name     VARCHAR(100) NOT NULL,
    price         NUMERIC(14,2) NOT NULL,
    currency      payment_currency NOT NULL DEFAULT 'RWF',
    billing_cycle VARCHAR(20) NOT NULL DEFAULT 'monthly',
    start_date    DATE NOT NULL,
    end_date      DATE NOT NULL,
    status        subscription_status NOT NULL DEFAULT 'active',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_subscriptions_user ON subscriptions(user_id);

CREATE TABLE IF NOT EXISTS tour_requests (
    id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id        UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    customer_id       UUID REFERENCES users(id) ON DELETE SET NULL,
    full_name         VARCHAR(150) NOT NULL,
    email             VARCHAR(150) NOT NULL,
    phone             VARCHAR(30) NOT NULL,
    requested_date    DATE NOT NULL,
    requested_time    VARCHAR(30) NOT NULL,
    tour_fee          NUMERIC(14,2) NOT NULL DEFAULT 5000.00,
    payment_option    VARCHAR(30) NOT NULL DEFAULT 'pay_before_visit',
    payment_status    VARCHAR(30) NOT NULL DEFAULT 'pending',
    tour_status       VARCHAR(30) NOT NULL DEFAULT 'pending',
    payment_reference VARCHAR(150),
    created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_tour_requests_customer ON tour_requests(customer_id);
CREATE INDEX IF NOT EXISTS idx_tour_requests_listing  ON tour_requests(listing_id);

CREATE TABLE IF NOT EXISTS purchase_requests (
    id                         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id                 UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    buyer_id                   UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    full_name                  VARCHAR(150) NOT NULL,
    email                      VARCHAR(150) NOT NULL,
    phone                      VARCHAR(30) NOT NULL,
    property_price             NUMERIC(14,2) NOT NULL,
    initial_payment            NUMERIC(14,2) NOT NULL,
    remaining_balance          NUMERIC(14,2) NOT NULL,
    initial_payment_percentage NUMERIC(5,2) NOT NULL DEFAULT 50.00,
    payment_status             VARCHAR(30) NOT NULL DEFAULT 'pending',
    request_status             VARCHAR(30) NOT NULL DEFAULT 'pending_review',
    message                    TEXT,
    reservation_expires_at     TIMESTAMPTZ,
    created_at                 TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                 TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_purchase_requests_buyer   ON purchase_requests(buyer_id);
CREATE INDEX IF NOT EXISTS idx_purchase_requests_listing ON purchase_requests(listing_id);

CREATE TABLE IF NOT EXISTS ownership_records (
    id                        UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id                UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    previous_owner_id         UUID REFERENCES users(id) ON DELETE SET NULL,
    agent_id                  UUID REFERENCES users(id) ON DELETE SET NULL,
    buyer_id                  UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    purchase_price            NUMERIC(14,2) NOT NULL,
    amount_paid               NUMERIC(14,2) NOT NULL,
    remaining_balance         NUMERIC(14,2) NOT NULL,
    payment_status            VARCHAR(30) NOT NULL DEFAULT 'paid',
    transaction_status        VARCHAR(30) NOT NULL DEFAULT 'completed',
    ownership_transfer_status VARCHAR(30) NOT NULL DEFAULT 'transferred',
    ownership_document_url    TEXT,
    approved_by               UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at                TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at                TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ownership_records_buyer   ON ownership_records(buyer_id);
CREATE INDEX IF NOT EXISTS idx_ownership_records_listing ON ownership_records(listing_id);

CREATE TABLE IF NOT EXISTS transactions (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_type    VARCHAR(50) NOT NULL,
    amount              NUMERIC(14,2) NOT NULL,
    currency            VARCHAR(10) NOT NULL DEFAULT 'RWF',
    user_id             UUID REFERENCES users(id) ON DELETE SET NULL,
    listing_id          UUID REFERENCES listings(id) ON DELETE SET NULL,
    tour_request_id     UUID REFERENCES tour_requests(id) ON DELETE SET NULL,
    purchase_request_id UUID REFERENCES purchase_requests(id) ON DELETE SET NULL,
    payment_provider    VARCHAR(50) DEFAULT 'platform',
    provider_reference  VARCHAR(150),
    status              VARCHAR(30) NOT NULL DEFAULT 'pending',
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(transaction_type);
CREATE INDEX IF NOT EXISTS idx_transactions_user ON transactions(user_id);

CREATE TABLE IF NOT EXISTS commissions (
    id                      UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    transaction_id          UUID REFERENCES transactions(id) ON DELETE SET NULL,
    listing_id              UUID REFERENCES listings(id) ON DELETE SET NULL,
    agent_id                UUID REFERENCES users(id) ON DELETE SET NULL,
    property_price          NUMERIC(14,2) NOT NULL,
    agent_commission_rate   NUMERIC(5,2) NOT NULL DEFAULT 3.00,
    agent_commission_amount NUMERIC(14,2) NOT NULL,
    platform_fee_rate       NUMERIC(5,2) NOT NULL DEFAULT 1.00,
    platform_fee_amount     NUMERIC(14,2) NOT NULL,
    owner_amount            NUMERIC(14,2) NOT NULL,
    status                  VARCHAR(30) NOT NULL DEFAULT 'pending',
    created_at              TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- NOTIFICATIONS, AUDIT LOG & NEWSLETTER
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS notifications (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type       VARCHAR(50) NOT NULL,
    message    TEXT NOT NULL,
    related_id UUID,
    is_read    BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id, is_read);

CREATE TABLE IF NOT EXISTS activity_log (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id    UUID REFERENCES users(id) ON DELETE SET NULL,
    action     VARCHAR(50) NOT NULL,
    detail     TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_activity_log_user    ON activity_log(user_id);
CREATE INDEX IF NOT EXISTS idx_activity_log_created ON activity_log(created_at);

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
    id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email      VARCHAR(150) NOT NULL UNIQUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ------------------------------------------------------------
-- AUTO-UPDATE "updated_at" TRIGGERS
-- ------------------------------------------------------------
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
    BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_listings_updated_at ON listings;
CREATE TRIGGER trg_listings_updated_at
    BEFORE UPDATE ON listings
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_offers_updated_at ON offers;
CREATE TRIGGER trg_offers_updated_at
    BEFORE UPDATE ON offers
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_payments_updated_at ON payments;
CREATE TRIGGER trg_payments_updated_at
    BEFORE UPDATE ON payments
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_purchase_requests_updated_at ON purchase_requests;
CREATE TRIGGER trg_purchase_requests_updated_at
    BEFORE UPDATE ON purchase_requests
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_support_conversations_updated_at ON support_conversations;
CREATE TRIGGER trg_support_conversations_updated_at
    BEFORE UPDATE ON support_conversations
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_system_settings_updated_at ON system_settings;
CREATE TRIGGER trg_system_settings_updated_at
    BEFORE UPDATE ON system_settings
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_tour_requests_updated_at ON tour_requests;
CREATE TRIGGER trg_tour_requests_updated_at
    BEFORE UPDATE ON tour_requests
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();

DROP TRIGGER IF EXISTS trg_ownership_records_updated_at ON ownership_records;
CREATE TRIGGER trg_ownership_records_updated_at
    BEFORE UPDATE ON ownership_records
    FOR EACH ROW EXECUTE FUNCTION set_updated_at();


-- === MIGRATION 005: OFFERS & EXTENDED FEATURES ===

-- Migration 005: Structured Land Acquisition Offers & Extended Zoning/Roles
-- Safe to run repeatedly on an existing gw_land_db instance (including gwlandbackend.sql restores).

ALTER TYPE land_use_type ADD VALUE IF NOT EXISTS 'industrial';
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'agent';
ALTER TYPE user_role ADD VALUE IF NOT EXISTS 'super_admin';
ALTER TYPE listing_status ADD VALUE IF NOT EXISTS 'draft';
ALTER TYPE listing_status ADD VALUE IF NOT EXISTS 'reserved';
ALTER TYPE listing_status ADD VALUE IF NOT EXISTS 'sale_pending';
ALTER TYPE listing_status ADD VALUE IF NOT EXISTS 'inactive';

CREATE TABLE IF NOT EXISTS offers (
    id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    listing_id          UUID NOT NULL REFERENCES listings(id) ON DELETE CASCADE,
    buyer_id            UUID REFERENCES users(id) ON DELETE SET NULL,
    seller_id           UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    buyer_name          VARCHAR(150) NOT NULL,
    buyer_email         VARCHAR(150) NOT NULL,
    buyer_phone         VARCHAR(30),
    offered_price_rwf   NUMERIC(14,2) NOT NULL,
    offered_price_usd   NUMERIC(14,2),
    down_payment_pct    NUMERIC(5,2) NOT NULL DEFAULT 20.00,
    financing_type      VARCHAR(30) NOT NULL DEFAULT 'CASH',
    mortgage_bank       VARCHAR(150),
    validity_days       INTEGER NOT NULL DEFAULT 7,
    expires_at          TIMESTAMPTZ NOT NULL,
    contingency_clauses JSONB NOT NULL DEFAULT '[]'::jsonb,
    buyer_notes         TEXT,
    status              VARCHAR(30) NOT NULL DEFAULT 'PENDING',
    counter_price_rwf   NUMERIC(14,2),
    counter_price_usd   NUMERIC(14,2),
    counter_notes       TEXT,
    countered_at        TIMESTAMPTZ,
    accepted_at         TIMESTAMPTZ,
    rejected_at         TIMESTAMPTZ,
    created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_offers_listing ON offers(listing_id);
CREATE INDEX IF NOT EXISTS idx_offers_buyer   ON offers(buyer_id);
CREATE INDEX IF NOT EXISTS idx_offers_seller  ON offers(seller_id);
CREATE INDEX IF NOT EXISTS idx_offers_status  ON offers(status);

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_proc WHERE proname = 'set_updated_at') THEN
        DROP TRIGGER IF EXISTS trg_offers_updated_at ON offers;
        CREATE TRIGGER trg_offers_updated_at
            BEFORE UPDATE ON offers
            FOR EACH ROW EXECUTE FUNCTION set_updated_at();
    END IF;
END $$;


-- === RWANDA LOCATIONS (IDEMPOTENT) ===

-- ============================================================
-- RWANDA LOCATIONS SEED — Provinces, Districts, Sectors
-- Transcribed directly from the official administrative list.
-- Run this AFTER schema.sql, against an empty locations setup.
-- ============================================================

-- Clear any previous starter/partial location data first

-- ---------- PROVINCES ----------
INSERT INTO provinces (name) VALUES
    ('City of Kigali'),
    ('Eastern Province'),
    ('Northern Province'),
    ('Southern Province'),
    ('Western Province')
ON CONFLICT DO NOTHING;

-- ---------- DISTRICTS ----------
INSERT INTO districts (province_id, name) VALUES
    ((SELECT id FROM provinces WHERE name = 'City of Kigali'), 'Gasabo'),
    ((SELECT id FROM provinces WHERE name = 'City of Kigali'), 'Kicukiro'),
    ((SELECT id FROM provinces WHERE name = 'City of Kigali'), 'Nyarugenge'),
    ((SELECT id FROM provinces WHERE name = 'Eastern Province'), 'Bugesera'),
    ((SELECT id FROM provinces WHERE name = 'Eastern Province'), 'Gatsibo'),
    ((SELECT id FROM provinces WHERE name = 'Eastern Province'), 'Kayonza'),
    ((SELECT id FROM provinces WHERE name = 'Eastern Province'), 'Kirehe'),
    ((SELECT id FROM provinces WHERE name = 'Eastern Province'), 'Ngoma'),
    ((SELECT id FROM provinces WHERE name = 'Eastern Province'), 'Nyagatare'),
    ((SELECT id FROM provinces WHERE name = 'Eastern Province'), 'Rwamagana'),
    ((SELECT id FROM provinces WHERE name = 'Northern Province'), 'Burera'),
    ((SELECT id FROM provinces WHERE name = 'Northern Province'), 'Gakenke'),
    ((SELECT id FROM provinces WHERE name = 'Northern Province'), 'Gicumbi'),
    ((SELECT id FROM provinces WHERE name = 'Northern Province'), 'Musanze'),
    ((SELECT id FROM provinces WHERE name = 'Northern Province'), 'Rulindo'),
    ((SELECT id FROM provinces WHERE name = 'Southern Province'), 'Gisagara'),
    ((SELECT id FROM provinces WHERE name = 'Southern Province'), 'Huye'),
    ((SELECT id FROM provinces WHERE name = 'Southern Province'), 'Kamonyi'),
    ((SELECT id FROM provinces WHERE name = 'Southern Province'), 'Muhanga'),
    ((SELECT id FROM provinces WHERE name = 'Southern Province'), 'Nyamagabe'),
    ((SELECT id FROM provinces WHERE name = 'Southern Province'), 'Nyanza'),
    ((SELECT id FROM provinces WHERE name = 'Southern Province'), 'Nyaruguru'),
    ((SELECT id FROM provinces WHERE name = 'Southern Province'), 'Ruhango'),
    ((SELECT id FROM provinces WHERE name = 'Western Province'), 'Karongi'),
    ((SELECT id FROM provinces WHERE name = 'Western Province'), 'Ngororero'),
    ((SELECT id FROM provinces WHERE name = 'Western Province'), 'Nyabihu'),
    ((SELECT id FROM provinces WHERE name = 'Western Province'), 'Nyamasheke'),
    ((SELECT id FROM provinces WHERE name = 'Western Province'), 'Rubavu'),
    ((SELECT id FROM provinces WHERE name = 'Western Province'), 'Rusizi'),
    ((SELECT id FROM provinces WHERE name = 'Western Province'), 'Rutsiro')
ON CONFLICT DO NOTHING;

-- ---------- SECTORS ----------
INSERT INTO sectors (district_id, name) VALUES
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Bumbogo'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Gatsata'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Gikomero'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Gisozi'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Jabana'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Kinyinya'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Jali'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Kacyiru'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Kimironko'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Nduba'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Rusororo'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Rutunga'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Kigarama'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Remera'),
    ((SELECT id FROM districts WHERE name = 'Gasabo'), 'Ndera'),
    ((SELECT id FROM districts WHERE name = 'Kicukiro'), 'Gahanga'),
    ((SELECT id FROM districts WHERE name = 'Kicukiro'), 'Gatenga'),
    ((SELECT id FROM districts WHERE name = 'Kicukiro'), 'Gikondo'),
    ((SELECT id FROM districts WHERE name = 'Kicukiro'), 'Kagarama'),
    ((SELECT id FROM districts WHERE name = 'Kicukiro'), 'Kanombe'),
    ((SELECT id FROM districts WHERE name = 'Kicukiro'), 'Kicukiro'),
    ((SELECT id FROM districts WHERE name = 'Kicukiro'), 'Masaka'),
    ((SELECT id FROM districts WHERE name = 'Kicukiro'), 'Niboye'),
    ((SELECT id FROM districts WHERE name = 'Kicukiro'), 'Nyarunga'),
    ((SELECT id FROM districts WHERE name = 'Nyarugenge'), 'Gitega'),
    ((SELECT id FROM districts WHERE name = 'Nyarugenge'), 'Kanzenze'),
    ((SELECT id FROM districts WHERE name = 'Nyarugenge'), 'Kanyinya'),
    ((SELECT id FROM districts WHERE name = 'Nyarugenge'), 'Kigali'),
    ((SELECT id FROM districts WHERE name = 'Nyarugenge'), 'Kimisagara'),
    ((SELECT id FROM districts WHERE name = 'Nyarugenge'), 'Mageragere'),
    ((SELECT id FROM districts WHERE name = 'Nyarugenge'), 'Muhima'),
    ((SELECT id FROM districts WHERE name = 'Nyarugenge'), 'Nyakabanda'),
    ((SELECT id FROM districts WHERE name = 'Nyarugenge'), 'Nyamirambo'),
    ((SELECT id FROM districts WHERE name = 'Nyarugenge'), 'Rwezamenyo'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Gashora'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Juru'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Kamabuye'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Mayange'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Musenyi'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Mwogo'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Ngeruka'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Ntarama'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Rilima'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Ruhango'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Rweru'),
    ((SELECT id FROM districts WHERE name = 'Bugesera'), 'Shyara'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Gasange'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Gatsibo'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Gitoki'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Kabarore'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Kageyo'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Kiramuruzi'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Kiziguro'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Muhura'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Murambi'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Ngarama'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Nyagihanga'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Remera'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Rugarama'),
    ((SELECT id FROM districts WHERE name = 'Gatsibo'), 'Rwimbogo'),
    ((SELECT id FROM districts WHERE name = 'Kayonza'), 'Gahini'),
    ((SELECT id FROM districts WHERE name = 'Kayonza'), 'Kabare'),
    ((SELECT id FROM districts WHERE name = 'Kayonza'), 'Kabarondo'),
    ((SELECT id FROM districts WHERE name = 'Kayonza'), 'Mukarange'),
    ((SELECT id FROM districts WHERE name = 'Kayonza'), 'Murundi'),
    ((SELECT id FROM districts WHERE name = 'Kayonza'), 'Mwiri'),
    ((SELECT id FROM districts WHERE name = 'Kayonza'), 'Ndego'),
    ((SELECT id FROM districts WHERE name = 'Kayonza'), 'Nyamirama'),
    ((SELECT id FROM districts WHERE name = 'Kayonza'), 'Rukara'),
    ((SELECT id FROM districts WHERE name = 'Kayonza'), 'Ruramira'),
    ((SELECT id FROM districts WHERE name = 'Kayonza'), 'Rwinkwavu'),
    ((SELECT id FROM districts WHERE name = 'Kirehe'), 'Gahara'),
    ((SELECT id FROM districts WHERE name = 'Kirehe'), 'Gatore'),
    ((SELECT id FROM districts WHERE name = 'Kirehe'), 'Kigarama'),
    ((SELECT id FROM districts WHERE name = 'Kirehe'), 'Kigina'),
    ((SELECT id FROM districts WHERE name = 'Kirehe'), 'Kirehe'),
    ((SELECT id FROM districts WHERE name = 'Kirehe'), 'Musaza'),
    ((SELECT id FROM districts WHERE name = 'Kirehe'), 'Mpanga'),
    ((SELECT id FROM districts WHERE name = 'Kirehe'), 'Nasho'),
    ((SELECT id FROM districts WHERE name = 'Kirehe'), 'Nyamugari'),
    ((SELECT id FROM districts WHERE name = 'Kirehe'), 'Nyarubuye'),
    ((SELECT id FROM districts WHERE name = 'Ngoma'), 'Gashanda'),
    ((SELECT id FROM districts WHERE name = 'Ngoma'), 'Jarama'),
    ((SELECT id FROM districts WHERE name = 'Ngoma'), 'Karembo'),
    ((SELECT id FROM districts WHERE name = 'Ngoma'), 'Kazo'),
    ((SELECT id FROM districts WHERE name = 'Ngoma'), 'Kibungo'),
    ((SELECT id FROM districts WHERE name = 'Ngoma'), 'Mugesera'),
    ((SELECT id FROM districts WHERE name = 'Ngoma'), 'Murama'),
    ((SELECT id FROM districts WHERE name = 'Ngoma'), 'Mutenderi'),
    ((SELECT id FROM districts WHERE name = 'Ngoma'), 'Remera'),
    ((SELECT id FROM districts WHERE name = 'Ngoma'), 'Rukira'),
    ((SELECT id FROM districts WHERE name = 'Ngoma'), 'Rurenge'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Bufunda'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Gatunda'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Karangazi'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Katabagemu'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Kiyombe'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Matimba'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Mimuli'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Musheri'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Nyagatare'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Rukomo'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Rwempasha'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Rwimiyaga'),
    ((SELECT id FROM districts WHERE name = 'Nyagatare'), 'Tabagwe'),
    ((SELECT id FROM districts WHERE name = 'Rwamagana'), 'Fumbwe'),
    ((SELECT id FROM districts WHERE name = 'Rwamagana'), 'Gahengeri'),
    ((SELECT id FROM districts WHERE name = 'Rwamagana'), 'Gishari'),
    ((SELECT id FROM districts WHERE name = 'Rwamagana'), 'Karenge'),
    ((SELECT id FROM districts WHERE name = 'Rwamagana'), 'Kigabiro'),
    ((SELECT id FROM districts WHERE name = 'Rwamagana'), 'Muyumbu'),
    ((SELECT id FROM districts WHERE name = 'Rwamagana'), 'Mwulire'),
    ((SELECT id FROM districts WHERE name = 'Rwamagana'), 'Nyakariro'),
    ((SELECT id FROM districts WHERE name = 'Rwamagana'), 'Nzige'),
    ((SELECT id FROM districts WHERE name = 'Rwamagana'), 'Rubona'),
    ((SELECT id FROM districts WHERE name = 'Rwamagana'), 'Ruhunda'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Bungwe'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Butaro'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Cyanika'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Cyeru'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Gahunga'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Gatebe'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Gitovu'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Kagogo'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Kinoni'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Kinyababa'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Kivuye'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Nemba'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Rugarama'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Ruhunde'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Rusarabuye'),
    ((SELECT id FROM districts WHERE name = 'Burera'), 'Rwerere'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Busengo'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Coko'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Cyabingo'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Gakenke'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Gashenyi'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Mugunga'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Janja'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Kaboba'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Karambo'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Kivuruga'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Mataba'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Minazi'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Muhondo'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Muyongwe'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Muzo'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Nemba'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Ruli'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Rusasa'),
    ((SELECT id FROM districts WHERE name = 'Gakenke'), 'Sharita'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Bukure'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Bwisige'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Byumba'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Cyumba'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Giti'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Kaniga'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Manyagiro'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Miyove'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Mukarange'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Muko'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Mutete'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Nyamiyaga'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Nyankenke'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Rubaya'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Rukomo'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Rushaki'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Rutongo'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Shangasha'),
    ((SELECT id FROM districts WHERE name = 'Gicumbi'), 'Mukamira'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Busogo'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Cyuve'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Gacaca'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Gataraga'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Kimonyi'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Kinigi'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Muhoza'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Muko'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Musanze'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Nkotsi'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Nyange'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Remera'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Rwaza'),
    ((SELECT id FROM districts WHERE name = 'Musanze'), 'Shingiro'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Base'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Burega'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Bushoki'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Buyoga'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Cyinzuzi'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Cyungo'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Kisaro'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Masoro'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Mbazi'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Murambi'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Ngoma'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Ntarabana'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Rukozo'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Rusiga'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Shyorongi'),
    ((SELECT id FROM districts WHERE name = 'Rulindo'), 'Tumba'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Gikonko'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Gishubi'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Kansi'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Kibilizi'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Kigembe'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Mamba'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Muganza'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Mugombwa'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Mukindo'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Ndora'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Nyanza'),
    ((SELECT id FROM districts WHERE name = 'Gisagara'), 'Save'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Gishamvu'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Karama'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Kigoma'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Kinazi'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Maraba'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Mbazi'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Mukura'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Ngoma'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Ruhashya'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Rusatira'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Rwaniro'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Simbi'),
    ((SELECT id FROM districts WHERE name = 'Huye'), 'Tumba'),
    ((SELECT id FROM districts WHERE name = 'Kamonyi'), 'Gacurabwenge'),
    ((SELECT id FROM districts WHERE name = 'Kamonyi'), 'Karama'),
    ((SELECT id FROM districts WHERE name = 'Kamonyi'), 'Kayenzi'),
    ((SELECT id FROM districts WHERE name = 'Kamonyi'), 'Kibanda'),
    ((SELECT id FROM districts WHERE name = 'Kamonyi'), 'Musambira'),
    ((SELECT id FROM districts WHERE name = 'Kamonyi'), 'Ngamba'),
    ((SELECT id FROM districts WHERE name = 'Kamonyi'), 'Nyamiyaga'),
    ((SELECT id FROM districts WHERE name = 'Kamonyi'), 'Nyarubaka'),
    ((SELECT id FROM districts WHERE name = 'Kamonyi'), 'Rugalika'),
    ((SELECT id FROM districts WHERE name = 'Kamonyi'), 'Rukoma'),
    ((SELECT id FROM districts WHERE name = 'Kamonyi'), 'Runda'),
    ((SELECT id FROM districts WHERE name = 'Muhanga'), 'Cyeza'),
    ((SELECT id FROM districts WHERE name = 'Muhanga'), 'Kabacuzi'),
    ((SELECT id FROM districts WHERE name = 'Muhanga'), 'Kibangu'),
    ((SELECT id FROM districts WHERE name = 'Muhanga'), 'Kiyumba'),
    ((SELECT id FROM districts WHERE name = 'Muhanga'), 'Muhanga'),
    ((SELECT id FROM districts WHERE name = 'Muhanga'), 'Mushishiro'),
    ((SELECT id FROM districts WHERE name = 'Muhanga'), 'Nyamabuye'),
    ((SELECT id FROM districts WHERE name = 'Muhanga'), 'Nyarusange'),
    ((SELECT id FROM districts WHERE name = 'Muhanga'), 'Rongi'),
    ((SELECT id FROM districts WHERE name = 'Muhanga'), 'Rutobwe'),
    ((SELECT id FROM districts WHERE name = 'Muhanga'), 'Shyogwe'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Buruhukiro'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Cyanika'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Gatare'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Kaduha'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Kamegeri'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Kibirizi'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Kibumbwe'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Kitabi'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Mbazi'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Mugano'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Musange'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Musebeya'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Mushubi'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Nyamagabe'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Nyanza'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Tare'),
    ((SELECT id FROM districts WHERE name = 'Nyamagabe'), 'Uwinkingi'),
    ((SELECT id FROM districts WHERE name = 'Nyanza'), 'Busasamana'),
    ((SELECT id FROM districts WHERE name = 'Nyanza'), 'Busoro'),
    ((SELECT id FROM districts WHERE name = 'Nyanza'), 'Cyabakamyi'),
    ((SELECT id FROM districts WHERE name = 'Nyanza'), 'Kibirizi'),
    ((SELECT id FROM districts WHERE name = 'Nyanza'), 'Kigoma'),
    ((SELECT id FROM districts WHERE name = 'Nyanza'), 'Mukingo'),
    ((SELECT id FROM districts WHERE name = 'Nyanza'), 'Muyira'),
    ((SELECT id FROM districts WHERE name = 'Nyanza'), 'Ntyazo'),
    ((SELECT id FROM districts WHERE name = 'Nyanza'), 'Nyagisozi'),
    ((SELECT id FROM districts WHERE name = 'Nyanza'), 'Rwabicuma'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Cyahinda'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Busanze'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Kibeho'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Kivu'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Mata'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Muganza'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Munini'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Ngera'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Ngoma'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Nyabimata'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Nyagisozi'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Ruheru'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Ruramba'),
    ((SELECT id FROM districts WHERE name = 'Nyaruguru'), 'Rusenge'),
    ((SELECT id FROM districts WHERE name = 'Ruhango'), 'Bweramana'),
    ((SELECT id FROM districts WHERE name = 'Ruhango'), 'Byimana'),
    ((SELECT id FROM districts WHERE name = 'Ruhango'), 'Kabagari'),
    ((SELECT id FROM districts WHERE name = 'Ruhango'), 'Kinazi'),
    ((SELECT id FROM districts WHERE name = 'Ruhango'), 'Mbuye'),
    ((SELECT id FROM districts WHERE name = 'Ruhango'), 'Mwendo'),
    ((SELECT id FROM districts WHERE name = 'Ruhango'), 'Ntongwe'),
    ((SELECT id FROM districts WHERE name = 'Ruhango'), 'Ruhango'),
    ((SELECT id FROM districts WHERE name = 'Ruhango'), 'Ruhande'),
    ((SELECT id FROM districts WHERE name = 'Karongi'), 'Bwishyura'),
    ((SELECT id FROM districts WHERE name = 'Karongi'), 'Gishyita'),
    ((SELECT id FROM districts WHERE name = 'Karongi'), 'Gitesi'),
    ((SELECT id FROM districts WHERE name = 'Karongi'), 'Mubuga'),
    ((SELECT id FROM districts WHERE name = 'Karongi'), 'Murambi'),
    ((SELECT id FROM districts WHERE name = 'Karongi'), 'Mutuntu'),
    ((SELECT id FROM districts WHERE name = 'Karongi'), 'Rubengera'),
    ((SELECT id FROM districts WHERE name = 'Karongi'), 'Rugabano'),
    ((SELECT id FROM districts WHERE name = 'Karongi'), 'Ruganda'),
    ((SELECT id FROM districts WHERE name = 'Karongi'), 'Rwankuba'),
    ((SELECT id FROM districts WHERE name = 'Karongi'), 'Twumba'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Bwira'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Gatumba'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Hindiro'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Kabaya'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Kageyo'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Kavumu'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Matyazo'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Muhororo'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Ndaro'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Ngororero'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Nyange'),
    ((SELECT id FROM districts WHERE name = 'Ngororero'), 'Sovu'),
    ((SELECT id FROM districts WHERE name = 'Nyabihu'), 'Jenda'),
    ((SELECT id FROM districts WHERE name = 'Nyabihu'), 'Jomba'),
    ((SELECT id FROM districts WHERE name = 'Nyabihu'), 'Kabatwa'),
    ((SELECT id FROM districts WHERE name = 'Nyabihu'), 'Karago'),
    ((SELECT id FROM districts WHERE name = 'Nyabihu'), 'Kintobo'),
    ((SELECT id FROM districts WHERE name = 'Nyabihu'), 'Mukamira'),
    ((SELECT id FROM districts WHERE name = 'Nyabihu'), 'Muringa'),
    ((SELECT id FROM districts WHERE name = 'Nyabihu'), 'Rambura'),
    ((SELECT id FROM districts WHERE name = 'Nyabihu'), 'Rugera'),
    ((SELECT id FROM districts WHERE name = 'Nyabihu'), 'Shyira'),
    ((SELECT id FROM districts WHERE name = 'Nyabihu'), 'Turemure'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Bushenge'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Cyato'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Gihombo'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Kagano'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Kanjongo'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Karambi'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Karengera'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Kimbogo'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Ruharambuga'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Mahembe'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Nyabitekeri'),
    ((SELECT id FROM districts WHERE name = 'Nyamasheke'), 'Shangi'),
    ((SELECT id FROM districts WHERE name = 'Rubavu'), 'Bugeshi'),
    ((SELECT id FROM districts WHERE name = 'Rubavu'), 'Busasamana'),
    ((SELECT id FROM districts WHERE name = 'Rubavu'), 'Cyanzarwe'),
    ((SELECT id FROM districts WHERE name = 'Rubavu'), 'Gisenyi'),
    ((SELECT id FROM districts WHERE name = 'Rubavu'), 'Kanzenze'),
    ((SELECT id FROM districts WHERE name = 'Rubavu'), 'Mudende'),
    ((SELECT id FROM districts WHERE name = 'Rubavu'), 'Nyakiliba'),
    ((SELECT id FROM districts WHERE name = 'Rubavu'), 'Nyamyumba'),
    ((SELECT id FROM districts WHERE name = 'Rubavu'), 'Rubavu'),
    ((SELECT id FROM districts WHERE name = 'Rubavu'), 'Rugerero'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Bugarama'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Butare'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Bweyeye'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Gikundamvura'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Gashonga'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Giheke'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Gihundwe'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Kamembe'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Muganza'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Mururu'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Nkanka'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Nkombo'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Nyakabuye'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Nyamiyaga'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Nyarushishi'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Rwimbogo'),
    ((SELECT id FROM districts WHERE name = 'Rusizi'), 'Nkungu'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Boneza'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Bumba'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Gihango'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Kigeyo'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Kivumu'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Manihira'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Mukura'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Murunda'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Mushonyi'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Musasa'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Nyabirasi'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Ruhango'),
    ((SELECT id FROM districts WHERE name = 'Rutsiro'), 'Rusebeya')
ON CONFLICT DO NOTHING;

-- Totals transcribed: 5 provinces, 30 districts, 383 sectors

-- === SEED DATA ===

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
  ('44444444-4444-4444-4444-444444444444', 'buyer', 'David Buyer', 'buyer@test.com', '$2a$10$1Y8.RElcFo7hggPz6Pod9.hNzY2wqxCtq436BvI3SI5SXGmtzb8/G', '+250789999000', '+250789999000', 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?auto=format&fit=crop&w=200&q=80', TRUE, 'approved'),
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
  'David Buyer', 'buyer@test.com', '+250789999000',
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
  'David Buyer', 'buyer@test.com', '+250789999000',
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
