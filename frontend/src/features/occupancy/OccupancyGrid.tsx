import { Fragment, useMemo, useState, type UIEvent } from "react";
import { Link } from "react-router";
import type { Reservation } from "../reservations/reservations.api";
import { compareRooms, hotelColorClasses } from "../rooms/room.labels";
import { daysBetween, isWeekend } from "../../utils/dates";
import { formatDayMonth, formatShortDay, plural } from "../../utils/format";
import type { HotelGroup } from "./groupRooms";

// Das Belegungsraster: Zeilen = Zimmer (nach Hotel und Zimmertyp gruppiert), Spalten = Tage.
// Eine Belegung ist ein Balken von der Mitte des Anreisetags bis zur Mitte des Abreisetags ("halbe Tage"):
// So sieht man Wechseltage, an denen ein Gast geht und der nächste kommt.

export const LABEL_WIDTH = 96; // Breite der Zimmerspalte links (bleibt beim Scrollen stehen)
const HEADER_HEIGHT = 64;
const HOTEL_ROW = 40;
const TYPE_ROW = 30;
const ROOM_ROW = 40;
const BAR_HEIGHT = 26;
const GAP = 2; // Abstand zwischen zwei Balken am Wechseltag

const WEEKDAYS = ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"];

interface Props {
  groups: HotelGroup[];
  reservations: Reservation[];
  days: string[];
  today: string;
  dayWidth: number;
  scrollRef: React.RefObject<HTMLDivElement | null>;
  onScroll: (event: UIEvent<HTMLDivElement>) => void;
  dimmed: boolean; // neue Daten werden gerade geladen
}

interface Hover {
  reservation: Reservation;
  x: number;
  y: number;
}

export default function OccupancyGrid({ groups, reservations, days, today, dayWidth, scrollRef, onScroll, dimmed }: Props) {
  const [hover, setHover] = useState<Hover | null>(null);
  const from = days[0];
  const totalWidth = LABEL_WIDTH + days.length * dayWidth;
  const roomCount = groups.reduce((sum, g) => sum + g.roomCount, 0);

  // Belegungen pro Zimmer und pro Buchung (für das gemeinsame Hervorheben und den Tooltip)
  const byRoom = useMemo(() => {
    const map = new Map<string, Reservation[]>();
    for (const r of reservations) map.set(r.roomId, [...(map.get(r.roomId) ?? []), r]);
    return map;
  }, [reservations]);
  const byBooking = useMemo(() => {
    const map = new Map<string, Reservation[]>();
    for (const r of reservations) map.set(r.bookingId, [...(map.get(r.bookingId) ?? []), r]);
    return map;
  }, [reservations]);

  // Belegte Zimmer pro Tag (Nacht von diesem Tag auf den nächsten)
  const occupied = useMemo(
    () => days.map((day) => reservations.filter((r) => r.arrivalDate <= day && day < r.departureDate).length),
    [days, reservations],
  );

  function showTooltip(reservation: Reservation, element: HTMLElement) {
    const rect = element.getBoundingClientRect();
    setHover({ reservation, x: Math.min(rect.left, window.innerWidth - 300), y: rect.bottom + 6 });
  }

  function bar(r: Reservation) {
    const start = daysBetween(from, r.arrivalDate);
    const end = daysBetween(from, r.departureDate);
    const left = Math.max(LABEL_WIDTH + (start + 0.5) * dayWidth + GAP, LABEL_WIDTH);
    const right = Math.min(LABEL_WIDTH + (end + 0.5) * dayWidth - GAP, totalWidth);
    if (right <= left) return null;
    const highlighted = hover?.reservation.bookingId === r.bookingId;
    const name = r.booking.booker.lastName;
    const nights = daysBetween(r.arrivalDate, r.departureDate);
    return (
      <Link
        key={r.id}
        to={`/bookings/${r.bookingId}`}
        aria-label={`${r.booking.booker.lastName}, ${r.booking.booker.firstName}: ${r.room.hotel} ${r.room.roomNumber}, ${formatDayMonth(r.arrivalDate)} bis ${formatDayMonth(r.departureDate)}, ${plural(nights, "Nacht", "Nächte")}`}
        className={`absolute flex items-center overflow-hidden rounded-[4px] px-2 text-xs font-semibold text-booked-foreground transition-colors ${
          highlighted ? "bg-primary-active ring-2 ring-focus ring-offset-1 ring-offset-surface" : "bg-booked hover:bg-primary-hover"
        }`}
        style={{ left, width: right - left, top: (ROOM_ROW - BAR_HEIGHT) / 2, height: BAR_HEIGHT }}
        onMouseEnter={(e) => showTooltip(r, e.currentTarget)}
        onMouseLeave={() => setHover(null)}
        onFocus={(e) => showTooltip(r, e.currentTarget)}
        onBlur={() => setHover(null)}
      >
        {right - left >= 36 && <span className="truncate">{name}</span>}
      </Link>
    );
  }

  const gridLines = `repeating-linear-gradient(to right, transparent 0 ${dayWidth - 1}px, var(--color-border) ${dayWidth - 1}px ${dayWidth}px)`;

  return (
    <>
      <div
        ref={scrollRef}
        onScroll={(e) => {
          setHover(null);
          onScroll(e);
        }}
        tabIndex={0}
        role="region"
        aria-label="Belegung, seitlich scrollbar"
        className={`max-h-[calc(100vh-13rem)] overflow-auto rounded-card border border-border bg-surface transition-opacity ${dimmed ? "opacity-70" : ""}`}
      >
        {/* Erst messen (Breite des Scrollbereichs), dann zeichnen. Der Scrollbereich selbst ist immer da. */}
        {dayWidth === 0 ? (
          <div className="h-96" />
        ) : (
        <div className="relative" style={{ width: totalWidth }}>
          {/* Kopfzeile mit den Tagen: bleibt beim Scrollen nach unten stehen */}
          <div className="sticky top-0 z-20 flex border-b border-border bg-surface" style={{ height: HEADER_HEIGHT }}>
            <div className="sticky left-0 z-30 flex items-end border-r border-border bg-surface px-3 pb-2 text-sm font-medium text-muted" style={{ width: LABEL_WIDTH }}>
              Zimmer
            </div>
            {days.map((day, i) => {
              const isToday = day === today;
              const weekday = WEEKDAYS[new Date(`${day}T00:00:00Z`).getUTCDay()];
              return (
                <div
                  key={day}
                  title={formatShortDay(day)}
                  className={`flex shrink-0 flex-col items-center justify-center border-r border-border text-center leading-tight ${isToday ? "bg-today" : isWeekend(day) ? "bg-weekend" : ""}`}
                  style={{ width: dayWidth }}
                >
                  <span className={`text-xs ${isToday ? "font-semibold text-foreground" : "text-muted"}`}>{isToday ? "Heute" : weekday}</span>
                  <span className={`text-sm tabular-nums ${isToday ? "font-bold" : "font-medium"}`}>{formatDayMonth(day)}</span>
                  <span className="text-xs tabular-nums text-muted" title="belegte Zimmer">
                    {occupied[i]}/{roomCount}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Körper */}
          <div className="relative">
            {/* Hintergrund: heute und Wochenenden, darüber feine Linien zwischen den Tagen */}
            {days.map((day, i) =>
              day === today || isWeekend(day) ? (
                <div
                  key={day}
                  className={`absolute inset-y-0 ${day === today ? "bg-today" : "bg-weekend"}`}
                  style={{ left: LABEL_WIDTH + i * dayWidth, width: dayWidth }}
                  aria-hidden="true"
                />
              ) : null,
            )}
            <div className="pointer-events-none absolute inset-y-0" style={{ left: LABEL_WIDTH, width: days.length * dayWidth, backgroundImage: gridLines }} aria-hidden="true" />

            {groups.map((group) => (
              <Fragment key={group.hotel}>
                {/* Hotel */}
                <div className="relative flex items-center border-b border-border bg-surface-muted" style={{ height: HOTEL_ROW }}>
                  <div className="sticky left-0 flex items-center gap-2 px-3">
                    <span className={`size-2.5 rounded-full ${hotelColorClasses[group.hotel]}`} aria-hidden="true" />
                    <span className="font-semibold">{group.hotel}</span>
                    <span className="text-sm text-muted">{plural(group.roomCount, "Zimmer", "Zimmer")}</span>
                  </div>
                </div>

                {group.types.map((type) => (
                  <Fragment key={type.roomType}>
                    {/* Zimmertyp */}
                    <div className="relative flex items-end border-b border-border bg-surface" style={{ height: TYPE_ROW }}>
                      <div className="sticky left-0 px-3 pb-1 font-semibold text-sm text-muted">
                        {type.label} ({type.rooms.length})
                      </div>
                    </div>

                    {/* Zimmer */}
                    {type.rooms.map((room) => (
                      <div key={room.id} className="relative border-b border-border" style={{ height: ROOM_ROW }}>
                        <div
                          className="sticky left-0 z-10 flex h-full items-center border-r border-border bg-surface px-3 font-medium tabular-nums"
                          style={{ width: LABEL_WIDTH }}
                        >
                          {room.roomNumber}
                        </div>
                        {(byRoom.get(room.id) ?? []).map(bar)}
                      </div>
                    ))}
                  </Fragment>
                ))}
              </Fragment>
            ))}
          </div>
        </div>
        )}
      </div>

      {/* Tooltip: Bucher, Zeitraum, alle Zimmer der Buchung, Personen, Bemerkungen */}
      {hover && <BookingTooltip hover={hover} rooms={byBooking.get(hover.reservation.bookingId) ?? [hover.reservation]} />}
    </>
  );
}

function BookingTooltip({ hover, rooms }: { hover: Hover; rooms: Reservation[] }) {
  const r = hover.reservation;
  const nights = daysBetween(r.arrivalDate, r.departureDate);
  const roomNames = [...rooms]
    .sort((a, b) => compareRooms(a.room, b.room))
    .map((x) => `${x.room.hotel} ${x.room.roomNumber}`)
    .join(", ");
  return (
    <div
      role="tooltip"
      className="pointer-events-none fixed z-50 w-72 rounded-control border border-border bg-surface px-3 py-2 text-sm shadow-card"
      style={{ left: hover.x, top: hover.y }}
    >
      <p className="font-semibold">
        {r.booking.booker.firstName} {r.booking.booker.lastName}
      </p>
      <p className="text-muted">
        {formatDayMonth(r.arrivalDate)} bis {formatDayMonth(r.departureDate)}, {plural(nights, "Nacht", "Nächte")}
      </p>
      <p className="mt-1">
        Zimmer: {roomNames}
      </p>
      <p>{plural(r.guestCount, "Person", "Personen")} in {r.room.hotel} {r.room.roomNumber}</p>
      {r.booking.checkedIn && <p className="text-success">Eingecheckt</p>}
      {r.booking.notes && <p className="mt-1 text-muted">{r.booking.notes}</p>}
    </div>
  );
}
