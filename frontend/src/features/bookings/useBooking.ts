import { useQuery } from "@tanstack/react-query";
import { bookingKeys } from "./bookingKeys";
import { getBooking } from "./bookings.api";

// Eine Buchung für die Detailseite. enabled = false, sobald sie storniert ist (nicht mehr nachladen).
export function useBooking(id: string, enabled = true) {
  return useQuery({
    queryKey: bookingKeys.detail(id),
    queryFn: () => getBooking(id),
    enabled,
  });
}
