// server/routes/valuation.routes.js
// Automated Land Valuation Model (AVM) endpoints

const express = require('express');
const router = express.Router();
const valuationController = require('../controllers/valuation.controller');

router.post('/estimate', valuationController.getValuationEstimate);

module.exports = router;
