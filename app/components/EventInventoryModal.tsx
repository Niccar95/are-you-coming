"use client";

import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";

import { isSortable } from "@dnd-kit/react/sortable";
import InventoryModalContent from "./InventoryModalContent";
import { EventInventoryItem, InventoryCatalogueItem } from "../lib/types";
import { useState } from "react";
import {
  type Columns,
  getInventoryColumns,
  saveInventoryOrder,
} from "../helpers/inventoryHelpers";
import Spinner from "./Spinner";
import { useRouter } from "next/navigation";
interface InventoryModalProps {
  onClose: () => void;
  eventInventory: EventInventoryItem[];
  inventoryCatalogue: InventoryCatalogueItem[];
  eventId: number;
  isLoading: boolean;
  refreshOnClose?: boolean;
}

const EventInventoryModal = ({
  onClose,
  eventInventory,
  inventoryCatalogue,
  eventId,
  isLoading,
  refreshOnClose = false,
}: InventoryModalProps) => {
  const [columns, setColumns] = useState<Columns>(
    getInventoryColumns(eventInventory),
  );

  const router = useRouter();

  const handleClose = () => {
    onClose();

    if (refreshOnClose) {
      router.refresh();
    }
  };
  const handleDeletedItem = (itemId: number) => {
    setColumns((prev) => ({
      ...prev,
      pending: prev.pending.filter((id) => id !== itemId),
      in_inventory: prev.in_inventory.filter((id) => id !== itemId),
    }));
  };

  return (
    <DragDropProvider
      onDragOver={(event) => {
        if (!isSortable(event.operation.source)) return;
        setColumns((prev) => move(prev, event) as Columns);
      }}
      onDragEnd={async (event) => {
        if (event.canceled) return;

        const { source, target } = event.operation;
        if (!source) return;

        if (isSortable(source)) {
          await saveInventoryOrder(columns, eventId);
          return;
        }

        if (!target) return;

        let column: "pending" | "in_inventory" | null = null;

        if (target.id === "pending" || target.id === "in_inventory") {
          column = target.id;
        } else if (columns.pending.includes(target.id)) {
          column = "pending";
        } else if (columns.in_inventory.includes(target.id)) {
          column = "in_inventory";
        }

        if (!column) return;

        const updatedColumnItems = [...columns[column]];
        const index = updatedColumnItems.indexOf(target.id);

        if (index === -1) {
          updatedColumnItems.push(source.id);
        } else {
          updatedColumnItems.splice(index, 0, source.id);
        }

        const updatedColumns = {
          pending: columns.pending,
          in_inventory: columns.in_inventory,
        };

        updatedColumns[column] = updatedColumnItems;

        setColumns(updatedColumns);
        await saveInventoryOrder(updatedColumns, eventId);
      }}
    >
      <InventoryModalContent
        onClose={handleClose}
        inventoryCatalogue={inventoryCatalogue}
        pendingIds={columns.pending}
        inventoryIds={columns.in_inventory}
        eventId={eventId}
        eventInventory={eventInventory}
        onDeleteItem={handleDeletedItem}
      />

      {isLoading && <Spinner />}
    </DragDropProvider>
  );
};

export default EventInventoryModal;
