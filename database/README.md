# GW Land Database (`gw_land_db`)

This folder contains the complete, updated PostgreSQL SQL export (`gwlandbackend.sql`) for the GW Land & Construction platform.

## Quick Import (PostgreSQL)

1. Ensure PostgreSQL is running and create the database if it does not exist:
   ```bash
   createdb -U postgres gw_land_db
   ```

2. Import the complete updated schema, Rwanda locations, new feature tables (`offers`, extended roles/statuses, `pricing_plans`, `system_settings`, `property_categories`, `permissions`), and seed data:
   ```bash
   psql -U postgres -d gw_land_db -f database/gwlandbackend.sql
   ```

Alternatively, configure `.env` from `.env.example` and run from the project root:
```bash
npm run db:init
```
