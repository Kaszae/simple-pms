import { Link } from "react-router";
import type { Hotel } from "../rooms/room.labels";
import { useArrivals } from "../bookings/useArrivals";
import type { DashboardSummary } from "./dashboard.api";

// Die Hauptsache der Übersicht: Wie viele der heutigen Anreisen sind schon da, und wer fehlt noch?
// Die einzige laute Fläche der Seite (Immergrün), alles andere bleibt ruhig.

// ["Thomas Klein", "Lukas Wagner", …] -> "Thomas Klein, Lukas Wagner und 2 weitere"
function joinNames(names: string[], max = 3): string {
  if (names.length <= 1) return names.join("");
  if (names.length <= max) return `${names.slice(0, -1).join(", ")} und ${names[names.length - 1]}`;
  return `${names.slice(0, max).join(", ")} und ${names.length - max} weitere`;
}

interface Props {
  arrivals: DashboardSummary["arrivals"];
  date: string;
  hotel?: Hotel;
  linkSearch: string; // gewählter Hotelfilter für den Link, z. B. "?hotel=HPJ"
}

export default function CheckInHero({ arrivals, date, hotel, linkSearch }: Props) {
  // Dieselbe Abfrage wie auf der Anreisen-Seite: kommt aus dem Cache, wenn man schon dort war
  const { data: bookings } = useArrivals(date, hotel);
  const expected = (bookings ?? [])
    .filter((b) => !b.checkedIn)
    .sort((a, b) => a.booker.lastName.localeCompare(b.booker.lastName, "de"))
    .map((b) => `${b.booker.firstName} ${b.booker.lastName}`);
  const percent = arrivals.bookings === 0 ? 0 : Math.round((arrivals.checkedIn / arrivals.bookings) * 100);

  return (
    <section aria-label="Eingecheckt" className="flex h-full flex-col rounded-card bg-primary p-6 text-primary-foreground">
      <h2 className="text-lg font-semibold">Eingecheckt</h2>

      {arrivals.bookings === 0 ? (
        <p className="mt-2 text-3xl font-semibold">Heute keine Anreisen</p>
      ) : (
        <>
          <p className="mt-2 text-4xl font-bold">
            {arrivals.checkedIn} von {arrivals.bookings}
            <span className="ml-2 text-xl font-normal text-primary-foreground-muted">
              {arrivals.bookings === 1 ? "Buchung" : "Buchungen"}
            </span>
          </p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-primary-foreground/20" aria-hidden="true">
            <div className="h-full rounded-full bg-primary-foreground" style={{ width: `${percent}%` }} />
          </div>
          {bookings && (
            <p className="mt-4 text-base">
              {expected.length === 0 ? (
                "Alle Gäste sind da."
              ) : (
                <>
                  <span className="text-primary-foreground-muted">Noch erwartet: </span>
                  {joinNames(expected)}
                </>
              )}
            </p>
          )}
        </>
      )}

      <div className="mt-auto pt-6">
        <Link
          to={`/arrivals${linkSearch}`}
          className="inline-flex rounded-control bg-primary-foreground px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-primary-soft focus-visible:outline-primary-foreground"
        >
          Checkliste öffnen
        </Link>
      </div>
    </section>
  );
}
