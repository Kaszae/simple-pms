import { apiClient } from "../../api/client";
import type { Hotel, RoomType } from "../rooms/room.labels";

// API-Aufrufe für Buchungen (Backend: modules/bookings)

export interface Booker {
  id: string;
  firstName: string;
  lastName: string;
  email: string | null;
  phone: string | null;
}

export interface BookingReservation {
  id: string;
  roomId: string;
  arrivalDate: string;   // "JJJJ-MM-TT"
  departureDate: string; // "JJJJ-MM-TT"
  guestCount: number;
  room: { id: string; hotel: Hotel; roomNumber: string; roomType: RoomType };
}

export interface Booking {
  id: string;
  bookerId: string;
  notes: string | null;
  checkedIn: boolean;
  arrivalDate: string | null; // aus den Zimmern abgeleitet (alle reisen am selben Tag an)
  booker: Booker;
  reservations: BookingReservation[];
}

// GET /api/bookings?arrivalDate=...&hotel=...  -> Buchungen, die an diesem Tag anreisen
export async function getArrivals(date: string, hotel?: Hotel): Promise<Booking[]> {
  const { data } = await apiClient.get<Booking[]>("/bookings", { params: { arrivalDate: date, hotel } });
  return data;
}

// PATCH /api/bookings/:id  { checkedIn }  -> Check-in-Haken setzen oder entfernen
export async function setCheckedIn(id: string, checkedIn: boolean): Promise<Booking> {
  const { data } = await apiClient.patch<Booking>(`/bookings/${id}`, { checkedIn });
  return data;
}

// GET /api/bookings/:id  -> eine Buchung mit Bucher und allen Zimmern
export async function getBooking(id: string): Promise<Booking> {
  const { data } = await apiClient.get<Booking>(`/bookings/${id}`);
  return data;
}

// PATCH /api/bookings/:id  -> Bemerkungen ändern (null = keine Bemerkungen)
export async function updateBookingNotes(id: string, notes: string | null): Promise<Booking> {
  const { data } = await apiClient.patch<Booking>(`/bookings/${id}`, { notes });
  return data;
}

// DELETE /api/bookings/:id  -> ganze Buchung stornieren (die Zimmer werden mitgelöscht)
export async function deleteBooking(id: string): Promise<void> {
  await apiClient.delete(`/bookings/${id}`);
}
