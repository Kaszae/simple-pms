import { useMutation, useQueryClient } from "@tanstack/react-query";
import { invalidateBookingData } from "./bookingKeys";
import { setCheckedIn } from "./bookings.api";

// Check-in-Haken setzen oder entfernen (useMutation = Daten ändern, nicht nur lesen).
// Danach alles neu laden, was den Haken zeigt (Listen, Details, Belegung, Kacheln, Verlauf).
// Das return in onSettled sorgt dafür, dass die Mutation erst als fertig gilt, wenn die neuen
// Daten da sind – sonst würde der Haken kurz auf den alten Stand zurückspringen.
export function useCheckIn() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, checkedIn }: { id: string; checkedIn: boolean }) => setCheckedIn(id, checkedIn),
    onSettled: () => invalidateBookingData(queryClient),
  });
}
