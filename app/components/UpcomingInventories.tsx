"use client";

import { Suspense, useState } from "react";
import { Settings2, Check } from "lucide-react";
import {
  EventInventory,
  EventType,
  InventoryCatalogueItem,
} from "../lib/types";
import EventInventoryCard from "./EventInventoryCard";
import SortControls from "./SortControls";
import EventActions from "./EventActions";

interface EventInventoriesProps {
  inventories: {
    eventInventory: EventInventory;
    inventoryCatalogue: InventoryCatalogueItem[];
  }[];
  events: EventType[];
}

const UpcomingInventories = ({
  inventories,
  events,
}: EventInventoriesProps) => {
  const [manageMode, setManageMode] = useState<boolean>(false);

  const toggleManageMode = () => {
    setManageMode(!manageMode);
  };

  if (events.length === 0) {
    return (
      <section className="flex flex-col gap-6">
        <h1 className="text-title">Upcoming Event Inventories</h1>
        <p className="text-meta">No upcoming event inventories to show.</p>;
      </section>
    );
  }

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-title">Upcoming Event Inventories</h1>
      <div className="flex items-center gap-3">
        <Suspense>
          <SortControls section="upcoming" />
        </Suspense>

        <button
          type="button"
          onClick={toggleManageMode}
          aria-label={
            manageMode ? "Finish managing inventories" : "Manage inventories"
          }
          aria-pressed={manageMode}
          title={
            manageMode ? "Done managing inventories" : "Manage inventories"
          }
          className="btn-outline-violet flex items-center gap-2 shrink-0"
        >
          {manageMode ? <Check size={16} /> : <Settings2 size={16} />}
        </button>
      </div>

      <ul className="flex flex-col gap-6">
        {events.map((event) => {
          const inventory = inventories.find(
            ({ eventInventory }) => eventInventory.eventId === event.id,
          );

          if (!inventory) return null;

          const { eventInventory, inventoryCatalogue } = inventory;

          return (
            <li key={event.id} className="relative">
              <EventInventoryCard
                eventInventory={eventInventory}
                inventoryCatalogue={inventoryCatalogue}
              />
              {manageMode && (
                <EventActions id={eventInventory.eventId} refreshOnClose />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
};

export default UpcomingInventories;
