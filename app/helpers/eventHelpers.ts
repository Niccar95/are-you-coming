import { EventType } from "../lib/types";

export const filterUpcomingEvents = (events: EventType[]) =>
  events.filter(
    (event) => new Date(event.eventDate).getTime() >= new Date().getTime(),
  );

export const filterPastEvents = (events: EventType[]) =>
  events.filter(
    (event) => new Date(event.eventDate).getTime() < new Date().getTime(),
  );

export const sortByDate = (events: { eventDate: string }[], order: string) =>
  events.sort((a, b) =>
    order === "asc"
      ? new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
      : new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime(),
  );
