import { useId, useState } from "react";
import Input from "../../../components/Input";
import { getErrorMessage } from "../../../api/errors";
import { addDays } from "../../../utils/dates";
import { formatShortDay, plural } from "../../../utils/format";
import { compareRooms } from "../../rooms/room.labels";
import RoomSelect from "../../rooms/RoomSelect";
import type { Room } from "../../rooms/rooms.api";
import { useAvailableRooms } from "../../rooms/useAvailableRooms";
import type { Booking, BookingReservation, StayChanges } from "../bookings.api";
import { useChangeStay } from "../useBookingMutations";
import FormPanel from "./FormPanel";

// Zeitraum der ganzen Buchung ändern. Anreise und Abreise gelten für alle Zimmer (alle reisen am selben
// Tag an und ab). Beides steht in einem Formular, damit man einen Aufenthalt in einem Schritt verschieben kann.
//
// Ablauf: erst den neuen Zeitraum wählen. Sind Zimmer der Buchung dann belegt, erscheint für jedes eine
// Auswahl mit Ersatzzimmern. Speichern schickt Zeitraum und Zimmertausch zusammen (eine Transaktion).
//
// Welche Zimmer sind belegt? Das Formular sucht freie Zimmer und lässt die Buchung selbst außen vor
// (excludeBooking) – sonst wären ihre Zimmer immer "belegt". Was dann fehlt, ist im neuen Zeitraum belegt.
interface Props {
  booking: Booking;
  onDone: (message: string) => void;
  onCancel: () => void;
}

const roomName = (room: { hotel: string; roomNumber: string }) => `${room.hotel} ${room.roomNumber}`;
const joinNames = (reservations: BookingReservation[]) => reservations.map((r) => roomName(r.room)).join(", ");

// Ersatz für ein belegtes Zimmer: Auswahl (options) und gültige Wahl (roomId, "" = noch keins)
interface Replacement {
  reservation: BookingReservation;
  options: Room[];
  roomId: string;
}

// Für jedes belegte Zimmer die Ersatzzimmer bestimmen. Angeboten werden freie Zimmer, in die seine Personen
// passen – ohne die Zimmer der Buchung selbst und ohne die, die schon für ein anderes belegtes Zimmer gewählt
// sind. So wird kein Zimmer doppelt vergeben.
function pickReplacements(taken: BookingReservation[], free: Room[], booking: Booking, chosen: Record<string, string>): Replacement[] {
  const ownRoomIds = new Set(booking.reservations.map((r) => r.roomId));
  const fitting = (r: BookingReservation) => free.filter((room) => !ownRoomIds.has(room.id) && room.maxOccupancy >= r.guestCount);

  // 1. Gültige Wahl je Zimmer. Nicht mehr gültig (z. B. nach einer Datumsänderung nicht mehr frei) = keine Wahl.
  //    Haben zwei dasselbe gewählt (kann nach Datumsänderungen passieren), behält es das erste.
  const used = new Set<string>();
  const picked = new Map<string, string>();
  for (const r of taken) {
    const roomId = chosen[r.id];
    if (roomId && !used.has(roomId) && fitting(r).some((room) => room.id === roomId)) {
      picked.set(r.id, roomId);
      used.add(roomId);
    }
  }

  // 2. Auswahl je Zimmer: passende freie Zimmer ohne die, die ein anderes belegtes Zimmer schon bekommt
  return taken.map((r) => {
    const roomId = picked.get(r.id) ?? "";
    const options = fitting(r).filter((room) => room.id === roomId || !used.has(room.id));
    return { reservation: r, options, roomId };
  });
}

export default function StayForm({ booking, onDone, onCancel }: Props) {
  const currentArrival = booking.arrivalDate ?? booking.reservations[0].arrivalDate;
  const currentDeparture = booking.departureDate ?? booking.reservations[0].departureDate;
  const [arrival, setArrival] = useState(currentArrival);
  const [departure, setDeparture] = useState(currentDeparture);
  const [chosen, setChosen] = useState<Record<string, string>>({}); // Ersatzzimmer je Reservierung: id -> roomId
  const [formError, setFormError] = useState<string | null>(null);
  const change = useChangeStay(booking.id);
  const idPrefix = useId();

  const datesValid = arrival !== "" && departure > arrival;
  const available = useAvailableRooms(datesValid ? { from: arrival, to: departure, excludeBooking: booking.id } : null);

  // Nur eine fertige Antwort für genau diese Daten zählt – nicht die vorige, die TanStack Query
  // während des Ladens noch liefert (isPlaceholderData).
  const free = available.isPlaceholderData ? undefined : available.data;
  const taken = free
    ? booking.reservations.filter((r) => !free.some((room) => room.id === r.roomId)).sort((a, b) => compareRooms(a.room, b.room))
    : [];
  const replacements = pickReplacements(taken, free ?? [], booking, chosen);

  // Nach einer neuen Eingabe gelten alte Meldungen nicht mehr
  function edited() {
    setFormError(null);
    change.reset();
  }

  function submit() {
    setFormError(null);
    if (!arrival || !departure) return setFormError("Bitte Anreise und Abreise wählen.");
    if (!(departure > arrival)) return setFormError("Die Abreise muss nach der Anreise liegen.");
    const missing = replacements.filter((x) => x.roomId === "").map((x) => x.reservation);
    if (missing.length > 0) return setFormError(`Bitte für ${joinNames(missing)} ein Ersatzzimmer wählen.`);

    // Nur schicken, was sich geändert hat
    const stay: StayChanges = {};
    if (arrival !== currentArrival) stay.arrivalDate = arrival;
    if (departure !== currentDeparture) stay.departureDate = departure;
    if (replacements.length > 0) {
      stay.roomChanges = replacements.map((x) => ({ reservationId: x.reservation.id, roomId: x.roomId }));
    }
    if (Object.keys(stay).length === 0) return onCancel();

    // Meldung danach, z. B. "Zeitraum auf So., 3.1. bis Mi., 6.1. geändert, jetzt HPJ 6 statt HPJ 4."
    const swaps = replacements.map((x) => {
      const room = x.options.find((o) => o.id === x.roomId);
      return `${room ? roomName(room) : "ein anderes Zimmer"} statt ${roomName(x.reservation.room)}`;
    });
    const swapText = swaps.length > 0 ? `, jetzt ${swaps.join(", ")}` : "";
    change.mutate(stay, {
      onSuccess: () => onDone(`Zeitraum auf ${formatShortDay(arrival)} bis ${formatShortDay(departure)} geändert${swapText}.`),
    });
  }

  return (
    <FormPanel
      label="Zeitraum ändern"
      submitText="Speichern"
      pending={change.isPending}
      error={formError ?? (change.isError ? `Nicht geändert: ${getErrorMessage(change.error)}` : null)}
      onSubmit={submit}
      onCancel={onCancel}
    >
      <p className="w-full text-sm text-muted">Gilt für alle Zimmer der Buchung.</p>
      <Input
        label="Anreise"
        type="date"
        value={arrival}
        onChange={(e) => {
          edited();
          setArrival(e.target.value);
        }}
        className="w-40"
      />
      <Input
        label="Abreise"
        type="date"
        value={departure}
        min={arrival ? addDays(arrival, 1) : undefined}
        onChange={(e) => {
          edited();
          setDeparture(e.target.value);
        }}
        className="w-40"
      />

      {/* Belegte Zimmer: je eins eine Auswahl für das Ersatzzimmer */}
      {replacements.length > 0 && (
        <div className="flex w-full flex-col gap-3">
          <p className="text-sm font-medium">
            {joinNames(taken)} {taken.length === 1 ? "ist" : "sind"} im neuen Zeitraum schon belegt. Bitte{" "}
            {taken.length === 1 ? "ein Ersatzzimmer" : "Ersatzzimmer"} wählen.
          </p>
          {replacements.map((x) => (
            <div key={x.reservation.id} className="flex max-w-md flex-col gap-1">
              <label htmlFor={`${idPrefix}-${x.reservation.id}`} className="text-sm font-medium">
                Statt {roomName(x.reservation.room)} ({plural(x.reservation.guestCount, "Person", "Personen")})
              </label>
              <RoomSelect
                id={`${idPrefix}-${x.reservation.id}`}
                value={x.roomId}
                onChange={(roomId) => {
                  edited();
                  setChosen((c) => ({ ...c, [x.reservation.id]: roomId }));
                }}
                available={x.options}
                loading={available.isFetching}
              />
            </div>
          ))}
        </div>
      )}
    </FormPanel>
  );
}
