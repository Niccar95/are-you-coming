import { EventInventory } from "../lib/types";
import EventInventoryCard from "./EventInventoryCard";

interface EventInventoriesProps {
  eventInventories: EventInventory[];
}

const EventInventories = ({ eventInventories }: EventInventoriesProps) => {
  return (
    <section className="flex flex-col gap-6">
      {eventInventories.map((eventInventory) => (
        <EventInventoryCard
          key={eventInventory.eventId}
          eventInventory={eventInventory}
        />
      ))}
    </section>
  );
};

export default EventInventories;
