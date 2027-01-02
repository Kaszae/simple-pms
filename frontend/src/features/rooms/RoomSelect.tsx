import { compareRooms, HOTELS, roomTypeLabels, type Hotel, type RoomType } from "./room.labels";
import type { Room } from "./rooms.api";

// Auswahl eines Zimmers, nach Hotel gruppiert und sortiert wie in der Belegung (HPJ 1, 2 … dann 1a, 2a …).
// Angeboten werden nur freie Zimmer (available), beim Ändern zusätzlich ganz oben das bisherige Zimmer
// (current) – es ist ja von dieser Buchung selbst belegt.
interface Props {
  id: string;
  value: string;
  onChange: (roomId: string) => void;
  available: Room[] | undefined;
  loading: boolean;
  current?: { id: string; hotel: Hotel; roomNumber: string; roomType: RoomType };
}

const persons = (n: number) => (n === 1 ? "1 Person" : `${n} Personen`);

export default function RoomSelect({ id, value, onChange, available, loading, current }: Props) {
  // filter() liefert ein neues Array, sort() ändert also nicht die Daten aus dem Cache
  const free = (available ?? []).filter((room) => room.id !== current?.id).sort(compareRooms);
  return (
    <select
      id={id}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="rounded-control border border-border bg-surface px-3 py-2 text-sm"
    >
      {current ? (
        <option value={current.id}>
          {current.hotel} {current.roomNumber} (bisheriges Zimmer)
        </option>
      ) : (
        <option value="">Zimmer wählen</option>
      )}
      {loading && !available && <option disabled>Freie Zimmer werden gesucht …</option>}
      {available && free.length === 0 && <option disabled>Keine weiteren freien Zimmer im Zeitraum</option>}
      {HOTELS.map((hotel) => {
        const rooms = free.filter((room) => room.hotel === hotel);
        return rooms.length === 0 ? null : (
          <optgroup key={hotel} label={hotel}>
            {rooms.map((room) => (
              <option key={room.id} value={room.id}>
                {room.hotel} {room.roomNumber}, {roomTypeLabels[room.roomType]}, bis {persons(room.maxOccupancy)}
              </option>
            ))}
          </optgroup>
        );
      })}
    </select>
  );
}
