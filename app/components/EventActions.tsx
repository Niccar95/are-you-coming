"use client";

import { ClipboardList, Pencil } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import EditEventForm from "./EditEventForm";
import EventInventoryModal from "./EventInventoryModal";
import { EventInventoryItem, InventoryCatalogueItem } from "../lib/types";
import { getInventoryData } from "../actions/inventoryActions";
import DeleteButton from "./DeleteButton";

interface EventActionsProps {
  id?: number;
  eventName?: string;
  eventDate?: string;
  eventEndDate?: string;
  description?: string;
  imageUrl?: string | null;
  spotifyUrl?: string | null;
  spotifyInviteUrl?: string | null;
  eventLocation?: string;
  eventTimeZone?: string;
  redirect?: string;
  refreshOnClose?: boolean;
}

const EventActions = ({
  id,
  eventName,
  eventDate,
  eventEndDate,
  description,
  imageUrl,
  spotifyUrl,
  spotifyInviteUrl,
  eventLocation,
  eventTimeZone,
  redirect,
  refreshOnClose = false,
}: EventActionsProps) => {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isManagingInventory, setIsManagingInventory] =
    useState<boolean>(false);

  const [inventoryData, setInventoryData] = useState<{
    eventInventory: EventInventoryItem[];
    inventoryCatalogue: InventoryCatalogueItem[];
  } | null>(null);

  const hasEditData =
    id !== undefined &&
    eventName !== undefined &&
    eventDate !== undefined &&
    eventEndDate !== undefined &&
    description !== undefined &&
    eventLocation !== undefined &&
    eventTimeZone !== undefined;

  const onClose = useCallback(() => {
    setIsEditing(false);
    setIsManagingInventory(false);
    setInventoryData(null);
  }, []);

  const handleInventoryClick = async (eventId: number) => {
    setInventoryData(null);
    setIsManagingInventory(true);
    try {
      setInventoryData(await getInventoryData(eventId));
    } catch (error) {
      console.error("getInventoryData failed:", error);
    }
  };

  const handleDelete = async (eventId: number) => {
    const response = await fetch("/api/events", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: eventId }),
    });

    if (!response.ok) {
      throw new Error("Failed to delete event.");
    }

    if (redirect) {
      router.push(redirect);
    } else {
      router.refresh();
    }
  };

  return (
    <>
      <div className="absolute top-2 right-2 flex gap-2">
        {id !== undefined && (
          <button
            onClick={() => handleInventoryClick(id)}
            className="btn-secondary py-1.5! px-2! md:py-1! md:px-1.5! bg-white! text-zinc-700! hover:bg-zinc-100!"
          >
            <ClipboardList size={16} />
          </button>
        )}

        {hasEditData && (
          <>
            <button
              onClick={() => setIsEditing(true)}
              className="btn-secondary py-1.5! px-2! md:py-1! md:px-1.5! bg-white! text-zinc-700! hover:bg-zinc-100!"
            >
              <Pencil size={16} className="md:w-3.5 md:h-3.5" />
            </button>

            <DeleteButton
              onDelete={() => handleDelete(id)}
              title="Delete Event"
              message="Are you sure you want to delete this event? This cannot be undone."
            />
          </>
        )}
      </div>

      {hasEditData && isEditing && (
        <EditEventForm
          id={id}
          initialName={eventName}
          initialDate={eventDate}
          initialEndDate={eventEndDate}
          initialDescription={description}
          initialImageUrl={imageUrl ?? null}
          initialSpotifyUrl={spotifyUrl ?? null}
          initialSpotifyInviteUrl={spotifyInviteUrl ?? null}
          initialEventLocation={eventLocation}
          initialEventTimeZone={eventTimeZone}
          onClose={onClose}
        />
      )}

      {id !== undefined && isManagingInventory && (
        <EventInventoryModal
          key={inventoryData ? "loaded" : "loading"}
          onClose={onClose}
          eventInventory={inventoryData?.eventInventory ?? []}
          inventoryCatalogue={inventoryData?.inventoryCatalogue ?? []}
          eventId={id}
          isLoading={inventoryData === null}
          refreshOnClose={refreshOnClose}
        />
      )}
    </>
  );
};

export default EventActions;
