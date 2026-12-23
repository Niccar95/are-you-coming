import { Suspense } from "react";
import { EventType } from "../lib/types";
import EventCard from "./EventCard";
import SortControls from "./SortControls";

interface PastEventsProps {
  events: EventType[];
}

const PastEvents = ({ events }: PastEventsProps) => {
  if (events.length === 0)
    return (
      <section className="flex flex-col gap-6">
        <h1 className="text-title">Past Events</h1>
        <p className="text-meta">No past events to show.</p>;
      </section>
    );

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-title">Past Events</h1>
      <Suspense>
        <SortControls section="past" />
      </Suspense>
      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 list-none">
        {events.map((event) => (
          <li key={event.id} className="grayscale opacity-75">
            <EventCard
              id={event.id}
              name={event.name}
              eventDate={event.eventDate}
              description={event.description}
              imageUrl={event.imageUrl}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};

export default PastEvents;
