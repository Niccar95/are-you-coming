import { getEvents } from "../services/eventService";

import { getSortedEventGroups } from "../helpers/eventHelpers";
import UpcomingEvents from "../components/UpcomingEvents";
import { toPlainObjects } from "../utils/toPlainObject";
import PastEvents from "../components/PastEvents";

const EventsPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ sortUpcomingEvent?: string; sortPastEvent?: string }>;
}) => {
  const { sortUpcomingEvent = "asc", sortPastEvent = "desc" } =
    await searchParams;
  const events = await getEvents();

  const allEvents = toPlainObjects(events);

  const { upcomingEvents, pastEvents } = getSortedEventGroups(
    allEvents,
    sortUpcomingEvent,
    sortPastEvent,
  );

  return (
    <div className="flex flex-col gap-12 max-w-3xl mx-auto">
      <UpcomingEvents events={upcomingEvents} />

      <PastEvents events={pastEvents} />
    </div>
  );
};

export default EventsPage;
