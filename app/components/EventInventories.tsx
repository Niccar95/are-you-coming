"use client";

import { useState } from "react";
import { Settings2, Check } from "lucide-react";
import { EventInventory, InventoryCatalogueItem } from "../lib/types";
import EventInventoryCard from "./EventInventoryCard";

interface EventInventoriesProps {
  inventories: {
    eventInventory: EventInventory;
    inventoryCatalogue: InventoryCatalogueItem[];
  }[];
}

const EventInventories = ({ inventories }: EventInventoriesProps) => {
  const [manageMode, setManageMode] = useState<boolean>(false);

  const toggleManageMode = () => {
    setManageMode(!manageMode);
  };

  if (inventories.length === 0) {
    return <p className="text-meta">No event inventories to show.</p>;
  }

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-title">Inventory Manager</h1>
      <div className="flex items-center justify-end">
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

      <div className="flex flex-col gap-6">
        {inventories.map(({ eventInventory, inventoryCatalogue }) => (
          <EventInventoryCard
            key={eventInventory.eventId}
            eventInventory={eventInventory}
            inventoryCatalogue={inventoryCatalogue}
            manageMode={manageMode}
          />
        ))}
      </div>
    </section>
  );
};

export default EventInventories;
