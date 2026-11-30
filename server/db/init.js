// server/db/init.js
// Initializes PostgreSQL database (`gw_land_db`) with schema, Rwanda locations,
// migrations, and rich sample data. Safe to run repeatedly.
// Usage: npm run db:init

const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
require('dotenv').config();

async function initDatabase() {
  const pool = new Pool(
    process.env.DATABASE_URL
      ? { connectionString: process.env.DATABASE_URL }
      : {
          host: process.env.DB_HOST || 'localhost',
          port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 5432,
          database: process.env.DB_NAME || 'gw_land_db',
          user: process.env.DB_USER || 'postgres',
          password: process.env.DB_PASSWORD || '',
        }
  );

  const dbDir = __dirname;

  try {
    console.log('🗄️  Connecting to PostgreSQL...');
    await pool.query('SELECT NOW()');

    console.log('📐 Applying schema.sql...');
    const schemaSql = fs.readFileSync(path.join(dbDir, 'schema.sql'), 'utf8');
    await pool.query(schemaSql);

    console.log('🔄 Applying migration 005_offers_and_features.sql...');
    const migrationSql = fs.readFileSync(path.join(dbDir, 'migrations', '005_offers_and_features.sql'), 'utf8');
    await pool.query(migrationSql);

    const locCount = await pool.query('SELECT COUNT(*) AS c FROM districts');
    if (Number(locCount.rows[0]?.c || 0) === 0) {
      console.log('📍 Seeding Rwanda provinces, districts, and sectors...');
      const locSql = fs.readFileSync(path.join(dbDir, 'seed_locations.sql'), 'utf8');
      await pool.query(locSql);
    } else {
      console.log('📍 Locations already populated — skipping seed_locations.sql');
    }

    console.log('🌱 Applying rich backend seed data...');
    const seedSql = fs.readFileSync(path.join(dbDir, 'seed.sql'), 'utf8');
    await pool.query(seedSql);

    console.log('✅ Database initialization complete!');
  } catch (err) {
    console.error('❌ Database initialization failed:', err.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

initDatabase();
