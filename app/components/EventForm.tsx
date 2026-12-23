"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Plus, X, CalendarPlus, ImagePlus, CheckCircle } from "lucide-react";
import Image from "next/image";
import { upload } from "@vercel/blob/client";
import useClickOutside from "../hooks/useClickOutside";
import Spinner from "./Spinner";
import MiniAssistant from "./MiniAssistant";
import { formatDate, formatDateToUtc } from "../utils/dateTimeFormatters";
import TimeZoneSelect from "./TimeZoneSelect";

interface FormProps {
  selectedDate?: Date;
}

const EventForm = ({ selectedDate }: FormProps) => {
  const router = useRouter();
  const [eventName, setEventName] = useState<string>("");

  const [eventDate, setEventDate] = useState<string>(
    selectedDate ? formatDate(selectedDate) : "",
  );

  const [eventEndDate, setEventEndDate] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [fileName, setFileName] = useState<string>("");
  const [eventLocation, setEventLocation] = useState<string>("");
  const [eventTimeZone, setEventTimeZone] = useState("");
  const [spotifyUrl, setSpotifyUrl] = useState<string>("");
  const [spotifyInviteUrl, setSpotifyInviteUrl] = useState<string>("");
  const [openEventForm, setOpenEventForm] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<boolean>(false);
  const onClose = useCallback(() => setOpenEventForm(false), []);
  const formRef = useClickOutside(openEventForm, onClose);
  const [openNameAssistant, setOpenNameAssistant] = useState<boolean>(false);
  const [openDescriptionAssistant, setOpenDescriptionAssistant] =
    useState<boolean>(false);
  const inputFileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;

    const timeout = setTimeout(() => {
      setEventTimeZone(timezone);
    }, 0);

    return () => clearTimeout(timeout);
  }, []);

  const toggleEventForm = () => {
    setOpenEventForm(!openEventForm);
  };

  const addNewEvent = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (
      !eventName ||
      !eventDate ||
      !eventEndDate ||
      !description ||
      !eventLocation
    ) {
      setError("Please fill in all required fields.");
      return;
    }

    const timezone =
      eventTimeZone || Intl.DateTimeFormat().resolvedOptions().timeZone;

    const utcDate = formatDateToUtc(eventDate, timezone);
    const utcEndDate = formatDateToUtc(eventEndDate, timezone);

    if (new Date(utcDate) <= new Date()) {
      setError("Event date must be in the future.");
      return;
    }

    if (new Date(utcEndDate) <= new Date(utcDate)) {
      setError("Event end date must be later than the event date.");
      return;
    }

    const spotifyFieldsMismatch =
      Boolean(spotifyUrl) !== Boolean(spotifyInviteUrl);

    if (spotifyFieldsMismatch) {
      setError(
        "Both Spotify fields are required. Please fill in the playlist URL and the collab invite URL.",
      );
      return;
    }

    setError("");
    setLoading(true);

    try {
      let imageUrl: string | null = null;
      const file = inputFileRef.current?.files?.[0];

      if (file) {
        const newBlob = await upload(file.name, file, {
          access: "public",
          handleUploadUrl: "/api/upload",
        });
        imageUrl = newBlob.url;
      }

      const response = await fetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: eventName,
          event_date: utcDate,
          event_end_date: utcEndDate,
          description: description,
          image_url: imageUrl,
          spotify_url: spotifyUrl,
          spotify_invite_url: spotifyInviteUrl,
          event_location: eventLocation || null,
          timezone,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add new event");
      }

      setEventName("");
      setEventDate("");
      setEventEndDate("");
      setDescription("");
      setEventLocation("");
      setEventTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
      setSpotifyUrl("");
      setSpotifyInviteUrl("");
      setFileName("");
      setSuccess(true);
      setOpenEventForm(false);
      router.refresh();
      setTimeout(() => setSuccess(false), 4000);
    } catch (error) {
      console.error("Error adding new event:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center gap-4">
      {loading && <Spinner />}
      <button
        onClick={toggleEventForm}
        className="btn-outline-violet flex items-center gap-2"
      >
        <Plus size={16} />
        New Event
      </button>
      {success && (
        <p className="flex items-center gap-2 text-sm text-violet-600">
          <CheckCircle size={16} />
          Event created successfully!
        </p>
      )}

      {openEventForm && (
        <div className="modal-overlay">
          <div ref={formRef} className="form-card form-modal">
            <h3 className="form-title">Create Event</h3>
            <form
              onSubmit={addNewEvent}
              className="flex flex-col gap-4 p-3 overflow-y-auto"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <label htmlFor="name" className="form-label">
                    Event Name <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setOpenNameAssistant(!openNameAssistant)}
                    className="cursor-pointer shadow-even border border-violet-200 rounded-full"
                  >
                    <Image
                      src="/AI-assistant.svg"
                      alt="Aria AI"
                      width={28}
                      height={28}
                    />
                  </button>
                </div>
                <input
                  id="name"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  type="text"
                  placeholder="Enter event name"
                  className="form-input"
                />
                <MiniAssistant
                  isOpen={openNameAssistant}
                  fieldType="name"
                  suggestion={(value) => setEventName(value)}
                />
              </div>

              <div className="flex flex-col gap-4 md:flex-row md:gap-2">
                <div className="flex flex-col gap-2">
                  <label htmlFor="eventStartDate" className="form-label">
                    Event Start Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="eventStartDate"
                    value={eventDate}
                    onChange={(e) => setEventDate(e.target.value)}
                    type="datetime-local"
                    className="form-input"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="eventEndDate" className="form-label">
                    Event End Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="eventEndDate"
                    value={eventEndDate}
                    onChange={(e) => setEventEndDate(e.target.value)}
                    type="datetime-local"
                    className="form-input"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <label htmlFor="eventLocation" className="form-label">
                  Location <span className="text-red-500">*</span>
                </label>
                <input
                  id="eventLocation"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  type="text"
                  placeholder="Enter event location"
                  className="form-input"
                />
              </div>

              <TimeZoneSelect
                value={eventTimeZone}
                onChange={setEventTimeZone}
              />

              <div className="flex flex-col gap-2">
                <span className="form-label">Event Image (Optional)</span>
                <label
                  htmlFor="imageFile"
                  className={`flex items-center gap-2 px-4 py-2 border border-dashed rounded-lg text-sm cursor-pointer transition-colors ${
                    fileName
                      ? "border-violet-400 text-violet-600"
                      : "border-zinc-300 text-zinc-500 hover:border-violet-400 hover:text-violet-600"
                  }`}
                >
                  <ImagePlus size={16} />
                  {fileName || "Choose image..."}
                </label>
                <input
                  id="imageFile"
                  name="file"
                  ref={inputFileRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => setFileName(e.target.files?.[0]?.name || "")}
                />
              </div>

              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <label htmlFor="description" className="form-label">
                    Description <span className="text-red-500">*</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenDescriptionAssistant(!openDescriptionAssistant)
                    }
                    className="cursor-pointer shadow-even border border-violet-200 rounded-full"
                  >
                    <Image
                      src="/AI-assistant.svg"
                      alt="Aria AI"
                      width={28}
                      height={28}
                    />
                  </button>
                </div>
                <textarea
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter event description"
                  rows={3}
                  className="form-textarea"
                />
                <MiniAssistant
                  isOpen={openDescriptionAssistant}
                  fieldType="description"
                  suggestion={(value) => setDescription(value)}
                  placeholder="e.g. A description for a birthday party..."
                />
              </div>

              <div className="flex flex-col gap-4 border border-zinc-200 rounded-lg p-4">
                <div>
                  <p className="form-label mb-1">Spotify (Optional)</p>
                  <p className="text-xs text-zinc-400">
                    Add a collaborative playlist so attendees can listen and
                    contribute songs. Both fields are required.
                  </p>
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="spotifyUrl" className="form-label">
                    Playlist URL
                  </label>
                  <p className="text-xs text-zinc-400">
                    Copy the playlist URL from Spotify. A playlist widget will
                    be embedded on the event page.
                  </p>
                  <input
                    id="spotifyUrl"
                    value={spotifyUrl}
                    onChange={(e) => setSpotifyUrl(e.target.value)}
                    type="text"
                    placeholder="https://open.spotify.com/playlist/..."
                    className="form-input"
                  />
                </div>
                <div className="flex flex-col gap-2">
                  <label htmlFor="spotifyInviteUrl" className="form-label">
                    Collab Invite URL
                  </label>
                  <p className="text-xs text-zinc-400">
                    Get this link from Spotify by selecting Invite Collaborators
                    on your playlist. A QR code and link will appear so
                    attendees can join as collaborators and add songs.
                  </p>
                  <input
                    id="spotifyInviteUrl"
                    value={spotifyInviteUrl}
                    onChange={(e) => setSpotifyInviteUrl(e.target.value)}
                    type="text"
                    placeholder="https://open.spotify.com/invite/..."
                    className="form-input"
                  />
                </div>
              </div>

              {error && <p className="text-xs text-red-500">{error}</p>}
              <div className="flex justify-between md:justify-start gap-3 mt-2">
                <button
                  type="submit"
                  className="btn-primary flex items-center gap-2 self-start"
                >
                  <CalendarPlus size={16} />
                  Create Event
                </button>
                <button
                  type="button"
                  onClick={() => setOpenEventForm(false)}
                  className="btn-secondary flex items-center gap-2 self-start"
                >
                  <X size={16} />
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EventForm;
