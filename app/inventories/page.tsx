import auth from "@/proxy";
import {
  getAllEventInventories,
  getInventoryCatalogue,
} from "../services/inventoryService";
import { toPlainObjects } from "../utils/toPlainObject";
import EventInventories from "../components/EventInventories";

const InventoriesPage = async () => {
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

  return (
    <div className="flex flex-col gap-12 max-w-3xl mx-auto">
      <EventInventories inventories={inventories} />
    </div>
  );
};

export default InventoriesPage;
