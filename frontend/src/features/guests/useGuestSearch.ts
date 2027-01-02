import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useDebouncedValue } from "../../utils/useDebouncedValue";
import { searchGuests } from "./guests.api";

export const MIN_SEARCH_LENGTH = 2;

// Gäste suchen, während man tippt: ab 2 Zeichen und erst, wenn man 250 ms nicht mehr tippt.
export function useGuestSearch(text: string) {
  const search = useDebouncedValue(text.trim(), 250);
  return useQuery({
    queryKey: ["guests", "search", search],
    queryFn: () => searchGuests(search),
    enabled: search.length >= MIN_SEARCH_LENGTH,
    placeholderData: keepPreviousData, // beim Weitertippen nicht kurz leer
  });
}
