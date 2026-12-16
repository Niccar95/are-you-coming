import { inventoryItems } from "../data/inventory";
import pool from "../lib/db";

import { EventInventoryItemStatus, InventoryCategory } from "../lib/types";
import {
  CatalogueItemClass,
  EventInventoryClass,
  InventoryItemClass,
} from "../lib/models/Inventory";

export const seedInventory = async (): Promise<void> => {
  for (const item of inventoryItems) {
    await pool.query(
      `INSERT INTO inventory_items (name, emoji, category, image)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT DO NOTHING`,
      [item.name, item.emoji, item.category, item.image],
    );
  }
};

export const getEventInventory = async (
  eventId: number,
): Promise<InventoryItemClass[]> => {
  const { rows } = await pool.query(
    `SELECT event_inventory.*
     FROM event_inventory
     JOIN events ON event_inventory.event_id = events.id
     WHERE event_inventory.event_id = $1
     ORDER BY event_inventory.position ASC, event_inventory.id ASC`,
    [eventId],
  );

  return rows.map(
    (item: {
      id: number;
      event_id: number;
      inventory_item_id: number;
      quantity: number;
      status: EventInventoryItemStatus;
    }) =>
      new InventoryItemClass(
        item.id,
        item.event_id,
        item.inventory_item_id,
        item.quantity,
        item.status,
      ),
  );
};

export const getAllEventInventories = async (
  userId: string,
): Promise<EventInventoryClass[]> => {
  const { rows: events } = await pool.query(
    `SELECT id, name FROM events
     WHERE user_id = $1
     ORDER BY id DESC`,
    [userId],
  );

  const { rows: inventory } = await pool.query(
    `SELECT event_inventory.*
     FROM event_inventory
     JOIN events ON event_inventory.event_id = events.id
     WHERE events.user_id = $1`,
    [userId],
  );

  return events.map(
    (event) =>
      new EventInventoryClass(
        event.id,
        event.name,
        inventory
          .filter((item) => item.event_id === event.id)
          .map(
            (item) =>
              new InventoryItemClass(
                item.id,
                item.event_id,
                item.inventory_item_id,
                item.quantity,
                item.status,
              ),
          ),
      ),
  );
};

export const getInventoryCatalogue = async (): Promise<
  CatalogueItemClass[]
> => {
  const { rows } = await pool.query(
    "SELECT * FROM inventory_items ORDER BY id DESC",
  );

  return rows.map(
    (item: {
      id: number;
      name: string;
      emoji: string;
      category: InventoryCategory;
      image: string;
    }) =>
      new CatalogueItemClass(
        item.id,
        item.name,
        item.emoji,
        item.category,
        item.image,
      ),
  );
};

export const saveEventInventoryOrder = async (
  eventId: number,
  status: EventInventoryItemStatus,
  orderedIds: number[],
) => {
  for (let i = 0; i < orderedIds.length; i++) {
    await pool.query(
      `INSERT INTO event_inventory (event_id, inventory_item_id, quantity, status, position)
       VALUES ($1, $2, 0, $3, $4)
       ON CONFLICT (event_id, inventory_item_id)
       DO UPDATE SET status = $3, position = $4`,
      [eventId, orderedIds[i], status, i],
    );
  }
};

export const updateInventoryItemQuantity = async (
  eventId: number,
  inventoryItemId: number,
  quantity: number,
) => {
  await pool.query(
    `UPDATE event_inventory
     SET quantity = $3
     WHERE event_id = $1 AND inventory_item_id = $2`,
    [eventId, inventoryItemId, quantity],
  );
};

export const deleteInventoryItem = async (
  eventId: number,
  inventoryItemId: number,
) => {
  await pool.query(
    `DELETE FROM event_inventory
     WHERE event_id = $1 AND inventory_item_id = $2`,
    [eventId, inventoryItemId],
  );
};
