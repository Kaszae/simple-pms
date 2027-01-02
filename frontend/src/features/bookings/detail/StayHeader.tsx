import Button from "../../../components/Button";
import { getErrorMessage } from "../../../api/errors";
import { daysBetween, todayInBerlin } from "../../../utils/dates";
import { formatStay, plural } from "../../../utils/format";
import type { Booking } from "../bookings.api";
import { useCheckIn } from "../useCheckIn";

// Kopf der Buchungsdetails: wer, wann, wie viel – und am Anreisetag der Check-in (die Hauptsache der Seite).
export default function StayHeader({ booking }: { booking: Booking }) {
  const checkIn = useCheckIn();
  const arrival = booking.arrivalDate ?? booking.reservations[0].arrivalDate;
  // Die Abreise kann pro Zimmer verschieden sein: im Kopf die späteste
  const departure = booking.reservations.reduce((latest, r) => (r.departureDate > latest ? r.departureDate : latest), arrival);
  const persons = booking.reservations.reduce((sum, r) => sum + r.guestCount, 0);
  const isArrivalDay = arrival === todayInBerlin();
  // Während des Speicherns schon den neuen Zustand zeigen
  const checkedIn = checkIn.isPending && checkIn.variables ? checkIn.variables.checkedIn : booking.checkedIn;

  return (
    <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
      <div>
        <h1 className="text-3xl font-semibold">
          {booking.booker.firstName} {booking.booker.lastName}
        </h1>
        <p className="mt-1 text-lg">
          {formatStay(arrival, departure)}, {plural(daysBetween(arrival, departure), "Nacht", "Nächte")}
        </p>
        <p className="text-muted">
          {plural(booking.reservations.length, "Zimmer", "Zimmer")}, {plural(persons, "Person", "Personen")}
        </p>
      </div>

      <div className="flex flex-col items-end gap-2">
        {checkedIn ? (
          <div className="flex items-center gap-3">
            <span className="rounded-control bg-success-soft px-3 py-1.5 text-sm font-semibold text-success">Eingecheckt</span>
            {/* Zurücknehmen nur am Anreisetag, wie das Einchecken selbst */}
            {isArrivalDay && (
              <button
                type="button"
                onClick={() => checkIn.mutate({ id: booking.id, checkedIn: false })}
                disabled={checkIn.isPending}
                className="text-sm text-muted hover:text-foreground hover:underline disabled:cursor-wait"
              >
                Zurücknehmen
              </button>
            )}
          </div>
        ) : (
          isArrivalDay && (
            <Button onClick={() => checkIn.mutate({ id: booking.id, checkedIn: true })} disabled={checkIn.isPending} className="px-6 py-3 text-base">
              Einchecken
            </Button>
          )
        )}
        {checkIn.isError && (
          <p role="alert" className="text-sm text-danger">
            Nicht gespeichert: {getErrorMessage(checkIn.error)}
          </p>
        )}
      </div>
    </div>
  );
}
