export type EventType = {
  id: number;
  name: string;
  eventDate: string;
  eventEndDate: string;
  description: string;
  userId: string;
  imageUrl: string | null;
  spotifyUrl: string | null;
  spotifyInviteUrl: string | null;
  eventLocation: string;
  hostName: string;
  timeZone: string;
};

export type AttendeeType = {
  id: number;
  name: string;
  email: string;
  responseStatus: ResponseStatus;
};

export type ResponseStatus = "unsure" | "coming" | "skipping";

// for later implementation
// export const statusLabels: Record<ResponseStatus, string> = {
//   unsure: "Pending response",
//   coming: "Invitation accepted",
//   skipping: "Invitation declined",
// };

export type ResponseLogType = {
  id: number;
  eventId: number;
  attendeeId: number;
  attendeeName: string;
  responseStatus: ResponseStatus;
  createdAt: Date;
  eventName: string;
};

export type InventoryCategory = "Food" | "Drinks" | "Decorations" | "Equipment";

export type EventInventory = {
  eventId: number;
  eventName: string;
  inventory: EventInventoryItem[];
};

export type InventoryCatalogueItem = {
  id: number;
  name: string;
  emoji: string;
  category: InventoryCategory;
  image: string;
};

export type EventInventoryItem = {
  id: number;
  eventId: number;
  inventoryItemId: number;
  quantity: number;
  status: EventInventoryItemStatus;
};

export type EventInventoryItemStatus =
  | "unselected"
  | "pending"
  | "in_inventory";
