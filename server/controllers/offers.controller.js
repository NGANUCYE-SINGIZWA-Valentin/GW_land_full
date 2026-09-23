// server/controllers/offers.controller.js
// Structured Land Acquisition Offer & Negotiation Engine

const crypto = require('crypto');
const pool = require('../config/db');

// In-memory persistent offer store
let offers = [
  {
    id: 'f1a2b3c4-5555-4444-3333-222211110001',
    listing_id: '11111111-1111-1111-1111-111111111111',
    listing_title: 'Prime 1,200 m² Residential Land in Kibagabaga',
    listing_price_rwf: 45000000,
    listing_slug: 'prime-residential-land-kibagabaga-1200sqm',
    buyer_id: '44444444-4444-4444-4444-444444444444',
    buyer_name: 'David Mugisha',
    buyer_email: 'buyer@gwland.com',
    buyer_phone: '+250788334455',
    seller_id: '33333333-3333-3333-3333-333333333333',
    seller_name: 'Kigali Prime Real Estate Ltd',
    offered_price_rwf: 42000000,
    offered_price_usd: 31100,
    down_payment_pct: 30,
    financing_type: 'BANK_MORTGAGE', // CASH | BANK_MORTGAGE | INSTALLMENT
    mortgage_bank: 'Bank of Kigali (BK)',
    validity_days: 7,
    expires_at: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString(),
    contingency_clauses: [
      'Official RLMA Cadastral Registry Search (No encumbrance / Nta Nzitizi)',
      'Physical boundary pegging verification with certified surveyor',
      'Spousal marital consent verification under Law N° 27/2021',
    ],
    buyer_notes: 'Ready to proceed with immediate 30% earnest deposit once clean title certificate is provided from Irembo.',
    status: 'COUNTERED', // PENDING | COUNTERED | ACCEPTED | REJECTED | WITHDRAWN
    counter_price_rwf: 43500000,
    counter_price_usd: 32200,
    counter_notes: 'We can accept 43,500,000 RWF provided the down payment is settled via notary escrow within 14 calendar days.',
    countered_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 48 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'f1a2b3c4-5555-4444-3333-222211110002',
    listing_id: '22222222-2222-2222-2222-222222222222',
    listing_title: 'Spectacular Lake Kivu View Plot in Rubavu',
    listing_price_rwf: 65000000,
    listing_slug: 'spectacular-lake-kivu-view-plot-rubavu-2500sqm',
    buyer_id: '44444444-4444-4444-4444-444444444444',
    buyer_name: 'David Mugisha',
    buyer_email: 'buyer@gwland.com',
    buyer_phone: '+250788334455',
    seller_id: '33333333-3333-3333-3333-333333333333',
    seller_name: 'Kigali Prime Real Estate Ltd',
    offered_price_rwf: 65000000,
    offered_price_usd: 48150,
    down_payment_pct: 100,
    financing_type: 'CASH',
    validity_days: 14,
    expires_at: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000).toISOString(),
    contingency_clauses: [
      'Clean RLMA title with no REMA environmental setback dispute',
      'Immediate notary contract signature via Irembo Gov portal',
    ],
    buyer_notes: 'Full cash payment ready. Requesting expedited transfer at Rubavu District One-Stop Centre.',
    status: 'ACCEPTED',
    accepted_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    created_at: new Date(Date.now() - 72 * 60 * 60 * 1000).toISOString(),
    updated_at: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
];

// Helper to look up listing info
async function fetchListingInfo(listingId) {
  try {
    const res = await pool.query(
      'SELECT id, title, slug, price_rwf, price_usd, seller_id FROM listings WHERE id = $1',
      [listingId]
    );
    if (res.rows && res.rows.length > 0) {
      return res.rows[0];
    }
  } catch (err) {
    console.warn('fetchListingInfo DB fallback:', err.message);
  }
  return null;
}

// POST /api/offers
// Submits a formal, structured offer on a parcel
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
      // Guest buyer contact if not authenticated:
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

    const listing = await fetchListingInfo(listing_id);

    const buyerId = req.user?.id || (guest_email ? `guest-${crypto.randomUUID().slice(0, 8)}` : 'guest');
    const buyerName = req.user?.full_name || guest_name || 'Prospective Buyer';
    const buyerEmail = req.user?.email || guest_email || 'buyer@example.com';
    const buyerPhone = req.user?.phone || guest_phone || '+250788000000';

    const validDays = Math.max(1, Math.min(30, Number(validity_days) || 7));
    const expiresAt = new Date(Date.now() + validDays * 24 * 60 * 60 * 1000).toISOString();

    const newOffer = {
      id: crypto.randomUUID(),
      listing_id,
      listing_title: listing?.title || 'Rwanda Cadastral Land Parcel',
      listing_slug: listing?.slug || '',
      listing_price_rwf: Number(listing?.price_rwf || numPrice),
      buyer_id: buyerId,
      buyer_name: buyerName,
      buyer_email: buyerEmail,
      buyer_phone: buyerPhone,
      seller_id: listing?.seller_id || '33333333-3333-3333-3333-333333333333',
      seller_name: 'Parcel Owner / Certified Agent',
      offered_price_rwf: numPrice,
      offered_price_usd: Math.round(numPrice / 1350),
      down_payment_pct: Number(down_payment_pct) || 20,
      financing_type,
      mortgage_bank: mortgage_bank || null,
      validity_days: validDays,
      expires_at: expiresAt,
      contingency_clauses: Array.isArray(contingency_clauses) ? contingency_clauses : [],
      buyer_notes: String(buyer_notes || '').trim(),
      status: 'PENDING',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    offers.unshift(newOffer);

    // Broadcast or log notification if WebSocket is available
    try {
      const wsService = require('../services/websocket.service');
      wsService.broadcastToUser(newOffer.seller_id, {
        type: 'NEW_OFFER',
        payload: {
          offerId: newOffer.id,
          listingTitle: newOffer.listing_title,
          offeredPriceRwf: newOffer.offered_price_rwf,
        },
      });
    } catch {
      // WS fallback
    }

    return res.status(201).json({
      message: 'Formal land offer successfully submitted to seller',
      offer: newOffer,
    });
  } catch (err) {
    console.error('createOffer error:', err.message);
    return res.status(500).json({ error: 'Failed to submit offer' });
  }
}

// GET /api/offers/my
// Returns offers relevant to the logged-in user (buyer or seller or admin)
async function getMyOffers(req, res) {
  try {
    const userId = req.user?.id;
    const userRole = (req.user?.role || '').toLowerCase();

    let userOffers = [];
    if (userRole === 'admin' || userRole === 'sub_admin') {
      userOffers = offers;
    } else if (userRole === 'seller') {
      userOffers = offers.filter((o) => o.seller_id === userId || !userId);
    } else {
      userOffers = offers.filter((o) => o.buyer_id === userId || !userId);
    }

    return res.json({ offers: userOffers });
  } catch (err) {
    console.error('getMyOffers error:', err.message);
    return res.status(500).json({ error: 'Failed to retrieve offers' });
  }
}

// GET /api/offers/listing/:listing_id
// Returns offers submitted for a specific listing
async function getListingOffers(req, res) {
  try {
    const { listing_id } = req.params;
    const listingOffers = offers.filter((o) => o.listing_id === listing_id);
    return res.json({ offers: listingOffers });
  } catch (err) {
    console.error('getListingOffers error:', err.message);
    return res.status(500).json({ error: 'Failed to retrieve listing offers' });
  }
}

// PATCH /api/offers/:id/respond
// Seller accepts, rejects, or counters an offer
async function respondToOffer(req, res) {
  try {
    const { id } = req.params;
    const { action, counter_price_rwf, counter_notes } = req.body;

    const offer = offers.find((o) => o.id === id);
    if (!offer) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    const upperAction = String(action || '').toUpperCase();

    if (upperAction === 'ACCEPT') {
      offer.status = 'ACCEPTED';
      offer.accepted_at = new Date().toISOString();
    } else if (upperAction === 'REJECT') {
      offer.status = 'REJECTED';
      offer.rejected_at = new Date().toISOString();
    } else if (upperAction === 'COUNTER') {
      const numCounter = Number(counter_price_rwf);
      if (!numCounter || numCounter <= 0) {
        return res.status(400).json({ error: 'Valid counter_price_rwf is required for counter offers' });
      }
      offer.status = 'COUNTERED';
      offer.counter_price_rwf = numCounter;
      offer.counter_price_usd = Math.round(numCounter / 1350);
      offer.counter_notes = counter_notes || 'Counter offer proposed by seller';
      offer.countered_at = new Date().toISOString();
    } else {
      return res.status(400).json({ error: 'action must be ACCEPT, REJECT, or COUNTER' });
    }

    offer.updated_at = new Date().toISOString();

    return res.json({
      message: `Offer successfully marked as ${offer.status}`,
      offer,
    });
  } catch (err) {
    console.error('respondToOffer error:', err.message);
    return res.status(500).json({ error: 'Failed to update offer' });
  }
}

// PATCH /api/offers/:id/withdraw
// Buyer withdraws pending offer
async function withdrawOffer(req, res) {
  try {
    const { id } = req.params;
    const offer = offers.find((o) => o.id === id);
    if (!offer) {
      return res.status(404).json({ error: 'Offer not found' });
    }

    offer.status = 'WITHDRAWN';
    offer.updated_at = new Date().toISOString();

    return res.json({
      message: 'Offer successfully withdrawn',
      offer,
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
