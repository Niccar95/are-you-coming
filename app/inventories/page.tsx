import auth from "@/proxy";
import {
  getAllEventInventories,
  getInventoryCatalogue,
} from "../services/inventoryService";
import { toPlainObjects } from "../utils/toPlainObject";
import PastInventories from "../components/PastInventories";
import { getSortedEventGroups } from "../helpers/eventHelpers";
import { getEvents } from "../services/eventService";
import UpcomingInventories from "../components/UpcomingInventories";

const InventoriesPage = async ({
  searchParams,
}: {
  searchParams: Promise<{ sortUpcomingEvent?: string; sortPastEvent?: string }>;
}) => {
  const session = await auth();

  if (!session?.user?.id) return null;

  const eventInventories = toPlainObjects(
    await getAllEventInventories(session.user.id),
  );

  const inventoryCatalogue = toPlainObjects(await getInventoryCatalogue());

  const inventories = eventInventories.map((eventInventory) => ({
    eventInventory,
    inventoryCatalogue,
  }));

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
      <section className="flex flex-col gap-6">
        <UpcomingInventories
          inventories={inventories}
          events={upcomingEvents}
        />
      </section>
      <section className="flex flex-col gap-6">
        <PastInventories inventories={inventories} events={pastEvents} />
      </section>
    </div>
  );
};

export default InventoriesPage;
