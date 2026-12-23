"use client";

import { Suspense } from "react";
import {
  EventInventory,
  EventType,
  InventoryCatalogueItem,
} from "../lib/types";
import EventInventoryCard from "./EventInventoryCard";
import SortControls from "./SortControls";

interface EventInventoriesProps {
  inventories: {
    eventInventory: EventInventory;
    inventoryCatalogue: InventoryCatalogueItem[];
  }[];
  events: EventType[];
}

const PastInventories = ({ inventories, events }: EventInventoriesProps) => {
  if (events.length === 0) {
    return (
      <section className="flex flex-col gap-6">
        <h1 className="text-title">Past Event Inventories</h1>
        <p className="text-meta">No past event inventories to show.</p>;
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-title">Past Event Inventories</h1>
      <div className="flex items-center gap-3">
        <Suspense>
          <SortControls section="past" />
        </Suspense>
      </div>

      <ul className="flex flex-col gap-6">
        {events.map((event) => {
          const inventory = inventories.find(
            ({ eventInventory }) => eventInventory.eventId === event.id,
          );

          if (!inventory) return null;

          const { eventInventory, inventoryCatalogue } = inventory;

          return (
            <li key={event.id} className="grayscale opacity-75">
              <EventInventoryCard
                eventInventory={eventInventory}
                inventoryCatalogue={inventoryCatalogue}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default PastInventories;
