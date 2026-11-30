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
