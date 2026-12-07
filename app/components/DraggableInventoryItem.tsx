"use client";

import { Grip } from "lucide-react";
import { useDraggable } from "@dnd-kit/react";
import { InventoryCatalogueItem } from "../lib/types";
import Image from "next/image";
import { useState } from "react";

interface DraggableInventoryItemProps {
  item: InventoryCatalogueItem;
}

const DraggableInventoryItem = ({ item }: DraggableInventoryItemProps) => {
  const { ref } = useDraggable({
    id: item.id,
  });

  const [imageError, setImageError] = useState<boolean>(false);

  return (
    <article
      ref={ref}
      className="card w-fit text-nowrap md:w-full md:self-start text-violet-700 text-xs font-medium p-4! flex items-center gap-2 md:gap-3 cursor-pointer transition-colors hover:bg-violet-620"
    >
      <Grip size={20} className="shrink-0 mr-2" />

      {item.image && !imageError ? (
        <div className="w-8 h-full md:w-12 md:h-15">
          <Image
            src={`/items/${item.image}`}
            alt={item.name}
            width={200}
            height={200}
            onError={() => setImageError(true)}
            className="w-full h-full object-cover rounded-sm md:rounded-lg"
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
      <span>{item.name}</span>
    </article>
  );
};

export default DraggableInventoryItem;
