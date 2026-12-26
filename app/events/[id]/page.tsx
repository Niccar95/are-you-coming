import Image from "next/image";
import Link from "next/link";
import {
  Users,
  FileText,
  CalendarDays,
  Music,
  UserPlus,
  MapPin,
  Clock,
  Package,
} from "lucide-react";
import AttendeeForm from "@/app/components/AttendeeForm";
import CountDown from "@/app/components/CountDown";
import ShareButton from "@/app/components/ShareButton";
import { getAttendeesByEventId } from "@/app/services/attendeeService";
import { getEventById } from "@/app/services/eventService";
import { auth } from "@/auth";
import EventActions from "@/app/components/EventActions";
import QRCode from "@/app/components/QRCode";
import { toPlainObject, toPlainObjects } from "@/app/utils/toPlainObject";
import ReminderActions from "@/app/components/ReminderActions";
import {
  formatDateForInput,
  formatDateForUI,
  formatTimeForUI,
} from "@/app/utils/dateTimeFormatters";
import { notFound } from "next/navigation";
import { getInventoryData } from "@/app/actions/inventoryActions";
import { Armchair, CupSoda, PartyPopper, Pizza } from "lucide-react";

const EventPage = async ({ params }: { params: Promise<{ id: string }> }) => {
  const { id } = await params;
  const eventId = Number(id);
  if (!Number.isInteger(eventId)) notFound();

  const event = await getEventById(eventId);
  if (!event) notFound();

  const [eventAttendees, session, { eventInventory, inventoryCatalogue }] =
    await Promise.all([
      getAttendeesByEventId(eventId),
      auth(),
      getInventoryData(eventId),
    ]);

  const categories = [
    ...new Set(
      inventoryCatalogue
        .filter((item) =>
          eventInventory.some((row) => row.inventoryItemId === item.id),
        )
        .map((item) => item.category),
    ),
  ];

  const CATEGORY_ICONS = {
    Food: Pizza,
    Drinks: CupSoda,
    Decorations: PartyPopper,
    Equipment: Armchair,
  };

  const isOwner =
    !!session?.user?.id && String(event.userId) === String(session.user.id);

  const allAttendees = toPlainObjects(eventAttendees);
  const eventData = toPlainObject(event);

  const playlistId = event.spotifyUrl?.split("/").at(-1)?.split("?")[0];
  const hasImage = !!event.imageUrl;

  const badgeClass = `inline-flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full ${
    hasImage
      ? "bg-white/20 backdrop-blur-sm text-white"
      : "bg-violet-100 text-violet-700"
  }`;

  return (
    <div
      className={`max-w-3xl mx-auto flex flex-col gap-8 ${!session ? "pt-14" : ""}`}
    >
      {!session && (
        <nav className="fixed top-0 left-0 right-0 h-14 bg-white border-b border-zinc-200 flex items-center px-6 z-50">
          <Link href="/">
            <Image
              src="/are-you-coming-logo-light-q.svg"
              alt="Are You Coming?"
              className="cursor-pointer"
              width={82}
              height={30}
            />
          </Link>
        </nav>
      )}
      <figure className="relative rounded-lg overflow-hidden">
        {isOwner && (
          <EventActions
            id={event.id}
            eventName={event.name}
            eventDate={formatDateForInput(event.eventDate, event.timeZone)}
            eventEndDate={formatDateForInput(
              event.eventEndDate,
              event.timeZone,
            )}
            description={event.description}
            imageUrl={event.imageUrl}
            spotifyUrl={event.spotifyUrl}
            spotifyInviteUrl={event.spotifyInviteUrl}
            eventLocation={event.eventLocation}
            eventTimeZone={event.timeZone}
            redirect="/dashboard"
          />
        )}
        {event.imageUrl ? (
          <>
            <Image
              src={event.imageUrl}
              alt={event.name}
              width={0}
              height={0}
              sizes="100vw"
              className="w-full h-72 object-cover"
            />
            <div className="absolute inset-0 bg-linear-to-t from-black/70 to-transparent pointer-events-none" />
          </>
        ) : (
          <div className="flex items-center justify-center bg-violet-50 w-full h-72">
            <CalendarDays size={80} className="text-violet-300" />
          </div>
        )}
        <figcaption className="absolute bottom-0 left-0 right-0 p-6">
          <h1
            className={`text-4xl font-bold truncate ${hasImage ? "text-white" : "text-zinc-800"}`}
          >
            {event.name}
          </h1>
          <div className="flex flex-wrap gap-2 mt-3">
            <time
              dateTime={event.eventDate.toISOString()}
              className={badgeClass}
            >
              <CalendarDays size={12} />
              {formatDateForUI(eventData.eventDate)}
            </time>

            <time className={badgeClass}>
              <Clock size={12} />
              {formatTimeForUI(eventData.eventDate, eventData.timeZone)} -{" "}
              {formatTimeForUI(eventData.eventEndDate, eventData.timeZone)} (
              {event.timeZone.replace(/_/g, " ")})
            </time>
            {event.eventLocation && (
              <div className={`${badgeClass} m-0 max-w-full`}>
                <MapPin size={12} className="shrink-0" />
                <p className="truncate">{event.eventLocation}</p>
              </div>
            )}
          </div>
        </figcaption>
      </figure>
      <article>
        <CountDown
          eventDate={event.eventDate}
          eventEndDate={event.eventEndDate}
        />
        {event.hostName && (
          <div className="flex items-center gap-3 mt-6">
            <div className="w-10 h-10 rounded-full bg-zinc-200 shrink-0" />
            <div>
              <p className="text-xs text-zinc-400">Hosted by</p>
              <p className="text-sm font-medium text-zinc-700 truncate">
                {event.hostName}
              </p>
            </div>
          </div>
        )}
        {event.description && (
          <div>
            <h2 className="mt-8 mb-4 text-subtitle flex items-center gap-2">
              <FileText size={18} /> Event description
            </h2>
            <p className="text-body leading-relaxed">{event.description}</p>
          </div>
        )}

        {categories.length > 0 && (
          <div>
            <h2 className="mt-8 mb-4 text-subtitle flex items-center gap-2">
              <Package size={18} /> Provided by the host
            </h2>
            <ul className="flex flex-wrap gap-2 list-none">
              {categories.map((category) => {
                const Icon = CATEGORY_ICONS[category];
                return (
                  <li key={category}>
                    <div className="bg-violet-100 text-violet-700 text-xs font-medium px-3 py-1 rounded-full inline-flex items-center gap-1 max-w-full">
                      <Icon size={12} className="shrink-0" />
                      <p className="truncate">{category}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-3 mt-6">
          <a
            href={event.getGoogleCalendarUrl()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center self-start btn-outline-violet gap-2"
          >
            <CalendarDays size={16} />
            Add to Google Calendar
          </a>

          <div className="flex items-center gap-3 w-full md:w-auto">
            <ShareButton />
            {isOwner && (
              <ReminderActions attendees={allAttendees} eventData={eventData} />
            )}
          </div>
        </div>

        <h2 className="mt-8 mb-4 text-subtitle flex items-center gap-2">
          <Users size={18} /> Attendees
        </h2>

        <div className="grid grid-cols-3 gap-3 lg:w-1/2">
          <section>
            <h3 className="mb-4 text-status flex items-center gap-2">
              Unsure
              <span className="bg-violet-100 text-violet-700 text-xs px-3 py-1 rounded-full font-medium">
                {
                  eventAttendees.filter(
                    (attendee) => attendee.responseStatus === "unsure",
                  ).length
                }
              </span>
            </h3>

            {eventAttendees.filter(
              (attendee) => attendee.responseStatus === "unsure",
            ).length > 0 ? (
              <ul className="flex flex-col gap-1 list-none h-15 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-300 scrollbar-track-transparent">
                {eventAttendees
                  .filter((attendee) => attendee.responseStatus === "unsure")
                  .map((attendee) => (
                    <li
                      className="max-w-full self-start bg-blue-100 rounded-full px-3 py-1"
                      key={attendee.id}
                    >
                      <p className="w-full truncate text-xs font-medium text-blue-700">
                        {attendee.name}
                      </p>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="text-subtle">No Attendees</p>
            )}
          </section>

          <section>
            <h3 className="mb-4 text-status flex items-center gap-2">
              Coming
              <span className="bg-violet-100 text-violet-700 text-xs px-3 py-1 rounded-full font-medium">
                {
                  eventAttendees.filter(
                    (attendee) => attendee.responseStatus === "coming",
                  ).length
                }
              </span>
            </h3>

            {eventAttendees.filter(
              (attendee) => attendee.responseStatus === "coming",
            ).length > 0 ? (
              <ul className="flex flex-col gap-1 list-none h-15 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-300 scrollbar-track-transparent">
                {eventAttendees
                  .filter((attendee) => attendee.responseStatus === "coming")
                  .map((attendee) => (
                    <li
                      className="max-w-full self-start bg-blue-100 rounded-full px-3 py-1"
                      key={attendee.id}
                    >
                      <p className="w-full truncate text-xs font-medium text-blue-700">
                        {attendee.name}
                      </p>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="text-subtle">No Attendees</p>
            )}
          </section>

          <section>
            <h3 className="mb-4 text-status flex items-center gap-2">
              Skipping
              <span className="bg-violet-100 text-violet-700 text-xs px-3 py-1 rounded-full font-medium">
                {
                  eventAttendees.filter(
                    (attendee) => attendee.responseStatus === "skipping",
                  ).length
                }
              </span>
            </h3>

            {eventAttendees.filter(
              (attendee) => attendee.responseStatus === "skipping",
            ).length > 0 ? (
              <ul className="flex flex-col gap-1 list-none h-15 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-300 scrollbar-track-transparent">
                {eventAttendees
                  .filter((attendee) => attendee.responseStatus === "skipping")
                  .map((attendee) => (
                    <li
                      className="max-w-full self-start bg-blue-100 rounded-full px-3 py-1"
                      key={attendee.id}
                    >
                      <p className="w-full truncate text-xs font-medium text-blue-700">
                        {attendee.name}
                      </p>
                    </li>
                  ))}
              </ul>
            ) : (
              <p className="text-subtle">No Attendees</p>
            )}
          </section>
        </div>
        {!session &&
          (event.isAFutureDate() ? (
            <AttendeeForm eventId={event.id} eventData={eventData} />
          ) : (
            <div className="card md:w-1/2 mt-8 flex flex-col items-center gap-3 text-center">
              <p className="text-body">
                You can no longer sign up to this event.
              </p>
            </div>
          ))}
        {playlistId && (
          <div>
            <h2 className="mt-8 mb-4 text-subtitle flex items-center gap-2">
              <Music size={18} /> Event Playlist
            </h2>
            <div className="flex flex-col md:flex-row gap-4 items-start w-full">
              <iframe
                style={{ borderRadius: "12px" }}
                src={`https://open.spotify.com/embed/playlist/${playlistId}?utm_source=generator`}
                width="100%"
                height="352"
                allowFullScreen
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                className="w-full md:w-1/2"
              />
              {event.spotifyInviteUrl && (
                <div className="card flex flex-col gap-4 items-center w-full md:w-1/2">
                  <p className="text-xs text-zinc-400">
                    Scan to join as collaborator
                  </p>
                  <QRCode spotifyInviteUrl={event.spotifyInviteUrl} />
                  <p className="text-xs text-zinc-400">
                    Or click to join as collaborator
                  </p>
                  <a
                    href={event.spotifyInviteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 btn-outline-violet"
                  >
                    <UserPlus size={16} />
                    Join as collaborator
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {event.eventLocation && (
          <div>
            <h2 className="mt-8 mb-4 text-subtitle flex items-center gap-2">
              <MapPin size={18} /> Event Location
            </h2>
            <iframe
              src={`https://maps.google.com/maps?q=${encodeURIComponent(event.eventLocation)}&output=embed`}
              className="w-full h-87.5 border border-zinc-200 rounded-lg"
              aria-hidden="true"
            />
          </div>
        )}
      </article>
    </div>
  );
};

export default EventPage;
