"use client";

import Link from "next/link";
import { EventInventory, InventoryCatalogueItem } from "../lib/types";
import EventActions from "./EventActions";

interface EventInventoryProps {
  eventInventory: EventInventory;
  inventoryCatalogue: InventoryCatalogueItem[];
  manageMode: boolean;
}

const EventInventoryCard = ({
  eventInventory,
  inventoryCatalogue,
  manageMode,
}: EventInventoryProps) => {
  const inventoryItems = eventInventory.inventory;

  const unitQuantity = inventoryItems.reduce(
    (total, item) => total + item.quantity,
    0,
  );

  const items = inventoryItems.map((inventoryItem) => {
    const item = inventoryCatalogue.find(
      (catalogueItem) => catalogueItem.id === inventoryItem.inventoryItemId,
    );

    return {
      id: inventoryItem.id,
      name: item?.name ?? "Unknown item",
      quantity: inventoryItem.quantity,
      status: inventoryItem.status,
    };
  });

  const pendingItems = items.filter((item) => item.status === "pending");

  const itemsInInventory = items.filter(
    (item) => item.status === "in_inventory",
  );

  const itemAmount = items.length;

  return (
    <article className="card relative">
      {manageMode && (
        <EventActions id={eventInventory.eventId} refreshOnClose />
      )}

      <h2 className="text-subtitle mb-2">{eventInventory.eventName}</h2>

      <p className="text-meta mb-2">
        {itemAmount} different items · {unitQuantity} total units.
      </p>

      {items.length === 0 ? (
        <p className="text-subtle">
          This event currently has no pending items or items in inventory.
        </p>
      ) : (
        <section className="flex flex-col md:flex-row gap-6">
          <div className="flex flex-col">
            <h3 className="text-md font-semibold text-zinc-700 mb-2">
              Pending items:
            </h3>

            <div className="flex gap-2">
              <ul className="flex flex-col mb-2">
                {pendingItems.map((item) => (
                  <li key={item.id} className="text-body">
                    {item.name}:
                  </li>
                ))}
              </ul>

              <ul className="flex flex-col mb-2">
                {pendingItems.map((item) => (
                  <li key={item.id} className="text-body">
                    {item.quantity}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col">
            <h3 className="text-md font-semibold text-zinc-700 mb-2">
              Items in inventory:
            </h3>

            <div className="flex gap-2">
              <ul className="flex flex-col mb-2">
                {itemsInInventory.map((item) => (
                  <li key={item.id} className="text-body">
                    {item.name}:
                  </li>
                ))}
              </ul>

              <ul className="flex flex-col mb-2">
                {itemsInInventory.map((item) => (
                  <li key={item.id} className="text-body">
                    {item.quantity}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}

      <Link
        href={`/events/${eventInventory.eventId}`}
        className="inline-block text-sm font-medium mt-4 text-violet-600 hover:text-violet-700 transition-colors"
      >
        View event →
      </Link>
    </article>
  );
};

export default EventInventoryCard;
