"use client";

import { Grip, Minus, Plus } from "lucide-react";
import { useSortable } from "@dnd-kit/react/sortable";
import { InventoryCatalogueItem } from "../lib/types";
import { useState } from "react";
import { updateQuantityAction } from "../actions/inventoryActions";

interface SortableInventoryItemProps {
  item: InventoryCatalogueItem;
  index: number;
  column: string;
  eventId: number;
  quantity: number;
}

const SortableInventoryItem = ({
  item,
  index,
  column,
  eventId,
  quantity,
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
    <article
      ref={ref}
      className="card shrink-0 md:shrink md:self-start text-violet-700 text-xs font-medium p-4! md:p-6! flex items-center gap-2 w-full cursor-pointer transition-colors hover:bg-violet-620"
    >
      <Grip size={18} className="shrink-0" />
      <p className="text-body">{item.name}</p>
      <div className="hidden md:flex items-center gap-2 ml-auto shrink-0">
        <button
          type="button"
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
          onChange={(e) => setItemQuantity(Number(e.target.value))}
          onBlur={() => changeQuantity(itemQuantity)}
          aria-label={`Amount of ${item.name}`}
          className="form-input w-16 text-center"
        />
        <button
          type="button"
          onClick={() => changeQuantity(itemQuantity + 1)}
          aria-label={`Add one ${item.name}`}
          className="btn-outline-violet flex items-center gap-2 py-1! px-1.5! md:py-1.5! md:px-2.5!"
        >
          <Plus size={16} />
        </button>
      </div>
    </article>
  );
};

export default SortableInventoryItem;
