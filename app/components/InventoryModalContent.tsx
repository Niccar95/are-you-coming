"use client";

import { useState } from "react";
import useClickOutside from "../hooks/useClickOutside";
import {
  EventInventoryItem,
  InventoryCatalogueItem,
  InventoryCategory,
} from "../lib/types";

import { useDroppable } from "@dnd-kit/react";
import DraggableInventoryList from "./DraggableInventoryList";
import SortableInventoryItem from "./SortableInventoryItem";
import { ArrowDownToLine, Check, Settings2 } from "lucide-react";

interface InventoryProps {
  onClose: () => void;
  inventoryCatalogue: InventoryCatalogueItem[];
  pendingIds: (string | number)[];
  inventoryIds: (string | number)[];
  eventId: number;
  eventInventory: EventInventoryItem[];
  onDeleteItem: (itemId: number) => void;
}

const CATEGORIES: { name: InventoryCategory; emoji: string; bg: string }[] = [
  { name: "Food", emoji: "🍕", bg: "bg-orange-100" },
  { name: "Drinks", emoji: "🥤", bg: "bg-blue-100" },
  { name: "Decorations", emoji: "🎈", bg: "bg-pink-100" },
  { name: "Equipment", emoji: "🪑", bg: "bg-emerald-100" },
];

const InventoryModalContent = ({
  onClose,
  inventoryCatalogue,
  pendingIds,
  inventoryIds,
  eventId,
  eventInventory,
  onDeleteItem,
}: InventoryProps) => {
  const modalRef = useClickOutside(true, onClose);

  const [manageMode, setManageMode] = useState(false);

  const [selectedCategory, setSelectedCategory] =
    useState<InventoryCategory | null>(null);

  const [activeMobileColumn, setActiveMobileColumn] = useState<
    "pending" | "in_inventory"
  >("pending");

  const toggleManageMode = () => {
    setManageMode(!manageMode);
  };

  const placedIds = [...pendingIds, ...inventoryIds];

  const filteredInventory = inventoryCatalogue.filter(
    (item) =>
      item.category === selectedCategory && !placedIds.includes(item.id),
  );

  const pendingItems = pendingIds
    .map((id) => inventoryCatalogue.find((item) => item.id === id))
    .filter((item) => item !== undefined);

  const inventoryItems = inventoryIds
    .map((id) => inventoryCatalogue.find((item) => item.id === id))
    .filter((item) => item !== undefined);

  const { ref: pendingRef, isDropTarget: isPendingDropTarget } = useDroppable({
    id: "pending",
  });

  const { ref: inventoryRef, isDropTarget: isInventoryDropTarget } =
    useDroppable({
      id: "in_inventory",
    });

  const pendingActive = activeMobileColumn === "pending";
  const inventoryActive = activeMobileColumn === "in_inventory";

  return (
    <div className="modal-overlay">
      <div
        ref={modalRef}
        className="card modal md:max-w-[90%]! h-full flex flex-col"
      >
        <div className="flex gap-4 justify-between mb-4">
          <h2 className="text-title">Inventory Manager</h2>

          {/* <button
            type="button"
            onClick={toggleManageMode}
            aria-pressed={manageMode}
            className="btn-outline-violet flex items-center gap-2"
          >
            {manageMode ? <Check size={16} /> : <Settings2 size={16} />}
            {manageMode ? "Done" : "Manage Inventory"}
          </button> */}

          <button
            type="button"
            onClick={toggleManageMode}
            aria-label={
              manageMode ? "Finish managing inventory" : "Manage inventory"
            }
            aria-pressed={manageMode}
            title={manageMode ? "Done managing inventory" : "Manage inventory"}
            className="btn-outline-violet flex items-center gap-2"
          >
            {manageMode ? <Check size={16} /> : <Settings2 size={16} />}
          </button>
        </div>

        <div className="flex flex-col md:flex-row gap-3 md:gap-6 flex-1 min-h-0">
          <div className="flex flex-col gap-3 w-full md:w-1/3">
            <div className="md:hidden flex flex-row gap-2 overflow-x-auto p-2 rounded-lg bg-zinc-50/50 border border-zinc-100">
              {CATEGORIES.map(({ name, emoji, bg }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedCategory(name)}
                  className={`rounded-xl flex flex-row items-center justify-center gap-1 w-36 shrink-0 p-2 text-xs font-medium border-2 transition-all duration-150 ${
                    selectedCategory === name
                      ? "bg-violet-100 border-violet-500 text-violet-700"
                      : `${bg} border-transparent`
                  }`}
                >
                  <span className="text-2xl">{emoji}</span>
                  <span className="text-xs">{name}</span>
                </button>
              ))}
            </div>

            <div className="h-1/2 hidden md:grid grid-cols-2 gap-3">
              {CATEGORIES.map(({ name, emoji, bg }) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => setSelectedCategory(name)}
                  className={`rounded-xl flex flex-col items-center justify-center gap-2 cursor-pointer transition-all duration-150 hover:scale-[1.02] border-2 ${
                    selectedCategory === name
                      ? "bg-violet-100 border-violet-500 text-violet-700"
                      : `${bg} border-transparent hover:bg-violet-100`
                  }`}
                >
                  <span className="text-3xl">{emoji}</span>
                  <span className="font-medium">{name}</span>
                </button>
              ))}
            </div>

            <section className="flex flex-col min-h-0 md:flex-1">
              <div
                className={`shrink-0 flex flex-row gap-2 overflow-x-auto overflow-y-hidden h-17.5 md:h-auto md:flex-1 md:min-h-0 md:overflow-x-hidden md:overflow-y-auto md:flex-wrap rounded-lg bg-zinc-50/50 border border-zinc-100 p-2 md:p-4 ${!selectedCategory ? "justify-center items-center md:place-content-center" : "md:content-start"}}`}
              >
                <DraggableInventoryList
                  selectedCategory={selectedCategory}
                  filteredInventory={filteredInventory}
                />
              </div>
            </section>

            <div className="md:hidden flex rounded-md overflow-hidden border border-zinc-200">
              <button
                type="button"
                onClick={() => setActiveMobileColumn("pending")}
                aria-pressed={pendingActive}
                className={`flex-1 px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                  pendingActive
                    ? "bg-violet-600 text-white"
                    : "text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                Pending
                <span className="ml-1 opacity-80">({pendingItems.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveMobileColumn("in_inventory")}
                aria-pressed={inventoryActive}
                className={`flex-1 px-3 py-2 text-xs font-medium transition-colors cursor-pointer border-l border-zinc-200 ${
                  inventoryActive
                    ? "bg-violet-600 text-white"
                    : "text-zinc-600 hover:bg-zinc-50"
                }`}
              >
                In Inventory
                <span className="ml-1 opacity-80">
                  ({inventoryItems.length})
                </span>
              </button>
            </div>
          </div>

          <div
            className={`flex-1 flex ${inventoryActive ? "flex-col-reverse" : "flex-col"} md:flex-row gap-2 md:gap-6 min-h-0`}
          >
            <section
              className={`flex flex-col min-h-0 transition-[flex-grow,flex-basis] duration-300 ease-in-out motion-reduce:transition-none md:flex-1 ${
                pendingActive ? "flex-[1_1_0%]" : "flex-[0_0_3.5rem]"
              }`}
            >
              <h3 className="hidden md:block text-body font-semibold mb-2">
                Pending
              </h3>
              <div
                ref={pendingRef}
                className={`flex-1 min-h-0 rounded-lg border p-2 md:p-4 md:overflow-y-auto flex ${
                  isPendingDropTarget
                    ? "bg-violet-100 border-violet-500"
                    : "bg-zinc-50/50 border-zinc-200"
                } ${
                  pendingActive
                    ? "overflow-y-auto"
                    : "overflow-hidden max-md:items-center max-md:justify-center"
                } ${
                  pendingItems.length === 0
                    ? "items-center justify-center"
                    : "flex-col items-start gap-2"
                }`}
              >
                {!pendingActive && (
                  <p className="md:hidden text-meta flex items-center justify-center gap-2">
                    <ArrowDownToLine size={16} />
                    Drop item here
                    <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-medium text-zinc-700">
                      {pendingItems.length}
                    </span>
                  </p>
                )}
                <div
                  className={pendingActive ? "contents" : "hidden md:contents"}
                >
                  {pendingItems.length === 0 ? (
                    <p className="text-meta text-center">No pending items</p>
                  ) : (
                    pendingItems.map((item, index) => (
                      <SortableInventoryItem
                        key={item.id}
                        item={item}
                        index={index}
                        column="pending"
                        eventId={eventId}
                        quantity={
                          eventInventory.find(
                            (row) => row.inventoryItemId === item.id,
                          )?.quantity ?? 0
                        }
                        manageMode={manageMode}
                        onDeleteItem={onDeleteItem}
                      />
                    ))
                  )}
                </div>
              </div>
            </section>

            <section
              className={`flex flex-col min-h-0 transition-[flex-grow,flex-basis] duration-300 ease-in-out motion-reduce:transition-none md:flex-1 ${
                inventoryActive ? "flex-[1_1_0%]" : "flex-[0_0_3.5rem]"
              }`}
            >
              <h3 className="hidden md:block text-body font-semibold mb-2">
                In Inventory
              </h3>
              <div
                ref={inventoryRef}
                className={`flex-1 min-h-0 rounded-lg border p-2 md:p-4 md:overflow-y-auto flex ${
                  isInventoryDropTarget
                    ? "bg-violet-100 border-violet-500"
                    : "bg-zinc-50/50 border-zinc-200"
                } ${
                  inventoryActive
                    ? "overflow-y-auto"
                    : "overflow-hidden max-md:items-center max-md:justify-center"
                } ${
                  inventoryItems.length === 0
                    ? "items-center justify-center"
                    : "flex-col items-start gap-2"
                }`}
              >
                {!inventoryActive && (
                  <p className="md:hidden text-meta flex items-center justify-center gap-2">
                    <ArrowDownToLine size={16} />
                    Drop item here
                    <span className="rounded-full bg-zinc-200 px-2 py-0.5 text-xs font-medium text-zinc-700">
                      {inventoryItems.length}
                    </span>
                  </p>
                )}
                <div
                  className={
                    inventoryActive ? "contents" : "hidden md:contents"
                  }
                >
                  {inventoryItems.length === 0 ? (
                    <p className="text-meta text-center">
                      No items in inventory
                    </p>
                  ) : (
                    inventoryItems.map((item, index) => (
                      <SortableInventoryItem
                        key={item.id}
                        item={item}
                        index={index}
                        column="in_inventory"
                        eventId={eventId}
                        quantity={
                          eventInventory.find(
                            (row) => row.inventoryItemId === item.id,
                          )?.quantity ?? 0
                        }
                        manageMode={manageMode}
                        onDeleteItem={onDeleteItem}
                      />
                    ))
                  )}
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
};

export default InventoryModalContent;
