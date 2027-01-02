import { useState } from "react";
import { getErrorMessage } from "../../../api/errors";
import { formatShortDay, plural } from "../../../utils/format";
import { compareRooms, hotelColorClasses, roomTypeLabels } from "../../rooms/room.labels";
import type { Booking } from "../bookings.api";
import { useCancelReservation } from "../useBookingMutations";
import AddRoomForm from "./AddRoomForm";
import ConfirmPanel from "./ConfirmPanel";
import RoomEditForm from "./RoomEditForm";
import StayForm from "./StayForm";

// Die Zimmer der Buchung: je Zimmer Abreise und Personen, "Ändern" und "Stornieren" klappen direkt in
// der Zeile auf. Darunter "Zimmer hinzufügen" und "Zeitraum ändern" (gilt für alle Zimmer).
// Es ist immer nur eine Sache aufgeklappt – öffnet man eine andere, schließt sich die vorige.
type Open =
  | { kind: "edit"; id: string }
  | { kind: "cancel"; id: string }
  | { kind: "add" }
  | { kind: "stay" }
  | null;

interface Props {
  booking: Booking;
  onNotice: (message: string) => void;          // Meldung, Seite bleibt
  onBookingGone: (message: string) => void;     // letztes Zimmer storniert -> Buchung ist weg
}

export default function RoomList({ booking, onNotice, onBookingGone }: Props) {
  const [open, setOpen] = useState<Open>(null);
  const cancel = useCancelReservation(booking.id);
  const rooms = [...booking.reservations].sort((a, b) => compareRooms(a.room, b.room));
  const isLast = rooms.length === 1;
  const close = () => setOpen(null);
  const done = (message: string) => {
    setOpen(null);
    onNotice(message);
  };

  return (
    <section aria-label="Zimmer" className="rounded-card border border-border bg-surface">
      <h2 className="border-b border-border px-4 py-3 font-semibold">Zimmer</h2>
      <ul className="divide-y divide-border">
        {rooms.map((r) => {
          const name = `${r.room.hotel} ${r.room.roomNumber}`;
          const isOpen = open !== null && "id" in open && open.id === r.id;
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
                {!isOpen && (
                  <span className="ml-auto flex gap-4">
                    <button type="button" onClick={() => setOpen({ kind: "edit", id: r.id })} className="text-sm font-medium text-primary hover:underline" aria-label={`Zimmer ${name} ändern`}>
                      Ändern
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        cancel.reset(); // alte Fehlermeldung weg
                        setOpen({ kind: "cancel", id: r.id });
                      }}
                      className="text-sm font-medium text-danger hover:underline"
                      aria-label={`Zimmer ${name} stornieren`}
                    >
                      Stornieren
                    </button>
                  </span>
                )}
              </div>

              {open?.kind === "edit" && open.id === r.id && <RoomEditForm reservation={r} onDone={done} onCancel={close} />}

              {open?.kind === "cancel" && open.id === r.id && (
                <ConfirmPanel
                  label={`Stornieren von ${name} bestätigen`}
                  confirmText="Stornieren"
                  pending={cancel.isPending}
                  error={cancel.isError ? `Nicht storniert: ${getErrorMessage(cancel.error)}` : undefined}
                  onCancel={close}
                  onConfirm={() =>
                    cancel.mutate(
                      { reservationId: r.id, isLast },
                      {
                        onSuccess: () => {
                          if (isLast) onBookingGone(`Buchung von ${booking.booker.firstName} ${booking.booker.lastName} storniert.`);
                          else done(`Zimmer ${name} storniert.`);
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

      {/* Fuß: weitere Änderungen an der Buchung */}
      <div className="border-t border-border px-4 py-3">
        {open?.kind === "add" ? (
          <AddRoomForm booking={booking} onDone={done} onCancel={close} />
        ) : open?.kind === "stay" ? (
          <StayForm booking={booking} onDone={done} onCancel={close} />
        ) : (
          <div className="flex flex-wrap gap-4">
            <button type="button" onClick={() => setOpen({ kind: "add" })} className="text-sm font-semibold text-primary hover:underline">
              Zimmer hinzufügen
            </button>
            <button type="button" onClick={() => setOpen({ kind: "stay" })} className="text-sm font-semibold text-primary hover:underline">
              Zeitraum ändern
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
