import { EventInventoryItemStatus, InventoryCategory } from "../types";

export class CatalogueItemClass {
  id: number;
  name: string;
  emoji: string;
  category: InventoryCategory;
  image: string;

  constructor(
    id: number,
    name: string,
    emoji: string,
    category: InventoryCategory,
    image: string,
  ) {
    this.id = id;
    this.name = name;
    this.emoji = emoji;
    this.category = category;
    this.image = image;
  }

  toJSON() {
    return {
      id: this.id,
      name: this.name,
      emoji: this.emoji,
      category: this.category,
      image: this.image,
    };
  }
}

export class InventoryItemClass {
  id: number;
  eventId: number;
  inventoryItemId: number;
  quantity: number;
  status: EventInventoryItemStatus;

  constructor(
    id: number,
    eventId: number,
    inventoryItemId: number,
    quantity: number,
    status: EventInventoryItemStatus,
  ) {
    this.id = id;
    this.eventId = eventId;
    this.inventoryItemId = inventoryItemId;
    this.quantity = quantity;
    this.status = status;
  }

  hasValidQuantity(): boolean {
    return Number.isInteger(this.quantity) && this.quantity >= 0;
  }

  toJSON() {
    return {
      id: this.id,
      eventId: this.eventId,
      inventoryItemId: this.inventoryItemId,
      quantity: this.quantity,
      status: this.status,
    };
  }
}
export class EventInventoryClass {
  eventId: number;
  eventName: string;
  inventory: InventoryItemClass[];

  constructor(
    eventId: number,
    eventName: string,
    inventory: InventoryItemClass[],
  ) {
    this.eventId = eventId;
    this.eventName = eventName;
    this.inventory = inventory;
  }

  toJSON() {
    return {
      eventId: this.eventId,
      eventName: this.eventName,
      inventory: this.inventory.map((item) => item.toJSON()),
    };
  }
}
