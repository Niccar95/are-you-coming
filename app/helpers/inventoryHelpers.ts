import { saveInventoryOrderAction } from "../actions/inventoryActions";
import { EventInventoryItem } from "../lib/types";

type ItemId = string | number;
export type Columns = { pending: ItemId[]; in_inventory: ItemId[] };

export const saveInventoryOrder = async (next: Columns, eventId: number) => {
  try {
    await saveInventoryOrderAction(
      eventId,
      "pending",
      next.pending.map(Number),
    );
    await saveInventoryOrderAction(
      eventId,
      "in_inventory",
      next.in_inventory.map(Number),
    );
  } catch (error) {
    console.error("Save failed:", error);
  }
};

export const getInventoryColumns = (
  eventInventory: EventInventoryItem[],
): Columns => ({
  pending: eventInventory
    .filter((item) => item.status === "pending")
    .map((item) => item.inventoryItemId),

  in_inventory: eventInventory
    .filter((item) => item.status === "in_inventory")
    .map((item) => item.inventoryItemId),
});
