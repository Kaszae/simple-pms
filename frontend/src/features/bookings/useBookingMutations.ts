import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteReservation, updateReservation, type ReservationChanges } from "../reservations/reservations.api";
import { invalidateBookingData } from "./bookingKeys";
import { addReservation, changeBooker, changeStay, deleteBooking, updateBookingNotes, type NewRoom, type StayChanges } from "./bookings.api";

// Änderungen an einer Buchung auf der Detailseite. Jede lädt danach die betroffenen Daten neu.

// Anderen Gast als Bucher eintragen
export function useChangeBooker(bookingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (bookerId: string) => changeBooker(bookingId, bookerId),
    onSuccess: () => invalidateBookingData(queryClient),
  });
}

// Bemerkungen speichern
export function useUpdateNotes(bookingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (notes: string | null) => updateBookingNotes(bookingId, notes),
    onSuccess: () => invalidateBookingData(queryClient),
  });
}

// Ein Zimmer stornieren. isLast: es war das letzte Zimmer -> die Buchung ist danach weg,
// ihre Detailansicht also nicht mehr neu laden.
export function useCancelReservation(bookingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reservationId }: { reservationId: string; isLast: boolean }) => deleteReservation(reservationId),
    onSuccess: (_result, { isLast }) => invalidateBookingData(queryClient, isLast ? bookingId : undefined),
  });
}

// Ganze Buchung stornieren
export function useCancelBooking(bookingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => deleteBooking(bookingId),
    onSuccess: () => invalidateBookingData(queryClient, bookingId),
  });
}

// Ein Zimmer ändern (Abreise, Personen, anderes Zimmer)
export function useUpdateReservation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ reservationId, changes }: { reservationId: string; changes: ReservationChanges }) =>
      updateReservation(reservationId, changes),
    onSuccess: () => invalidateBookingData(queryClient),
  });
}

// Ein Zimmer zur Buchung hinzufügen
export function useAddReservation(bookingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (room: NewRoom) => addReservation(bookingId, room),
    onSuccess: () => invalidateBookingData(queryClient),
  });
}

// Anreise für alle Zimmer verschieben
export function useChangeStay(bookingId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (stay: StayChanges) => changeStay(bookingId, stay),
    onSuccess: () => invalidateBookingData(queryClient),
  });
}
