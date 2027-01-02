import { apiClient } from "../../api/client";
import type { Hotel, RoomType } from "./room.labels";

// API-Aufrufe für Zimmer (Backend: modules/rooms). Zimmer kommen per Seed, hier wird nur gelesen.

export interface Room {
  id: string;
  hotel: Hotel;
  roomNumber: string;
  roomType: RoomType;
  maxOccupancy: number;
  outdoorArea: "NONE" | "BALCONY" | "TERRACE";
}

// GET /api/rooms?hotel=...  -> alle Zimmer (optional eines Hotels), sortiert nach Hotel und Nummer
export async function getRooms(hotel?: Hotel): Promise<Room[]> {
  const { data } = await apiClient.get<Room[]>("/rooms", { params: { hotel } });
  return data;
}

// GET /api/rooms/available?from=...&to=...&persons=...  -> Zimmer, die im Zeitraum [from, to) frei sind
// und in die mindestens so viele Personen passen
export interface AvailabilityQuery {
  from: string;
  to: string;
  persons?: number;        // nur Zimmer, in die so viele passen
  excludeBooking?: string; // Zimmer dieser Buchung zählen nicht als belegt (beim Ändern ihres Zeitraums)
}

export async function getAvailableRooms({ from, to, persons, excludeBooking }: AvailabilityQuery): Promise<Room[]> {
  // axios lässt Parameter mit undefined weg
  const { data } = await apiClient.get<Room[]>("/rooms/available", { params: { from, to, persons, excludeBooking } });
  return data;
}
