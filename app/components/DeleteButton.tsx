"use client";

import { Trash2, X } from "lucide-react";
import { useCallback, useState } from "react";
import useClickOutside from "../hooks/useClickOutside";

interface DeleteButtonProps {
  onDelete: () => void | Promise<void>;
  title?: string;
  message?: string;
}

const DeleteButton = ({
  onDelete,
  title = "Delete",
  message = "Are you sure you want to delete this? This cannot be undone.",
}: DeleteButtonProps) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  const closeModal = useCallback(() => {
    if (!isDeleting) setConfirmDelete(false);
  }, [isDeleting]);

  const modalRef = useClickOutside(confirmDelete, closeModal);

  const handleDelete = async () => {
    try {
      setIsDeleting(true);
      await onDelete();
      setConfirmDelete(false);
    } catch (error) {
      console.error("Delete failed:", error);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setConfirmDelete(true)}
        className="btn-danger py-1.5! px-2! md:py-1! md:px-1.5!"
        aria-label={title}
      >
        <Trash2 size={16} />
      </button>

      {confirmDelete && (
        <div className="modal-overlay">
          <div ref={modalRef} className="card danger-modal">
            <h3 className="text-subtitle mb-2">{title}</h3>

            <p className="text-body mb-6">{message}</p>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleDelete}
                disabled={isDeleting}
                className="btn-danger flex items-center gap-2"
              >
                <Trash2 size={16} />
                {isDeleting ? "Deleting..." : "Delete"}
              </button>

              <button
                type="button"
                onClick={closeModal}
                disabled={isDeleting}
                className="btn-secondary flex items-center gap-2"
              >
                <X size={16} /> Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default DeleteButton;
