import { apiClient } from "../../api/client";
import type { Booker } from "../bookings/bookings.api";
import type { Hotel, RoomType } from "../rooms/room.labels";

// API-Aufrufe für Reservierungen (ein Zimmer in einem Zeitraum; Backend: modules/reservations)

export interface Reservation {
  id: string;
  bookingId: string;
  roomId: string;
  arrivalDate: string;   // "JJJJ-MM-TT"
  departureDate: string; // "JJJJ-MM-TT"
  guestCount: number;
  room: { id: string; hotel: Hotel; roomNumber: string; roomType: RoomType };
  booking: { id: string; notes: string | null; checkedIn: boolean; booker: Booker };
}

// GET /api/reservations?departureDate=...&hotel=...  -> Zimmer, die an diesem Tag frei werden
export async function getDepartures(date: string, hotel?: Hotel): Promise<Reservation[]> {
  const { data } = await apiClient.get<Reservation[]>("/reservations", { params: { departureDate: date, hotel } });
  return data;
}

// GET /api/reservations?from=...&to=...&hotel=...  -> alle Zimmer-Belegungen, die den Zeitraum [from, to) berühren
export async function getReservationsInRange(from: string, to: string, hotel?: Hotel): Promise<Reservation[]> {
  const { data } = await apiClient.get<Reservation[]>("/reservations", { params: { from, to, hotel } });
  return data;
}

// DELETE /api/reservations/:id  -> ein Zimmer stornieren. War es das letzte, löscht das Backend die Buchung mit.
export async function deleteReservation(id: string): Promise<void> {
  await apiClient.delete(`/reservations/${id}`);
}

// PATCH /api/reservations/:id  -> ein Zimmer ändern (nur die geschickten Felder).
// Den Zeitraum ändert man für die ganze Buchung (changeStay), weil alle Zimmer am selben Tag an- und abreisen.
export interface ReservationChanges {
  roomId?: string;
  guestCount?: number;
}

export async function updateReservation(id: string, changes: ReservationChanges): Promise<Reservation> {
  const { data } = await apiClient.patch<Reservation>(`/reservations/${id}`, changes);
  return data;
}
