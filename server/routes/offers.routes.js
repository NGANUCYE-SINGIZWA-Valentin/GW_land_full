// server/routes/offers.routes.js
// Structured Land Acquisition Offer & Negotiation Routes

const express = require('express');
const router = express.Router();
const offersController = require('../controllers/offers.controller');
const authenticate = require('../middleware/auth.middleware');

// Allow guest or authenticated buyers to submit an offer
router.post('/', (req, res, next) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return authenticate(req, res, () => offersController.createOffer(req, res));
  }
  return offersController.createOffer(req, res);
});

// View logged-in user's offers (buyer, seller/agent, or admin/sub_admin)
router.get('/my', authenticate, offersController.getMyOffers);

// View offers for a specific listing (listing owner/agent or admin/sub_admin)
router.get('/listing/:listing_id', authenticate, offersController.getListingOffers);

// Seller response: Accept, Reject, Counter
router.patch('/:id/respond', authenticate, offersController.respondToOffer);

// Buyer withdraw
router.patch('/:id/withdraw', authenticate, offersController.withdrawOffer);

module.exports = router;
