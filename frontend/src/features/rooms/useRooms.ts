import { useQuery } from "@tanstack/react-query";
import type { Hotel } from "./room.labels";
import { getRooms } from "./rooms.api";

// Zimmer ändern sich praktisch nie (kommen per Seed): 10 Minuten lang gelten sie als aktuell.
export function useRooms(hotel?: Hotel) {
  return useQuery({
    queryKey: ["rooms", hotel ?? "ALL"],
    queryFn: () => getRooms(hotel),
    staleTime: 10 * 60 * 1000,
  });
}
