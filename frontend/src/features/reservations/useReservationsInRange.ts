import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AUTO_REFRESH_MS } from "../../api/queryClient";
import type { Hotel } from "../rooms/room.labels";
import { getReservationsInRange } from "./reservations.api";

// Belegungen in einem Zeitraum (Seite Belegung). Wird der Zeitraum beim Scrollen größer, bleibt die
// alte Antwort stehen, bis die neue da ist (keepPreviousData) – kein Flackern.
export function useReservationsInRange(from: string, to: string, hotel?: Hotel) {
  return useQuery({
    queryKey: ["reservations", "range", from, to, hotel ?? "ALL"],
    queryFn: () => getReservationsInRange(from, to, hotel),
    placeholderData: keepPreviousData,
    refetchInterval: AUTO_REFRESH_MS, // Seite bleibt lange offen (siehe api/queryClient.ts)
  });
}
