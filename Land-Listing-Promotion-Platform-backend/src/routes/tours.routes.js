const express = require('express');
const router = express.Router();
const toursController = require('../controllers/tours.controller');
const authenticate = require('../middleware/auth.middleware');

// POST /api/tours — attach authenticated user if Bearer token present
router.post('/', (req, res) => {
  const header = req.headers.authorization;
  if (header && header.startsWith('Bearer ')) {
    return authenticate(req, res, () => toursController.createTourRequest(req, res));
  }
  return toursController.createTourRequest(req, res);
});

// GET /api/tours/mine — authenticated buyer's scheduled visit requests
router.get('/mine', authenticate, toursController.getMyTourRequests);

module.exports = router;
