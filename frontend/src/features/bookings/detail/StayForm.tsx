import { useState } from "react";
import Input from "../../../components/Input";
import { getErrorMessage } from "../../../api/errors";
import { addDays } from "../../../utils/dates";
import { formatShortDay } from "../../../utils/format";
import { compareRooms } from "../../rooms/room.labels";
import { useAvailableRooms } from "../../rooms/useAvailableRooms";
import type { Booking, StayChanges } from "../bookings.api";
import { useChangeStay } from "../useBookingMutations";
import FormPanel from "./FormPanel";

// Zeitraum der ganzen Buchung ändern. Anreise und Abreise gelten für alle Zimmer (alle reisen am selben
// Tag an und ab). Beides steht in einem Formular, damit man einen Aufenthalt in einem Schritt verschieben kann.
//
// Vorab-Prüfung: Sind die Zimmer der Buchung im neuen Zeitraum noch frei? Dafür sucht das Formular freie
// Zimmer und lässt die Buchung selbst außen vor (excludeBooking) – sonst wären ihre Zimmer immer "belegt".
interface Props {
  booking: Booking;
  onDone: (message: string) => void;
  onCancel: () => void;
}

export default function StayForm({ booking, onDone, onCancel }: Props) {
  const currentArrival = booking.arrivalDate ?? booking.reservations[0].arrivalDate;
  const currentDeparture = booking.departureDate ?? booking.reservations[0].departureDate;
  const [arrival, setArrival] = useState(currentArrival);
  const [departure, setDeparture] = useState(currentDeparture);
  const [formError, setFormError] = useState<string | null>(null);
  const change = useChangeStay(booking.id);

  const datesValid = arrival !== "" && departure > arrival;
  const available = useAvailableRooms(datesValid ? { from: arrival, to: departure, excludeBooking: booking.id } : null);

  // Welche Zimmer der Buchung fehlen unter den freien? Die sind im neuen Zeitraum belegt.
  // Nur eine fertige Antwort für genau diese Daten zählt – nicht die vorige, die TanStack Query
  // während des Ladens noch liefert (isPlaceholderData).
  const free = available.isPlaceholderData ? undefined : available.data;
  const taken = free
    ? booking.reservations
        .map((r) => r.room)
        .filter((room) => !free.some((f) => f.id === room.id))
        .sort(compareRooms)
        .map((room) => `${room.hotel} ${room.roomNumber}`)
    : [];
  const takenProblem =
    taken.length > 0
      ? `${taken.join(", ")} ${taken.length === 1 ? "ist" : "sind"} im neuen Zeitraum schon belegt. Bitte einen anderen Zeitraum wählen.`
      : null;

  function submit() {
    setFormError(null);
    if (!arrival || !departure) return setFormError("Bitte Anreise und Abreise wählen.");
    if (!(departure > arrival)) return setFormError("Die Abreise muss nach der Anreise liegen.");
    if (takenProblem) return; // steht schon da

    // Nur schicken, was sich geändert hat
    const stay: StayChanges = {};
    if (arrival !== currentArrival) stay.arrivalDate = arrival;
    if (departure !== currentDeparture) stay.departureDate = departure;
    if (Object.keys(stay).length === 0) return onCancel();

    change.mutate(stay, {
      onSuccess: () => onDone(`Zeitraum auf ${formatShortDay(arrival)} bis ${formatShortDay(departure)} geändert.`),
    });
  }

  return (
    <FormPanel
      label="Zeitraum ändern"
      submitText="Speichern"
      pending={change.isPending}
      error={takenProblem ?? formError ?? (change.isError ? `Nicht geändert: ${getErrorMessage(change.error)}` : null)}
      onSubmit={submit}
      onCancel={onCancel}
    >
      <p className="w-full text-sm text-muted">Gilt für alle Zimmer der Buchung.</p>
      <Input label="Anreise" type="date" value={arrival} onChange={(e) => setArrival(e.target.value)} className="w-40" />
      <Input
        label="Abreise"
        type="date"
        value={departure}
        min={arrival ? addDays(arrival, 1) : undefined}
        onChange={(e) => setDeparture(e.target.value)}
        className="w-40"
      />
    </FormPanel>
  );
}
