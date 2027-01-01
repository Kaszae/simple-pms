import { Link } from "react-router";
import Alert from "../../components/Alert";
import { getErrorMessage } from "../../api/errors";
import type { Booking } from "../bookings/bookings.api";
import { useArrivals } from "../bookings/useArrivals";
import { useCheckIn } from "../bookings/useCheckIn";
import { compareRooms, hotelColorClasses, roomTypeLabels, type Hotel } from "../rooms/room.labels";

// Teil 2 der Startseite: Liste "Anreisen heute" mit Check-in-Haken.

function ArrivalRow({ booking, hotel }: { booking: Booking; hotel?: Hotel }) {
  const checkIn = useCheckIn(); // eigene Mutation pro Zeile: "speichert gerade" gilt nur für diese Buchung

  // Mit Hotelfilter nur die Zimmer dieses Hotels zeigen (eine Buchung kann mehrere Hotels haben),
  // sortiert nach Hotel und Zimmernummer
  const rooms = (hotel ? booking.reservations.filter((r) => r.room.hotel === hotel) : [...booking.reservations])
    .sort((a, b) => compareRooms(a.room, b.room));
  const persons = rooms.reduce((sum, r) => sum + r.guestCount, 0);

  // Während des Speicherns schon den neuen Zustand zeigen, danach den vom Backend
  const checked = checkIn.isPending && checkIn.variables ? checkIn.variables.checkedIn : booking.checkedIn;
  const name = `${booking.booker.lastName}, ${booking.booker.firstName}`;

  return (
    <tr className={checked ? "bg-success-soft/40" : undefined}>
      <td className="px-4 py-3 align-top">
        <input
          type="checkbox"
          className="size-4 cursor-pointer accent-success disabled:cursor-wait"
          checked={checked}
          disabled={checkIn.isPending}
          onChange={(e) => checkIn.mutate({ id: booking.id, checkedIn: e.target.checked })}
          aria-label={`${name} eingecheckt`}
        />
      </td>
      <td className="px-4 py-3 align-top">
        <Link to={`/bookings/${booking.id}`} className="font-medium text-foreground hover:text-primary hover:underline">
          {name}
        </Link>
        {checkIn.isError && (
          <p role="alert" className="mt-1 text-xs text-danger">
            Nicht gespeichert: {getErrorMessage(checkIn.error)}
          </p>
        )}
      </td>
      <td className="px-4 py-3 align-top">
        <div className="flex flex-wrap gap-1.5">
          {rooms.map((r) => (
            <span
              key={r.id}
              title={roomTypeLabels[r.room.roomType]}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-control bg-surface-muted px-2 py-0.5 text-sm"
            >
              <span className={`size-2 rounded-full ${hotelColorClasses[r.room.hotel]}`} aria-hidden="true" />
              {r.room.hotel} {r.room.roomNumber}
            </span>
          ))}
        </div>
      </td>
      <td className="px-4 py-3 text-right align-top tabular-nums">{persons}</td>
      <td className="px-4 py-3 align-top text-sm text-muted">{booking.notes ?? "–"}</td>
    </tr>
  );
}

export default function ArrivalsList({ date, hotel }: { date: string | undefined; hotel?: Hotel }) {
  const { data, isPending, isError, error, isPlaceholderData } = useArrivals(date, hotel);

  // Nach Nachnamen sortiert: an der Rezeption sucht man den ankommenden Gast nach Namen
  const bookings = [...(data ?? [])].sort((a, b) => a.booker.lastName.localeCompare(b.booker.lastName, "de"));
  const checkedCount = bookings.filter((b) => b.checkedIn).length;

  return (
    <section className="mt-6 rounded-card border border-border bg-surface shadow-card">
      <div className="flex items-baseline justify-between gap-4 border-b border-border px-4 py-3">
        <h2 className="font-semibold">Anreisen heute</h2>
        {data && bookings.length > 0 && (
          <span className="text-sm text-muted">
            {checkedCount} von {bookings.length} eingecheckt
          </span>
        )}
      </div>

      {isError && (
        <div className="p-4">
          <Alert>{getErrorMessage(error)}</Alert>
        </div>
      )}

      {isPending && !isError && (
        <div className="space-y-2 p-4" aria-busy="true" aria-label="Anreisen werden geladen">
          <div className="h-6 animate-pulse rounded-control bg-surface-muted" />
          <div className="h-6 animate-pulse rounded-control bg-surface-muted" />
        </div>
      )}

      {data && bookings.length === 0 && <p className="px-4 py-6 text-sm text-muted">Heute keine Anreisen.</p>}

      {data && bookings.length > 0 && (
        <div className={`overflow-x-auto ${isPlaceholderData ? "opacity-60" : ""}`}>
          <table className="w-full text-left text-sm">
            <thead className="bg-surface-muted text-xs font-medium uppercase tracking-wide text-muted">
              <tr>
                <th scope="col" className="w-12 px-4 py-2">
                  <span className="sr-only">Eingecheckt</span>✓
                </th>
                <th scope="col" className="px-4 py-2">Bucher</th>
                <th scope="col" className="px-4 py-2">Zimmer</th>
                <th scope="col" className="px-4 py-2 text-right">Personen</th>
                <th scope="col" className="px-4 py-2">Bemerkungen</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {bookings.map((booking) => (
                <ArrivalRow key={booking.id} booking={booking} hotel={hotel} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
