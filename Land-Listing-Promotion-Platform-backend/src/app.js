// src/app.js
// Builds the Express application: middleware + routes.

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');
const pool = require('./config/db');
const logger = require('./utils/logger');
const authRoutes = require('./routes/auth.routes');
const listingsRoutes = require('./routes/listings.routes');
const adminRoutes = require('./routes/admin.routes');
const locationsRoutes = require('./routes/locations.routes');
const messagesRoutes = require('./routes/messages.routes');
const miscRoutes = require('./routes/misc.routes');
const favoritesRoutes = require('./routes/favorites.routes');
const paymentsRoutes = require('./routes/payments.routes');
const offersRoutes = require('./routes/offers.routes');
const valuationRoutes = require('./routes/valuation.routes');
const toursRoutes = require('./routes/tours.routes');

const app = express();
app.set('trust proxy', 1);

// --- Global middleware ---
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors());
app.use(morgan('dev'));
app.use(morgan('combined', { stream: logger.stream }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- Serve uploaded images/documents ---
app.use('/uploads', express.static(path.join(__dirname, '..', 'uploads')));

// --- Feature routes ---
app.use('/api/auth', authRoutes);
app.use('/api/listings', listingsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/locations', locationsRoutes);
app.use('/api/messages', messagesRoutes);
app.use('/api/favorites', favoritesRoutes);
app.use('/api/payments', paymentsRoutes);
app.use('/api/offers', offersRoutes);
app.use('/api/valuation', valuationRoutes);
app.use('/api/tours', toursRoutes);
app.use('/api', miscRoutes); // contact, report, photo, password, sitemap, newsletter, admin/reports

// --- Health check routes ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'GW Land backend is running' });
});

app.get('/api/health/db', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW() AS db_time');
    res.json({ status: 'ok', db_time: result.rows[0].db_time });
  } catch (err) {
    res.status(500).json({ status: 'error', message: err.message });
  }
});

// --- 404 fallback ---
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

// --- Error handler ---
app.use((err, req, res, next) => {
  if (err.name === 'MulterError' || err.message?.includes('Only image files') || err.message?.includes('Documents must be')) {
    return res.status(400).json({ error: err.message });
  }
  logger.error(`Unhandled error: ${err.message}`, { stack: err.stack, path: req.path });
  res.status(500).json({ error: 'Something went wrong' });
});

module.exports = app;
