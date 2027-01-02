import type { QueryClient } from "@tanstack/react-query";

// Namen (queryKeys) der Buchungsdaten im Cache von TanStack Query an einer Stelle.
export const bookingKeys = {
  detail: (id: string) => ["bookings", "detail", id] as const,
};

// Nach jeder Änderung an einer Buchung alles neu laden, was sie zeigt: Buchungslisten und Details,
// Belegung (reservations), Übersicht (dashboard) und Verlauf (audit-logs).
// skipDetailOf: die Detailansicht einer gerade stornierten Buchung NICHT neu laden (sie gibt es nicht mehr -> 404).
export function invalidateBookingData(queryClient: QueryClient, skipDetailOf?: string) {
  const isSkipped = (key: readonly unknown[]) =>
    skipDetailOf !== undefined && key[0] === "bookings" && key[1] === "detail" && key[2] === skipDetailOf;
  return Promise.all(
    ["bookings", "reservations", "dashboard", "audit-logs"].map((name) =>
      queryClient.invalidateQueries({ queryKey: [name], predicate: (query) => !isSkipped(query.queryKey) }),
    ),
  );
}
