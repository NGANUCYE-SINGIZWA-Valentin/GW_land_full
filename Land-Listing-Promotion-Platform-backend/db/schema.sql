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
