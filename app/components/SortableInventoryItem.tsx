"use client";

import { Grip, Minus, Plus } from "lucide-react";
import { useSortable } from "@dnd-kit/react/sortable";
import { InventoryCatalogueItem } from "../lib/types";
import { useState } from "react";

import {
  deleteInventoryItemAction,
  updateQuantityAction,
} from "../actions/inventoryActions";
import DeleteButton from "./DeleteButton";
import Image from "next/image";

interface SortableInventoryItemProps {
  item: InventoryCatalogueItem;
  index: number;
  column: string;
  eventId: number;
  quantity: number;
  manageMode: boolean;
  onDeleteItem: (itemId: number) => void;
}

const SortableInventoryItem = ({
  item,
  index,
  column,
  eventId,
  quantity,
  manageMode,
  onDeleteItem,
}: SortableInventoryItemProps) => {
  const { ref } = useSortable({ id: item.id, index, group: column });

  const [itemQuantity, setItemQuantity] = useState<number>(quantity);
  const [imageError, setImageError] = useState<boolean>(false);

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
    <div className="relative w-full">
      <article
        ref={ref}
        className="card shrink-0 md:shrink md:self-start text-violet-700 text-xs font-medium p-4! flex gap-3 cursor-pointer transition-colors hover:bg-violet-620"
      >
        <Grip size={20} className="shrink-0 self-center mr-2" />
        {item.image && !imageError ? (
          <div className="w-12 h-15">
            <Image
              src={`/items/${item.image}`}
              alt={item.name}
              width={200}
              height={200}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover rounded-lg"
            />
          </div>
        ) : (
          <span
            className="w-12 text-2xl text-center self-center"
            aria-hidden="true"
          >
            {item.emoji}
          </span>
        )}

        <div className="flex flex-col gap-2">
          <p className="text-body">{item.name}</p>
          <div
            className={`flex items-center gap-2 ml-auto shrink-0 ${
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
              id={`quantity-${item.id}`}
              type="number"
              min={0}
              value={itemQuantity}
              disabled={manageMode}
              onChange={(e) => setItemQuantity(Number(e.target.value))}
              onBlur={() => changeQuantity(itemQuantity)}
              aria-label={`Amount of ${item.name}`}
              className="form-input px-2! w-10 md:w-14 text-center"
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
      </article>
      <div className="absolute right-2 top-2">
        {manageMode && (
          <DeleteButton
            onDelete={async () => {
              await deleteInventoryItemAction(eventId, item.id);
              onDeleteItem(item.id);
            }}
            title={`Remove ${item.name}`}
            message={`Are you sure you want to remove ${item.name} from your inventory? This cannot be undone.`}
          />
        )}
      </div>
    </div>
  );
};

export default SortableInventoryItem;
