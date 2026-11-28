import { describe, it, expect, vi, beforeEach } from "vitest";
import { getInventoryColumns, saveInventoryOrder } from "./inventoryHelpers";
import { saveInventoryOrderAction } from "../actions/inventoryActions";
import { EventInventoryItem } from "../lib/types";

vi.mock("../actions/inventoryActions", () => ({
  saveInventoryOrderAction: vi.fn(),
}));

describe("saveInventoryOrder", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should save both inventory columns", async () => {
    await saveInventoryOrder(
      {
        pending: [10, 20],
        in_inventory: [30, 40],
      },
      1,
    );

    expect(saveInventoryOrderAction).toHaveBeenCalledTimes(2);
  });

  it("should convert item IDs to numbers", async () => {
    const columns = {
      pending: ["10", "20"],
      in_inventory: ["30", "40"],
    };

    await saveInventoryOrder(columns, 1);

    expect(saveInventoryOrderAction).toHaveBeenNthCalledWith(
      1,
      1,
      "pending",
      [10, 20],
    );

    expect(saveInventoryOrderAction).toHaveBeenNthCalledWith(
      2,
      1,
      "in_inventory",
      [30, 40],
    );
  });

  it("should handle errors when saving fails", async () => {
    vi.mocked(saveInventoryOrderAction).mockRejectedValue(
      new Error("Save failed"),
    );
    await expect(
      saveInventoryOrder(
        {
          pending: [10, 20],
          in_inventory: [30, 40],
        },
        1,
      ),
    ).resolves.toBeUndefined();

    expect(saveInventoryOrderAction).toHaveBeenCalledTimes(1);
    expect(saveInventoryOrderAction).toHaveBeenCalledWith(
      1,
      "pending",
      [10, 20],
    );
  });
});

describe("getInventoryColumns", () => {
  it("should separate pending and in_inventory items", () => {
    const eventInventory = [
      { inventoryItemId: 10, status: "pending" },
      { inventoryItemId: 20, status: "in_inventory" },
      { inventoryItemId: 30, status: "pending" },
      { inventoryItemId: 40, status: "in_inventory" },
    ] as EventInventoryItem[];

    expect(getInventoryColumns(eventInventory)).toEqual({
      pending: [10, 30],
      in_inventory: [20, 40],
    });
  });

  it("should return empty columns when inventory is empty", () => {
    expect(getInventoryColumns([])).toEqual({
      pending: [],
      in_inventory: [],
    });
  });
});
