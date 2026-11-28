"use client";

import { ClipboardList, Pencil, Trash2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import EditEventForm from "./EditEventForm";
import useClickOutside from "../hooks/useClickOutside";
import EventInventoryModal from "./EventInventoryModal";
import { EventInventoryItem, InventoryCatalogueItem } from "../lib/types";
import { getInventoryData } from "../actions/inventoryActions";

interface EventActionsProps {
  id: number;
  eventName: string;
  eventDate: string;
  eventEndDate: string;
  description: string;
  imageUrl: string | null;
  spotifyUrl: string | null;
  spotifyInviteUrl: string | null;
  eventLocation: string;
  eventTimeZone: string;
  redirect?: string;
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
}: EventActionsProps) => {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isManagingInventory, setIsManagingInventory] =
    useState<boolean>(false);

  const [inventoryData, setInventoryData] = useState<{
    eventInventory: EventInventoryItem[];
    inventoryCatalogue: InventoryCatalogueItem[];
  } | null>(null);

  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);

  const closeModal = useCallback(() => setConfirmDelete(false), []);
  const onClose = useCallback(() => {
    setIsEditing(false);
    setIsManagingInventory(false);
    setInventoryData(null);
  }, []);
  const modalRef = useClickOutside(confirmDelete, closeModal);

  const handleInventoryClick = async () => {
    setInventoryData(null);
    setIsManagingInventory(true);
    try {
      setInventoryData(await getInventoryData(id));
    } catch (error) {
      console.error("getInventoryData failed:", error);
    }
  };

  const handleDelete = async () => {
    await fetch("/api/events", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id }),
    });
    if (redirect) {
      router.push(redirect);
    } else {
      router.refresh();
    }
  };

  return (
    <>
      <div className="absolute top-2 right-2 flex gap-2">
        <button
          onClick={handleInventoryClick}
          className="btn-secondary py-1.5! px-2! md:py-1! md:px-1.5! bg-white! text-zinc-700! hover:bg-zinc-100!"
        >
          <ClipboardList size={16} />
        </button>
        <button
          onClick={() => setIsEditing(true)}
          className="btn-secondary py-1.5! px-2! md:py-1! md:px-1.5! bg-white! text-zinc-700! hover:bg-zinc-100!"
        >
          <Pencil size={16} className="md:w-3.5 md:h-3.5" />
        </button>
        <button
          onClick={() => setConfirmDelete(true)}
          className="btn-danger py-1.5! px-2! md:py-1! md:px-1.5!"
        >
          <Trash2 size={16} className="md:w-3.5 md:h-3.5" />
        </button>
      </div>

      {confirmDelete && (
        <div className="modal-overlay">
          <div ref={modalRef} className="card danger-modal">
            <h3 className="form-heading">Delete Event</h3>
            <p className="text-body mb-6">
              Are you sure you want to delete this event? This cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={handleDelete}
                className="btn-danger flex items-center gap-2"
              >
                <Trash2 size={16} /> Delete
              </button>
              <button
                onClick={closeModal}
                className="btn-secondary flex items-center gap-2"
              >
                <X size={16} /> Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {isEditing && (
        <EditEventForm
          id={id}
          initialName={eventName}
          initialDate={eventDate}
          initialEndDate={eventEndDate}
          initialDescription={description}
          initialImageUrl={imageUrl}
          initialSpotifyUrl={spotifyUrl}
          initialSpotifyInviteUrl={spotifyInviteUrl}
          initialEventLocation={eventLocation}
          initialEventTimeZone={eventTimeZone}
          onClose={onClose}
        />
      )}
      {isManagingInventory && (
        <EventInventoryModal
          key={inventoryData ? "loaded" : "loading"}
          onClose={onClose}
          eventInventory={inventoryData?.eventInventory ?? []}
          inventoryCatalogue={inventoryData?.inventoryCatalogue ?? []}
          eventId={id}
          isLoading={inventoryData === null}
        />
      )}
    </>
  );
};

export default EventActions;
