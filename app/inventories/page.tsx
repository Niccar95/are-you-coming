import auth from "@/proxy";
import { getAllEventInventories } from "../services/inventoryService";
import { toPlainObjects } from "../utils/toPlainObject";
import EventInventories from "../components/EventInventories";

const InventoriesPage = async () => {
  const session = await auth();

  if (!session?.user?.id) return null;

  const userId = session?.user?.id;

  const eventInventoriesData = await getAllEventInventories(userId);
  const eventInventories = toPlainObjects(eventInventoriesData);

  return (
    <div className="flex flex-col gap-12 max-w-3xl mx-auto">
      <h1 className="text-title">Inventory Manager</h1>

      <EventInventories eventInventories={eventInventories} />
    </div>
  );
};

export default InventoriesPage;
