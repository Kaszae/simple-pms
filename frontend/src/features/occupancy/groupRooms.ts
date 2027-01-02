import { compareRooms, HOTELS, roomTypeLabels, type Hotel, type RoomType } from "../rooms/room.labels";
import type { Room } from "../rooms/rooms.api";

// Zimmer für die Belegung gruppieren: Hotel -> Zimmertyp -> Zimmer (nach Nummer).
// Leere Gruppen (z. B. kein Doppelzimmer Plus) fallen weg.

const TYPE_ORDER: RoomType[] = ["SINGLE", "DOUBLE", "DOUBLE_PLUS"];

export interface TypeGroup {
  roomType: RoomType;
  label: string;
  rooms: Room[];
}

export interface HotelGroup {
  hotel: Hotel;
  roomCount: number;
  types: TypeGroup[];
}

export function groupRooms(rooms: Room[]): HotelGroup[] {
  return HOTELS.map((hotel) => {
    const ofHotel = rooms.filter((r) => r.hotel === hotel);
    const types = TYPE_ORDER.map((roomType) => ({
      roomType,
      label: roomTypeLabels[roomType],
      rooms: ofHotel.filter((r) => r.roomType === roomType).sort(compareRooms),
    })).filter((t) => t.rooms.length > 0);
    return { hotel, roomCount: ofHotel.length, types };
  }).filter((g) => g.roomCount > 0);
}
