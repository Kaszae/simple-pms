import { useState } from "react";
import { getErrorMessage } from "../../../api/errors";
import { formatShortDay, plural } from "../../../utils/format";
import { compareRooms, hotelColorClasses, roomTypeLabels } from "../../rooms/room.labels";
import type { Booking } from "../bookings.api";
import { useCancelReservation } from "../useBookingMutations";
import ConfirmPanel from "./ConfirmPanel";

// Die Zimmer der Buchung, je Zimmer mit Abreise und Personen. Stornieren mit Bestätigung in der Zeile.
interface Props {
  booking: Booking;
  onRoomCancelled: (message: string) => void;   // Meldung, Seite bleibt
  onBookingGone: (message: string) => void;     // letztes Zimmer storniert -> Buchung ist weg
}

export default function RoomList({ booking, onRoomCancelled, onBookingGone }: Props) {
  const [confirmId, setConfirmId] = useState<string | null>(null); // Zimmer, dessen Bestätigung offen ist
  const cancel = useCancelReservation(booking.id);
  const rooms = [...booking.reservations].sort((a, b) => compareRooms(a.room, b.room));
  const isLast = rooms.length === 1;

  function openConfirm(id: string) {
    cancel.reset(); // alte Fehlermeldung weg
    setConfirmId(id);
  }

  return (
    <section aria-label="Zimmer" className="rounded-card border border-border bg-surface">
      <h2 className="border-b border-border px-4 py-3 font-semibold">Zimmer</h2>
      <ul className="divide-y divide-border">
        {rooms.map((r) => {
          const name = `${r.room.hotel} ${r.room.roomNumber}`;
          return (
            <li key={r.id} className="px-4 py-3">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                <span className="inline-flex w-28 items-center gap-2 font-semibold">
                  <span className={`size-2.5 rounded-full ${hotelColorClasses[r.room.hotel]}`} aria-hidden="true" />
                  {name}
                </span>
                <span className="w-36 text-muted">{roomTypeLabels[r.room.roomType]}</span>
                <span>bis {formatShortDay(r.departureDate)}</span>
                <span>{plural(r.guestCount, "Person", "Personen")}</span>
                {confirmId !== r.id && (
                  <button
                    type="button"
                    onClick={() => openConfirm(r.id)}
                    className="ml-auto text-sm font-medium text-danger hover:underline"
                    aria-label={`Zimmer ${name} stornieren`}
                  >
                    Stornieren
                  </button>
                )}
              </div>

              {confirmId === r.id && (
                <ConfirmPanel
                  label={`Stornieren von ${name} bestätigen`}
                  confirmText="Stornieren"
                  pending={cancel.isPending}
                  error={cancel.isError ? `Nicht storniert: ${getErrorMessage(cancel.error)}` : undefined}
                  onCancel={() => setConfirmId(null)}
                  onConfirm={() =>
                    cancel.mutate(
                      { reservationId: r.id, isLast },
                      {
                        onSuccess: () => {
                          setConfirmId(null);
                          if (isLast) onBookingGone(`Buchung von ${booking.booker.firstName} ${booking.booker.lastName} storniert.`);
                          else onRoomCancelled(`Zimmer ${name} storniert.`);
                        },
                      },
                    )
                  }
                >
                  <p>
                    Zimmer <strong>{name}</strong> wirklich stornieren?
                  </p>
                  {isLast && <p className="mt-1">Es ist das letzte Zimmer: Damit wird die ganze Buchung storniert.</p>}
                </ConfirmPanel>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
