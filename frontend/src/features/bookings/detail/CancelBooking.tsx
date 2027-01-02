import { useState } from "react";
import Button from "../../../components/Button";
import { getErrorMessage } from "../../../api/errors";
import { plural } from "../../../utils/format";
import type { Booking } from "../bookings.api";
import { useCancelBooking } from "../useBookingMutations";
import ConfirmPanel from "./ConfirmPanel";

// Ganze Buchung stornieren: einziger roter Button der Seite, ganz unten, mit Bestätigung.
export default function CancelBooking({ booking, onGone }: { booking: Booking; onGone: (message: string) => void }) {
  const [confirming, setConfirming] = useState(false);
  const cancel = useCancelBooking(booking.id);
  const name = `${booking.booker.firstName} ${booking.booker.lastName}`;

  return (
    <div className="mt-8 border-t border-border pt-6">
      {confirming ? (
        <div className="max-w-xl">
          <ConfirmPanel
            label="Stornieren der Buchung bestätigen"
            confirmText="Buchung stornieren"
            pending={cancel.isPending}
            error={cancel.isError ? `Nicht storniert: ${getErrorMessage(cancel.error)}` : undefined}
            onCancel={() => setConfirming(false)}
            onConfirm={() => cancel.mutate(undefined, { onSuccess: () => onGone(`Buchung von ${name} storniert.`) })}
          >
            <p>
              Buchung von <strong>{name}</strong> mit {plural(booking.reservations.length, "Zimmer", "Zimmern")} wirklich stornieren?
            </p>
            <p className="mt-1">Das lässt sich nicht rückgängig machen.</p>
          </ConfirmPanel>
        </div>
      ) : (
        <Button
          variant="danger"
          onClick={() => {
            cancel.reset();
            setConfirming(true);
          }}
        >
          Buchung stornieren
        </Button>
      )}
    </div>
  );
}
