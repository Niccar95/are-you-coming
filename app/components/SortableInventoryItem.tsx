"use client";

import { Grip, Minus, Plus, Trash2, X } from "lucide-react";
import { useSortable } from "@dnd-kit/react/sortable";
import { InventoryCatalogueItem } from "../lib/types";
import { useCallback, useState } from "react";
import useClickOutside from "../hooks/useClickOutside";
import {
  deleteInventoryItemAction,
  updateQuantityAction,
} from "../actions/inventoryActions";
import DeleteButton from "./DeleteButton";

interface SortableInventoryItemProps {
  item: InventoryCatalogueItem;
  index: number;
  column: string;
  eventId: number;
  quantity: number;
  manageMode: boolean;
}

const SortableInventoryItem = ({
  item,
  index,
  column,
  eventId,
  quantity,
  manageMode,
}: SortableInventoryItemProps) => {
  const { ref } = useSortable({ id: item.id, index, group: column });

  const [itemQuantity, setItemQuantity] = useState<number>(quantity);

  const changeQuantity = async (requested: number) => {
    const newQuantity = Math.max(0, requested);
    setItemQuantity(newQuantity);

    try {
      await updateQuantityAction(eventId, item.id, newQuantity);
    } catch (error) {
      console.error("Quantity save failed:", error);
    }
  };

  return (
    <article className="relative">
      <div
        ref={ref}
        className="card shrink-0 md:shrink md:self-start text-violet-700 text-xs font-medium p-4! md:p-6! flex items-center gap-2 w-full cursor-pointer transition-colors hover:bg-violet-620"
      >
        <Grip size={18} className="shrink-0" />

        <p className="text-body">{item.name}</p>

        <div
          className={`hidden md:flex items-center gap-2 ml-auto shrink-0 ${
            manageMode ? "opacity-30" : ""
          }`}
        >
          <button
            type="button"
            disabled={manageMode}
            onClick={() => changeQuantity(itemQuantity - 1)}
            aria-label={`Remove one ${item.name}`}
            className="btn-outline-violet flex items-center gap-2 py-1! px-1.5! md:py-1.5! md:px-2.5!"
          >
            <Minus size={16} />
          </button>

          <input
            type="number"
            min={0}
            value={itemQuantity}
            disabled={manageMode}
            onChange={(e) => setItemQuantity(Number(e.target.value))}
            onBlur={() => changeQuantity(itemQuantity)}
            aria-label={`Amount of ${item.name}`}
            className="form-input w-16 text-center"
          />

          <button
            type="button"
            disabled={manageMode}
            onClick={() => changeQuantity(itemQuantity + 1)}
            aria-label={`Add one ${item.name}`}
            className="btn-outline-violet flex items-center gap-2 py-1! px-1.5! md:py-1.5! md:px-2.5!"
          >
            <Plus size={16} />
          </button>
        </div>
      </div>
      <div className="absolute right-2 top-2">
        {manageMode && (
          <DeleteButton
            onDelete={() => deleteInventoryItemAction(eventId, item.id)}
            title={`Remove ${item.name}`}
            message={`Are you sure you want to remove ${item.name} from your inventory? This cannot be undone.`}
          />
        )}
      </div>
    </article>
  );
};

export default SortableInventoryItem;
