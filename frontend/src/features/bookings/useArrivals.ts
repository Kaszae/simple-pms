import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AUTO_REFRESH_MS } from "../../api/queryClient";
import type { Hotel } from "../rooms/room.labels";
import { getArrivals } from "./bookings.api";

// Buchungen, die an einem Tag anreisen (Liste "Anreisen heute" auf der Startseite).
// queryKey beginnt mit "bookings": nach jeder Änderung an Buchungen reicht invalidateQueries({ queryKey: ["bookings"] }).
// date kommt vom Dashboard (das "heute" des Backends). Solange es fehlt, wird noch nicht geladen (enabled).
export function useArrivals(date: string | undefined, hotel?: Hotel) {
  return useQuery({
    queryKey: ["bookings", "arrivals", date, hotel ?? "ALL"],
    queryFn: () => getArrivals(date!, hotel),
    enabled: date !== undefined,
    placeholderData: keepPreviousData,
    refetchInterval: AUTO_REFRESH_MS, // Startseite bleibt lange offen (siehe api/queryClient.ts)
  });
}
