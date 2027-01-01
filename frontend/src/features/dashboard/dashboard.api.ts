import { apiClient } from "../../api/client";
import type { Hotel, RoomType } from "../rooms/room.labels";

// API-Aufruf für die Startseite: GET /api/dashboard (Backend: modules/dashboard)

export interface DayFigures {
  date: string; // "JJJJ-MM-TT"
  arrivals: { rooms: number; persons: number };
  departures: { rooms: number; persons: number };
  inHouse: { rooms: number; guests: number };
  occupancyPercent: number;
}

export interface DashboardSummary {
  arrivals: { rooms: number; persons: number; bookings: number; checkedIn: number };
  departures: { rooms: number; persons: number };
  inHouse: { rooms: number; guests: number };
  occupancy: {
    rooms: number;
    occupied: number;
    percent: number;
    byHotel: { hotel: Hotel; rooms: number; occupied: number; percent: number }[];
  };
  freeTonight: { roomType: RoomType; free: number }[];
}

export interface Dashboard {
  date: string;        // "heute" laut Backend (deutsche Zeit)
  hotel: Hotel | null; // null = alle Hotels
  summary: DashboardSummary;
  outlook: DayFigures[]; // 7 Tage, beginnt mit heute
}

// Ohne Datum rechnet das Backend mit "heute". hotel undefined = alle Hotels (axios lässt den Parameter dann weg).
export async function getDashboard(hotel?: Hotel): Promise<Dashboard> {
  const { data } = await apiClient.get<Dashboard>("/dashboard", { params: { hotel } });
  return data;
}
