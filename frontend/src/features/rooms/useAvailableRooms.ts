import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getAvailableRooms, type AvailabilityQuery } from "./rooms.api";

// Freie Zimmer für einen Zeitraum. query = null: (noch) nicht suchen, z. B. solange das Datum ungültig ist.
export function useAvailableRooms(query: AvailabilityQuery | null) {
  return useQuery({
    queryKey: ["rooms", "available", query?.from, query?.to, query?.persons, query?.excludeBooking],
    queryFn: () => getAvailableRooms(query!),
    enabled: query !== null,
    placeholderData: keepPreviousData, // beim Ändern des Datums nicht kurz leer
  });
}
