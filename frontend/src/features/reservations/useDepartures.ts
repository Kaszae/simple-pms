import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AUTO_REFRESH_MS } from "../../api/queryClient";
import type { Hotel } from "../rooms/room.labels";
import { getDepartures } from "./reservations.api";

// Zimmer, die an einem Tag frei werden (Liste "Abreisen heute" auf der Startseite).
// date kommt vom Dashboard; solange es fehlt, wird noch nicht geladen (enabled).
export function useDepartures(date: string | undefined, hotel?: Hotel) {
  return useQuery({
    queryKey: ["reservations", "departures", date, hotel ?? "ALL"],
    queryFn: () => getDepartures(date!, hotel),
    enabled: date !== undefined,
    placeholderData: keepPreviousData,
    refetchInterval: AUTO_REFRESH_MS, // Startseite bleibt lange offen (siehe api/queryClient.ts)
  });
}
