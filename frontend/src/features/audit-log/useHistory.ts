import { useInfiniteQuery } from "@tanstack/react-query";
import { AUTO_REFRESH_MS } from "../../api/queryClient";
import { getHistoryPage } from "./audit-log.api";

const PAGE_SIZE = 50; // mehr gibt das Backend auf einmal nicht heraus

// Verlauf (Audit-Log) seitenweise laden: useInfiniteQuery hält alle schon geladenen Seiten
// in data.pages. fetchNextPage() holt die nächste, "Ältere laden".
export function useHistory() {
  return useInfiniteQuery({
    queryKey: ["audit-logs", "history"],
    queryFn: ({ pageParam }) => getHistoryPage(PAGE_SIZE, pageParam),
    initialPageParam: undefined as string | undefined,
    // Volle Seite: es kann noch mehr geben, weiter ab dem letzten Eintrag. Sonst: Ende erreicht.
    getNextPageParam: (lastPage) => (lastPage.length === PAGE_SIZE ? lastPage[lastPage.length - 1].id : undefined),
    refetchInterval: AUTO_REFRESH_MS, // lädt alle geöffneten Seiten neu, der Cursor wird dabei neu berechnet
  });
}
