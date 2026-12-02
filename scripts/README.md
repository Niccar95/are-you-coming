# Database Seeding

## Inventory Catalog

The inventory catalog is shared across all events and stored in the `inventory_items` table.

The catalog is defined in `app/data/inventory.ts`. The application-level seeding function is `seedInventory()` in `app/services/inventoryService.ts`.

A standalone script in `scripts/seed-inventory.ts` seeds the catalog directly into the database without importing the authentication-dependent inventory service.

### How to seed

Run the following command from the project root:

```bash
npx tsx scripts/seed-inventory.ts
```

### Environment Variables

The standalone seed script loads environment variables from `.env.local` using `loadEnvConfig()`.

The PostgreSQL connection pool in `app/lib/db.ts` uses `DATABASE_URL` to connect to the database.

**Important:** Load environment variables before initializing the database connection pool. Because static imports are evaluated before the script executes, the pool must be dynamically imported after `loadEnvConfig()` has run.

The seed script follows this order:

1. Load environment variables from `.env.local`.
2. Import the inventory catalog.
3. Dynamically import the database connection pool.
4. Insert the catalog items.
5. Close the database connection pool.

### When to run

- After applying the inventory database migration.
- Whenever new catalog items are added.

The seed operation uses `ON CONFLICT (name) DO NOTHING` to prevent duplicate catalog entries. Existing items are left unchanged.
