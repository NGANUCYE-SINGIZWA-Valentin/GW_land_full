// src/controllers/tours.controller.js
// Site visit / tour scheduling backed by tour_requests table.

const pool = require('../config/db');
const { notifySellerNewInquiry } = require('../services/notification.service');

// POST /api/tours  (optional auth: captures customer_id when logged in)
async function createTourRequest(req, res) {
  try {
    const {
      listing_id,
      full_name,
      email,
      phone,
      requested_date,
      requested_time,
      tour_mode,
      meetup_point,
      notes,
    } = req.body;

    if (!listing_id || !full_name || !phone || !requested_date || !requested_time) {
      return res.status(400).json({
        error: 'listing_id, full_name, phone, requested_date, and requested_time are required',
      });
    }

    // Prevent past-date scheduling
    const todayStr = new Date().toISOString().split('T')[0];
    if (String(requested_date).slice(0, 10) < todayStr) {
      return res.status(400).json({ error: 'Visit date cannot be in the past' });
    }

    const listingResult = await pool.query(
      `SELECT l.id, l.title, l.slug, l.seller_id, u.full_name AS seller_name, u.email AS seller_email
       FROM listings l
       JOIN users u ON l.seller_id = u.id
       WHERE l.id = $1 AND l.status = 'approved'`,
      [listing_id]
    );
    const listing = listingResult.rows[0];
    if (!listing) {
      return res.status(404).json({ error: 'Selected property was not found or is unavailable' });
    }

    const customerId = req.user ? req.user.id : null;
    const customerEmail = (email || req.user?.email || 'no-email@gwland.rw').trim();
    const referenceNote = [tour_mode, meetup_point, notes].filter(Boolean).join(' · ') || null;

    const result = await pool.query(
      `INSERT INTO tour_requests (
         listing_id, customer_id, full_name, email, phone,
         requested_date, requested_time, tour_fee, payment_option,
         payment_status, tour_status, payment_reference
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, 0, 'free_request', 'not_required', 'pending', $8)
       RETURNING *`,
      [
        listing.id,
        customerId,
        full_name.trim(),
        customerEmail,
        phone.trim(),
        String(requested_date).slice(0, 10),
        requested_time.trim(),
        referenceNote,
      ]
    );

    const created = result.rows[0];

    // Also notify seller via existing notification service (non-blocking)
    notifySellerNewInquiry({
      sellerId: listing.seller_id,
      sellerName: listing.seller_name,
      sellerEmail: listing.seller_email,
      buyerName: full_name.trim(),
      buyerEmail: customerEmail,
      buyerPhone: phone.trim(),
      listingTitle: listing.title,
      listingId: listing.id,
      messageBody: `Site visit requested for ${requested_date} at ${requested_time}${referenceNote ? ` (${referenceNote})` : ''}.`,
    }).catch(() => {});

    res.status(201).json({
      tour: {
        ...created,
        listing_title: listing.title,
        listing_slug: listing.slug,
      },
      message: 'Site visit request submitted successfully.',
    });
  } catch (err) {
    console.error('createTourRequest error:', err.message);
    res.status(500).json({ error: 'Something went wrong while scheduling the site visit' });
  }
}

// GET /api/tours/mine  (auth required)
async function getMyTourRequests(req, res) {
  try {
    const result = await pool.query(
      `SELECT t.*, l.title AS listing_title, l.slug AS listing_slug,
              d.name AS district, s.name AS sector
       FROM tour_requests t
       JOIN listings l ON t.listing_id = l.id
       LEFT JOIN districts d ON l.district_id = d.id
       LEFT JOIN sectors s ON l.sector_id = s.id
       WHERE t.customer_id = $1
       ORDER BY t.created_at DESC`,
      [req.user.id]
    );
    res.json({ tours: result.rows });
  } catch (err) {
    console.error('getMyTourRequests error:', err.message);
    res.status(500).json({ error: 'Something went wrong while fetching your scheduled visits' });
  }
}

module.exports = { createTourRequest, getMyTourRequests };
