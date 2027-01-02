import { useQuery } from "@tanstack/react-query";
import { getBookingHistory } from "./audit-log.api";

export const BOOKING_HISTORY_LIMIT = 50; // mehr gibt das Backend auf einmal nicht heraus

// Verlauf einer Buchung (Buchung und ihre Zimmer) für die Detailseite. Der Schlüssel beginnt mit
// "audit-logs" – so lädt invalidateBookingData ihn nach jeder Änderung an der Buchung mit neu.
export function useBookingHistory(bookingId: string) {
  return useQuery({
    queryKey: ["audit-logs", "booking", bookingId],
    queryFn: () => getBookingHistory(bookingId, BOOKING_HISTORY_LIMIT),
  });
}
