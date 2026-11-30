// server/services/notification.service.js
// Automated notification system for GW Land platform:
// 1. Email alerts to buyers when favorited properties have price updates
// 2. Email alerts to sellers when they receive new inquiries
// 3. Real-time WebSocket delivery of notifications to connected users

const pool = require('../config/db');
const { sendEmail } = require('../utils/email');
let wsService = null;
try {
  wsService = require('./websocket.service');
} catch (e) {
  // Graceful fallback
}

/**
 * Format currency numbers for friendly email display.
 */
function formatCurrency(rwf, usd) {
  const parts = [];
  if (rwf !== null && rwf !== undefined && rwf !== '') {
    parts.push(`RWF ${Number(rwf).toLocaleString()}`);
  }
  if (usd !== null && usd !== undefined && usd !== '') {
    parts.push(`USD $${Number(usd).toLocaleString()}`);
  }
  return parts.join(' / ') || 'Price on request';
}

/**
 * Notify all buyers who favorited a property about price updates.
 */
async function notifyFavoritedBuyersPriceUpdate({
  listingId,
  oldPriceRwf,
  newPriceRwf,
  oldPriceUsd,
  newPriceUsd,
}) {
  try {
    // 1. Retrieve listing details
    const listingRes = await pool.query(
      `SELECT l.id, l.title, l.slug,
              CONCAT_WS(', ', s.name, d.name) AS location,
              l.price_rwf, l.price_usd, l.upi
       FROM listings l
       LEFT JOIN districts d ON l.district_id = d.id
       LEFT JOIN sectors s ON l.sector_id = s.id
       WHERE l.id = $1`,
      [listingId]
    );
    if (!listingRes.rows || listingRes.rows.length === 0) return;
    const listing = listingRes.rows[0];

    // 2. Query buyers who favorited this listing
    const favoritesRes = await pool.query(
      `SELECT u.id, u.full_name, u.email
       FROM favorites f
       JOIN users u ON f.user_id = u.id
       WHERE f.listing_id = $1`,
      [listingId]
    );

    const interestedBuyers = favoritesRes.rows || [];
    if (interestedBuyers.length === 0) {
      console.log(`[Notifications] No buyers have favorited listing ${listingId} yet.`);
      return;
    }

    const oldPriceDisplay = formatCurrency(oldPriceRwf, oldPriceUsd);
    const newPriceDisplay = formatCurrency(newPriceRwf, newPriceUsd);
    const isPriceDrop = Number(newPriceRwf || 0) < Number(oldPriceRwf || Infinity);

    const subject = isPriceDrop
      ? `🚨 Price Drop Alert: "${listing.title}" on GW Land`
      : `📢 Price Update Alert: "${listing.title}" on GW Land`;

    console.log(`[Notifications] Dispatching price alert to ${interestedBuyers.length} interested buyer(s)...`);

    for (const buyer of interestedBuyers) {
      const emailBody = `Muraho / Hello ${buyer.full_name},

Good news! A property from your saved favorites on GW Land has just updated its price.

🏷️ Property: ${listing.title}
📍 Location: ${listing.location || 'Kigali, Rwanda'}
📄 UPI Code: ${listing.upi || 'Registered'}

💰 Previous Price: ${oldPriceDisplay}
✨ New Price: ${newPriceDisplay}

${isPriceDrop ? 'This is an excellent opportunity to negotiate or submit an offer before other buyers step in!' : 'Review the updated property valuation to keep your investment planning current.'}

🔗 View listing details: https://gwland.rw/properties/${listing.slug}

You can contact the seller directly or schedule an on-site inspection through your GW Land buyer dashboard.

Warm regards,
The GW Land & Construction Team
Kigali, Rwanda`;

      // Dispatch automated email
      sendEmail({
        to: buyer.email,
        subject,
        text: emailBody,
      }).catch((err) => {
        console.warn(`[Notifications] Failed to send email to ${buyer.email}:`, err.message);
      });

      // Dispatch real-time WebSocket push notification
      if (wsService && typeof wsService.broadcastToUser === 'function') {
        wsService.broadcastToUser(buyer.id, {
          type: 'price_update_alert',
          listing_id: listing.id,
          listing_title: listing.title,
          listing_slug: listing.slug,
          old_price_display: oldPriceDisplay,
          new_price_display: newPriceDisplay,
          is_price_drop: isPriceDrop,
          timestamp: new Date().toISOString(),
        });
      }
    }
  } catch (err) {
    console.error('[Notifications] notifyFavoritedBuyersPriceUpdate error:', err.message);
  }
}

/**
 * Notify a seller immediately when they receive a new inquiry.
 */
async function notifySellerNewInquiry({
  sellerId,
  sellerName,
  sellerEmail,
  buyerName,
  buyerEmail,
  buyerPhone,
  listingTitle,
  listingId,
  messageBody,
}) {
  try {
    const subject = listingTitle
      ? `📩 New Buyer Inquiry for "${listingTitle}" — GW Land`
      : `📩 New Message from ${buyerName} — GW Land`;

    const emailBody = `Muraho / Hello ${sellerName || 'Valued Seller'},

You have received a new inquiry from an interested buyer on GW Land!

👤 Prospective Buyer: ${buyerName}
📧 Email: ${buyerEmail || 'Via GW Land Chat'}
📞 Phone / WhatsApp: ${buyerPhone || 'Not provided'}
${listingTitle ? `🏡 Listing: ${listingTitle}\n` : ''}
💬 Message:
"${messageBody}"

⚡ Immediate response helps secure buyers faster. You can reply instantly in real-time through your Seller Inquiries dashboard.

Reply here: https://gwland.rw/dashboard/inquiries

Best regards,
The GW Land & Construction Team`;

    await sendEmail({
      to: sellerEmail,
      subject,
      text: emailBody,
    });

    // Real-time WebSocket push
    if (wsService && typeof wsService.broadcastToUser === 'function') {
      wsService.broadcastToUser(sellerId, {
        type: 'new_inquiry_alert',
        buyer_name: buyerName,
        listing_title: listingTitle || 'Property Inquiry',
        listing_id: listingId || null,
        snippet: messageBody.slice(0, 100),
        timestamp: new Date().toISOString(),
      });
    }
  } catch (err) {
    console.error('[Notifications] notifySellerNewInquiry error:', err.message);
  }
}

module.exports = {
  notifyFavoritedBuyersPriceUpdate,
  notifySellerNewInquiry,
  formatCurrency,
};
