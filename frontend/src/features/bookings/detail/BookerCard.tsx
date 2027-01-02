import { useId, useState } from "react";
import Button from "../../../components/Button";
import { getErrorMessage } from "../../../api/errors";
import type { Guest } from "../../guests/guests.api";
import { MIN_SEARCH_LENGTH, useGuestSearch } from "../../guests/useGuestSearch";
import type { Booking } from "../bookings.api";
import { useChangeBooker } from "../useBookingMutations";

// Der Bucher mit Kontaktdaten (Telefon und E-Mail direkt anklickbar).
// "Ändern": einen anderen Gast suchen (Vor- oder Nachname, ab 2 Buchstaben), anklicken, speichern.
// "Abbrechen" oder Escape schließt ohne zu speichern.
interface Props {
  booking: Booking;
  onNotice: (message: string) => void;
}

export default function BookerCard({ booking, onNotice }: Props) {
  const booker = booking.booker;
  const [editing, setEditing] = useState(false);
  const [text, setText] = useState("");
  const [chosen, setChosen] = useState<Guest | null>(null);
  const inputId = useId();
  const search = useGuestSearch(text);
  const change = useChangeBooker(booking.id);

  const searching = text.trim().length >= MIN_SEARCH_LENGTH;
  // Der bisherige Bucher gehört nicht in die Trefferliste
  const results = searching ? (search.data ?? []).filter((guest) => guest.id !== booker.id) : [];
  // "Nichts gefunden" erst, wenn die Antwort zu genau diesem Text da ist
  const nothingFound = searching && search.isSuccess && !search.isPlaceholderData && !search.isFetching && results.length === 0;

  function open() {
    change.reset();
    setText("");
    setChosen(null);
    setEditing(true);
  }

  function save() {
    if (!chosen) return;
    change.mutate(chosen.id, {
      onSuccess: () => {
        setEditing(false);
        onNotice(`Bucher auf ${chosen.firstName} ${chosen.lastName} geändert.`);
      },
    });
  }

  return (
    <section aria-label="Bucher" className="rounded-card border border-border bg-surface p-4">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="text-sm font-medium text-muted">Bucher</h2>
        {!editing && (
          <button type="button" onClick={open} className="text-sm font-medium text-primary hover:underline" aria-label="Bucher ändern">
            Ändern
          </button>
        )}
      </div>
      <p className="mt-1 font-semibold">
        {booker.firstName} {booker.lastName}
      </p>
      {booker.phone && (
        <a href={`tel:${booker.phone}`} className="mt-1 block text-sm text-primary hover:underline">
          {booker.phone}
        </a>
      )}
      {booker.email && (
        <a href={`mailto:${booker.email}`} className="block break-all text-sm text-primary hover:underline">
          {booker.email}
        </a>
      )}

      {editing && (
        <div className="mt-3 border-t border-border pt-3">
          <label htmlFor={inputId} className="text-sm font-medium">
            Neuer Bucher
          </label>
          <input
            id={inputId}
            type="search"
            value={text}
            onChange={(e) => {
              setText(e.target.value);
              setChosen(null); // neue Suche: bisherige Wahl gilt nicht mehr
            }}
            onKeyDown={(e) => e.key === "Escape" && setEditing(false)}
            placeholder="Vor- oder Nachname"
            autoComplete="off"
            autoFocus
            className="mt-1 w-full rounded-control border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted"
          />
          {!searching && <p className="mt-1 text-sm text-muted">Ab {MIN_SEARCH_LENGTH} Buchstaben wird gesucht.</p>}
          {searching && search.isError && (
            <p role="alert" className="mt-2 text-sm text-danger">
              Suche fehlgeschlagen: {getErrorMessage(search.error)}
            </p>
          )}

          {results.length > 0 && (
            <ul aria-label="Gefundene Gäste" className="mt-2 divide-y divide-border rounded-control border border-border">
              {results.map((guest) => {
                const selected = chosen?.id === guest.id;
                return (
                  <li key={guest.id}>
                    <button
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setChosen(guest)}
                      className={`block w-full px-3 py-2 text-left text-sm ${selected ? "bg-primary-soft" : "hover:bg-surface-muted"}`}
                    >
                      <span className="font-medium">
                        {guest.lastName}, {guest.firstName}
                      </span>
                      {(guest.email ?? guest.phone) && <span className="block break-all text-muted">{guest.email ?? guest.phone}</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
          {nothingFound && <p className="mt-2 text-sm text-muted">Kein anderer Gast mit diesem Namen gefunden.</p>}

          {change.isError && (
            <p role="alert" className="mt-2 text-sm text-danger">
              Nicht gespeichert: {getErrorMessage(change.error)}
            </p>
          )}
          <div className="mt-3 flex gap-2">
            <Button onClick={save} disabled={!chosen || change.isPending}>
              {change.isPending ? "Speichert …" : "Speichern"}
            </Button>
            <Button variant="secondary" onClick={() => setEditing(false)} disabled={change.isPending}>
              Abbrechen
            </Button>
          </div>
        </div>
      )}
    </section>
  );
}
