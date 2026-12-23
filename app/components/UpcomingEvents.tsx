"use client";

import { Suspense, useState } from "react";
import { EventType } from "../lib/types";
import EventCard from "./EventCard";
import EventActions from "./EventActions";
import { Settings2, Check } from "lucide-react";
import { formatDateForInput } from "../utils/dateTimeFormatters";
import SortControls from "./SortControls";

interface UpcomingEventsProps {
  events: EventType[];
}

const UpcomingEvents = ({ events }: UpcomingEventsProps) => {
  const [manageMode, setManageMode] = useState<boolean>(false);

  const toggleManageMode = () => {
    setManageMode(!manageMode);
  };

  if (events.length === 0)
    return (
      <section className="flex flex-col gap-6">
        <h1 className="text-title">Upcoming Events</h1>
        <p className="text-meta">No upcoming events to show.</p>;
      </section>
    );

  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-title">Upcoming Events</h1>
      <div className="flex items-center gap-3">
        <Suspense>
          <SortControls section="upcoming" />
        </Suspense>
        <button
          type="button"
          onClick={toggleManageMode}
          aria-label={manageMode ? "Finish managing events" : "Manage events"}
          aria-pressed={manageMode}
          title={manageMode ? "Done managing events" : "Manage events"}
          className="btn-outline-violet flex items-center gap-2 shrink-0"
        >
          {manageMode ? <Check size={16} /> : <Settings2 size={16} />}
        </button>
      </div>
      <ul className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 list-none">
        {events.map((event) => (
          <li key={event.id} className="relative">
            <EventCard
              id={event.id}
              name={event.name}
              eventDate={event.eventDate}
              description={event.description}
              imageUrl={event.imageUrl}
            />
            {manageMode && (
              <EventActions
                id={event.id}
                eventName={event.name}
                eventDate={formatDateForInput(event.eventDate, event.timeZone)}
                eventEndDate={formatDateForInput(
                  event.eventEndDate,
                  event.timeZone,
                )}
                description={event.description}
                spotifyUrl={event.spotifyUrl ?? null}
                spotifyInviteUrl={event.spotifyInviteUrl ?? null}
                imageUrl={event.imageUrl ?? null}
                eventLocation={event.eventLocation}
                eventTimeZone={event.timeZone}
              />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
};

export default UpcomingEvents;
