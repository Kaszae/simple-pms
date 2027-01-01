import Alert from "../../components/Alert";
import { getErrorMessage } from "../../api/errors";
import { useDepartures } from "./useDepartures";
import { compareRooms, hotelColorClasses, type Hotel } from "../rooms/room.labels";
import { plural } from "../../utils/format";

// Zimmer, die an einem Tag frei werden und geputzt werden müssen (Seite /departures).
// Bewusst schlicht: nur Hotel und Zimmer, keine Checkliste (kein Check-out).
export default function DeparturesList({ date, hotel }: { date: string | undefined; hotel?: Hotel }) {
  const { data, isPending, isError, error, isPlaceholderData } = useDepartures(date, hotel);
  const rooms = [...(data ?? [])].sort((a, b) => compareRooms(a.room, b.room));
  const persons = rooms.reduce((sum, r) => sum + r.guestCount, 0);

  return (
    <section aria-label="Abreisen" className="rounded-card border border-border bg-surface">
      {data && rooms.length > 0 && (
        <div className="flex items-baseline justify-between gap-4 border-b border-border px-4 py-3">
          <p className="text-lg font-semibold tabular-nums">
            {rooms.length}
            <span className="ml-1.5 text-sm font-normal text-muted">
              {rooms.length === 1 ? "Zimmer wird frei" : "Zimmer werden frei"}
            </span>
          </p>
          <span className="text-sm text-muted">{plural(persons, "Person reist", "Personen reisen")} ab</span>
        </div>
      )}

      {isError && (
        <div className="p-4">
          <Alert>{getErrorMessage(error)}</Alert>
        </div>
      )}

      {isPending && !isError && (
        <div className="space-y-2 p-4" aria-busy="true" aria-label="Abreisen werden geladen">
          <div className="h-6 animate-pulse rounded-control bg-surface-muted" />
          <div className="h-6 animate-pulse rounded-control bg-surface-muted" />
        </div>
      )}

      {data && rooms.length === 0 && <p className="px-4 py-6 text-sm text-muted">Heute keine Abreisen.</p>}

      {data && rooms.length > 0 && (
        <div className={`overflow-x-auto ${isPlaceholderData ? "opacity-60" : ""}`}>
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted text-sm font-medium text-muted">
              <tr>
                <th scope="col" className="w-40 px-4 py-2">Hotel</th>
                <th scope="col" className="px-4 py-2">Zimmer</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rooms.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">
                    <span className="inline-flex items-center gap-2 whitespace-nowrap">
                      <span className={`size-2 rounded-full ${hotelColorClasses[r.room.hotel]}`} aria-hidden="true" />
                      {r.room.hotel}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium">{r.room.roomNumber}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
