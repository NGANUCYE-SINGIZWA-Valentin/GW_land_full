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

// View user's offers (buyer or seller)
router.get('/my', (req, res, next) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return authenticate(req, res, () => offersController.getMyOffers(req, res));
  }
  return offersController.getMyOffers(req, res);
});

// View offers for a specific listing (owner/agent)
router.get('/listing/:listing_id', offersController.getListingOffers);

// Seller response: Accept, Reject, Counter
router.patch('/:id/respond', (req, res, next) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return authenticate(req, res, () => offersController.respondToOffer(req, res));
  }
  return offersController.respondToOffer(req, res);
});

// Buyer withdraw
router.patch('/:id/withdraw', (req, res, next) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return authenticate(req, res, () => offersController.withdrawOffer(req, res));
  }
  return offersController.withdrawOffer(req, res);
});

module.exports = router;
