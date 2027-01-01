import { useQuery } from "@tanstack/react-query";
import { AUTO_REFRESH_MS } from "../../api/queryClient";
import { getRecentChanges } from "./audit-log.api";

// Die letzten Änderungen aus dem Audit-Log (Startseite, "Zuletzt geändert").
export function useRecentChanges(limit = 10) {
  return useQuery({
    queryKey: ["audit-logs", "changes", limit],
    queryFn: () => getRecentChanges(limit),
    refetchInterval: AUTO_REFRESH_MS, // Startseite bleibt lange offen (siehe api/queryClient.ts)
  });
}
