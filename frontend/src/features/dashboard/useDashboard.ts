import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { AUTO_REFRESH_MS } from "../../api/queryClient";
import type { Hotel } from "../rooms/room.labels";
import { getDashboard } from "./dashboard.api";

// Lädt die Zahlen der Startseite über TanStack Query.
// queryKey = Name im Cache. Jeder Hotelfilter hat seinen eigenen Eintrag: ["dashboard", "HPJ"] usw.
// Nach einer Änderung (z. B. Check-in) reicht später invalidateQueries({ queryKey: ["dashboard"] }),
// dann werden alle Einträge, die mit "dashboard" beginnen, neu geladen.
export function useDashboard(hotel?: Hotel) {
  return useQuery({
    queryKey: ["dashboard", hotel ?? "ALL"],
    queryFn: () => getDashboard(hotel),
    // Beim Umschalten des Hotels die alten Zahlen stehen lassen, bis die neuen da sind (kein Flackern)
    placeholderData: keepPreviousData,
    // Jede Minute neu laden, solange die Startseite offen ist (siehe api/queryClient.ts)
    refetchInterval: AUTO_REFRESH_MS,
  });
}
