import { useId, useState } from "react";
import Button from "../../../components/Button";
import { getErrorMessage } from "../../../api/errors";
import type { Booking } from "../bookings.api";
import { useUpdateNotes } from "../useBookingMutations";

// Bemerkungen der Buchung, direkt hier bearbeitbar. "Abbrechen" oder Escape schließt ohne zu speichern.
export default function NotesCard({ booking }: { booking: Booking }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");
  const update = useUpdateNotes(booking.id);
  const textareaId = useId();

  function open() {
    update.reset();
    setDraft(booking.notes ?? "");
    setEditing(true);
  }

  function save() {
    update.mutate(draft.trim() || null, { onSuccess: () => setEditing(false) });
  }

  return (
    <section aria-label="Bemerkungen" className="rounded-card border border-border bg-surface p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium text-muted">
          {editing ? <label htmlFor={textareaId}>Bemerkungen</label> : "Bemerkungen"}
        </h2>
        {!editing && (
          <button type="button" onClick={open} className="text-sm font-medium text-primary hover:underline">
            Bearbeiten
          </button>
        )}
      </div>

      {editing ? (
        <>
          <textarea
            id={textareaId}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
            rows={4}
            autoFocus
            className="mt-2 w-full rounded-control border border-border bg-surface px-3 py-2 text-sm"
          />
          {update.isError && (
            <p role="alert" className="mt-1 text-sm text-danger">
              Nicht gespeichert: {getErrorMessage(update.error)}
            </p>
          )}
          <div className="mt-2 flex gap-2">
            <Button onClick={save} disabled={update.isPending}>
              {update.isPending ? "Speichert …" : "Speichern"}
            </Button>
            <Button variant="secondary" onClick={() => setEditing(false)} disabled={update.isPending}>
              Abbrechen
            </Button>
          </div>
        </>
      ) : booking.notes ? (
        <p className="mt-1 whitespace-pre-line">{booking.notes}</p>
      ) : (
        <p className="mt-1 text-muted">Keine Bemerkungen</p>
      )}
    </section>
  );
}
