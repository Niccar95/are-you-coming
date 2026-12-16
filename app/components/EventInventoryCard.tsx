import { getInventoryData } from "../actions/inventoryActions";
import { EventInventory } from "../lib/types";

interface EventInventoryProps {
  eventInventory: EventInventory;
}

const EventInventoryCard = async ({ eventInventory }: EventInventoryProps) => {
  const { eventInventory: inventoryItems, inventoryCatalogue } =
    await getInventoryData(eventInventory.eventId);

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
    <article key={eventInventory.eventId} className="card">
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
              Pending items:{" "}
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
                  <li key={item.id}>
                    <p className="text-body">{item.quantity}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-col">
            <h3 className="text-md font-semibold text-zinc-700 mb-2">
              Items in inventory:{" "}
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
                  <li key={item.id}>
                    <p className="text-body">{item.quantity}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      )}
    </article>
  );
};

export default EventInventoryCard;
