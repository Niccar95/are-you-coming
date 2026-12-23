import { EventType } from "../lib/types";

export const filterUpcomingEvents = (events: EventType[]) =>
  events.filter(
    (event) => new Date(event.eventDate).getTime() >= new Date().getTime(),
  );

export const filterPastEvents = (events: EventType[]) =>
  events.filter(
    (event) => new Date(event.eventDate).getTime() < new Date().getTime(),
  );

export const sortByDate = (events: EventType[], order: string): EventType[] =>
  [...events].sort((a, b) =>
    order === "asc"
      ? new Date(a.eventDate).getTime() - new Date(b.eventDate).getTime()
      : new Date(b.eventDate).getTime() - new Date(a.eventDate).getTime(),
  );

export const getSortedEventGroups = (
  events: EventType[],
  sortUpcomingEvent: string,
  sortPastEvent: string,
) => {
  const upcomingEvents = sortByDate(
    filterUpcomingEvents(events),
    sortUpcomingEvent,
  );

  const pastEvents = sortByDate(filterPastEvents(events), sortPastEvent);

  return { upcomingEvents, pastEvents };
};
