// server/controllers/offers.controller.js
// Structured Land Acquisition Offer & Negotiation Engine
// Persists all offers in PostgreSQL (`offers` table) with in-memory fallback via pool.query.

const pool = require('../config/db');
const { logActivity } = require('../utils/activityLog');

const ADMIN_ROLES = ['admin', 'super_admin', 'sub_admin'];
const SELLER_ROLES = ['seller', 'agent'];

function normalizeOfferRow(row) {
  if (!row) return row;
  return {
    ...row,
    listing_price_rwf: row.listing_price_rwf != null ? Number(row.listing_price_rwf) : 0,
    offered_price_rwf: row.offered_price_rwf != null ? Number(row.offered_price_rwf) : 0,
    offered_price_usd: row.offered_price_usd != null ? Number(row.offered_price_usd) : Math.round(Number(row.offered_price_rwf || 0) / 1350),
    down_payment_pct: row.down_payment_pct != null ? Number(row.down_payment_pct) : 20,
    validity_days: row.validity_days != null ? Number(row.validity_days) : 7,
    counter_price_rwf: row.counter_price_rwf != null ? Number(row.counter_price_rwf) : undefined,
    counter_price_usd: row.counter_price_usd != null ? Number(row.counter_price_usd) : undefined,
    contingency_clauses: Array.isArray(row.contingency_clauses)
      ? row.contingency_clauses
      : (typeof row.contingency_clauses === 'string'
        ? (() => { try { return JSON.parse(row.contingency_clauses); } catch { return []; } })()
        : []),
  };
}

// POST /api/offers
async function createOffer(req, res) {
  try {
    const {
      listing_id,
      offered_price_rwf,
      down_payment_pct = 20,
      financing_type = 'CASH',
      mortgage_bank,
      validity_days = 7,
      contingency_clauses = [],
      buyer_notes = '',
      guest_name,
      guest_email,
      guest_phone,
    } = req.body;

    if (!listing_id) {
      return res.status(400).json({ error: 'listing_id is required' });
    }
    const numPrice = Number(offered_price_rwf);
    if (!numPrice || numPrice <= 0) {
      return res.status(400).json({ error: 'Valid offered_price_rwf is required' });
    }

    const listingRes = await pool.query(
      `SELECT l.id, l.title, l.slug, l.price_rwf, l.seller_id, u.full_name AS seller_name
       FROM listings l
       JOIN users u ON l.seller_id = u.id
       WHERE l.id = $1`,
      [listing_id]
    );
    const listing = listingRes.rows[0];
    if (!listing) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const buyerId = req.user?.id || null;
    const buyerName = req.user?.full_name || guest_name || 'Prospective Buyer';
    const buyerEmail = req.user?.email || guest_email || 'buyer@example.com';
    const buyerPhone = req.user?.phone || guest_phone || '+250788000000';

    const validDays = Math.max(1, Math.min(30, Number(validity_days) || 7));
    const expiresAt = new Date(Date.now() + validDays * 24 * 60 * 60 * 1000).toISOString();
    const downPct = Math.max(1, Math.min(100, Number(down_payment_pct) || 20));
    const offeredUsd = Math.round(numPrice / 1350);
    const clausesJson = JSON.stringify(Array.isArray(contingency_clauses) ? contingency_clauses : []);

    const insertRes = await pool.query(
      `INSERT INTO offers (
         listing_id, buyer_id, seller_id,
         buyer_name, buyer_email, buyer_phone,
         offered_price_rwf, offered_price_usd, down_payment_pct,
         financing_type, mortgage_bank, validity_days, expires_at,
         contingency_clauses, buyer_notes, status
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14::jsonb,$15,'PENDING')
       RETURNING *`,
      [
        listing.id,
        buyerId,
        listing.seller_id,
        buyerName,
        buyerEmail,
        buyerPhone,
        numPrice,
        offeredUsd,
        downPct,
        financing_type,
        mortgage_bank || null,
        validDays,
        expiresAt,
        clausesJson,
        String(buyer_notes || '').trim() || null,
      ]
    );

    const created = normalizeOfferRow({
      ...insertRes.rows[0],
      listing_title: listing.title,
      listing_slug: listing.slug,
      listing_price_rwf: listing.price_rwf,
      seller_name: listing.seller_name,
    });

    if (req.user?.id) {
      logActivity(req.user.id, 'offer_submitted', `${listing.title} (${numPrice} RWF)`);
    }

    try {
      const wsService = require('../services/websocket.service');
      wsService.broadcastToUser(created.seller_id, {
        type: 'NEW_OFFER',
        payload: {
          offerId: created.id,
          listingTitle: created.listing_title,
          offeredPriceRwf: created.offered_price_rwf,
        },
      });
    } catch {
      // WS optional
    }

    return res.status(201).json({
      message: 'Formal land offer successfully submitted to seller',
      offer: created,
    });
  } catch (err) {
    console.error('createOffer error:', err.message);
    return res.status(500).json({ error: 'Failed to submit offer' });
  }
}

// GET /api/offers/my
async function getMyOffers(req, res) {
  try {
    const userId = req.user.id;
    const userRole = String(req.user.role || '').toLowerCase();

    let queryText;
    let queryParams = [];

    const baseSelect = `
      SELECT o.*,
             l.title AS listing_title,
             l.slug AS listing_slug,
             l.price_rwf AS listing_price_rwf,
             s.full_name AS seller_name
      FROM offers o
      LEFT JOIN listings l ON o.listing_id = l.id
      LEFT JOIN users s ON o.seller_id = s.id
    `;

    if (ADMIN_ROLES.includes(userRole)) {
      queryText = `${baseSelect} ORDER BY o.created_at DESC`;
    } else if (SELLER_ROLES.includes(userRole)) {
      queryText = `${baseSelect} WHERE o.seller_id = $1 ORDER BY o.created_at DESC`;
      queryParams = [userId];
    } else {
      queryText = `${baseSelect} WHERE o.buyer_id = $1 ORDER BY o.created_at DESC`;
      queryParams = [userId];
    }

    const result = await pool.query(queryText, queryParams);
    return res.json({ offers: (result.rows || []).map(normalizeOfferRow) });
  } catch (err) {
    console.error('getMyOffers error:', err.message);
    return res.status(500).json({ error: 'Failed to retrieve offers' });
  }
}

// GET /api/offers/listing/:listing_id
async function getListingOffers(req, res) {
  try {
    const { listing_id } = req.params;
    const userRole = String(req.user.role || '').toLowerCase();

    const listingRes = await pool.query('SELECT id, seller_id FROM listings WHERE id = $1', [listing_id]);
    if (listingRes.rows.length === 0) {
      return res.status(404).json({ error: 'Listing not found' });
    }

    const isOwner = listingRes.rows[0].seller_id === req.user.id;
    const isAdmin = ADMIN_ROLES.includes(userRole);
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ error: 'You do not have permission to view offers for this listing' });
    }

    const result = await pool.query(
      `SELECT o.*,
              l.title AS listing_title,
              l.slug AS listing_slug,
              l.price_rwf AS listing_price_rwf,
              s.full_name AS seller_name
       FROM offers o
       LEFT JOIN listings l ON o.listing_id = l.id
       LEFT JOIN users s ON o.seller_id = s.id
       WHERE o.listing_id = $1
       ORDER BY o.created_at DESC`,
      [listing_id]
    );
    return res.json({ offers: (result.rows || []).map(normalizeOfferRow) });
  } catch (err) {
    console.error('getListingOffers error:', err.message);
    return res.status(500).json({ error: 'Failed to retrieve listing offers' });
  }
}

// PATCH /api/offers/:id/respond
async function respondToOffer(req, res) {
  try {
    const { id } = req.params;
    const { action, counter_price_rwf, counter_notes } = req.body;

    const existingRes = await pool.query('SELECT * FROM offers WHERE id = $1', [id]);
    const existing = existingRes.rows[0];
    if (!existing) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const userRole = String(req.user.role || '').toLowerCase();
    const isSellerOwner = existing.seller_id === req.user.id;
    const isAdmin = ADMIN_ROLES.includes(userRole);
    if (!isSellerOwner && !isAdmin) {
      return res.status(403).json({ error: 'Only the listing owner or admin can respond to this offer' });
    }

    const upperAction = String(action || '').toUpperCase();
    let updatedRes;

    if (upperAction === 'ACCEPT') {
      updatedRes = await pool.query(
        `UPDATE offers
         SET status = 'ACCEPTED', accepted_at = now(), updated_at = now()
         WHERE id = $1
         RETURNING *`,
        [id]
      );
    } else if (upperAction === 'REJECT') {
      updatedRes = await pool.query(
        `UPDATE offers
         SET status = 'REJECTED', rejected_at = now(), updated_at = now()
         WHERE id = $1
         RETURNING *`,
        [id]
      );
    } else if (upperAction === 'COUNTER') {
      const numCounter = Number(counter_price_rwf);
      if (!numCounter || numCounter <= 0) {
        return res.status(400).json({ error: 'Valid counter_price_rwf is required for counter offers' });
      }
      const counterUsd = Math.round(numCounter / 1350);
      updatedRes = await pool.query(
        `UPDATE offers
         SET status = 'COUNTERED',
             counter_price_rwf = $2,
             counter_price_usd = $3,
             counter_notes = $4,
             countered_at = now(),
             updated_at = now()
         WHERE id = $1
         RETURNING *`,
        [id, numCounter, counterUsd, counter_notes || 'Counter offer proposed by seller']
      );
    } else {
      return res.status(400).json({ error: 'action must be ACCEPT, REJECT, or COUNTER' });
    }

    const updated = normalizeOfferRow(updatedRes.rows[0]);
    logActivity(req.user.id, `offer_${updated.status.toLowerCase()}`, `Offer ${id}`);

    return res.json({
      message: `Offer successfully marked as ${updated.status}`,
      offer: updated,
    });
  } catch (err) {
    console.error('respondToOffer error:', err.message);
    return res.status(500).json({ error: 'Failed to update offer' });
  }
}

// PATCH /api/offers/:id/withdraw
async function withdrawOffer(req, res) {
  try {
    const { id } = req.params;
    const existingRes = await pool.query('SELECT * FROM offers WHERE id = $1', [id]);
    const existing = existingRes.rows[0];
    if (!existing) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const userRole = String(req.user.role || '').toLowerCase();
    const isBuyerOwner = existing.buyer_id === req.user.id;
    const isAdmin = ['admin', 'super_admin'].includes(userRole);
    if (!isBuyerOwner && !isAdmin) {
      return res.status(403).json({ error: 'You can only withdraw your own offer' });
    }

    const updatedRes = await pool.query(
      `UPDATE offers SET status = 'WITHDRAWN', updated_at = now() WHERE id = $1 RETURNING *`,
      [id]
    );
    const updated = normalizeOfferRow(updatedRes.rows[0]);
    logActivity(req.user.id, 'offer_withdrawn', `Offer ${id}`);

    return res.json({
      message: 'Offer successfully withdrawn',
      offer: updated,
    });
  } catch (err) {
    console.error('withdrawOffer error:', err.message);
    return res.status(500).json({ error: 'Failed to withdraw offer' });
  }
}

module.exports = {
  createOffer,
  getMyOffers,
  getListingOffers,
  respondToOffer,
  withdrawOffer,
};
