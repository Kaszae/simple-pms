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
