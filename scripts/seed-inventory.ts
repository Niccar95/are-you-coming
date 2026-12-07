import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

import { inventoryItems } from "../app/data/inventory";

async function seed() {
  const { default: pool } = await import("../app/lib/db");

  try {
    for (const item of inventoryItems) {
      await pool.query(
        `INSERT INTO inventory_items (name, emoji, category, image)
         VALUES ($1, $2, $3, $4)
         ON CONFLICT (name) DO NOTHING`,
        [item.name, item.emoji, item.category, item.image],
      );
    }

    console.log("Inventory catalog seeded successfully");
  } catch (error) {
    console.error("Failed to seed inventory:", error);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

seed();
