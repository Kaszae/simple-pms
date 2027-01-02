import { useMutation, useQueryClient } from "@tanstack/react-query";
import { deleteReservation } from "../reservations/reservations.api";
import { invalidateBookingData } from "./bookingKeys";
import { deleteBooking, updateBookingNotes } from "./bookings.api";

// Änderungen an einer Buchung auf der Detailseite. Jede lädt danach die betroffenen Daten neu.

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
