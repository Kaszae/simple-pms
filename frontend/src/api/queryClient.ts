import { QueryClient } from "@tanstack/react-query";
import axios from "axios";

// TanStack Query: lädt Daten vom Backend und merkt sie sich (Cache).
// Kommt man auf eine Seite zurück, sind die Daten sofort da. Gleichzeitig wird im Hintergrund
// neu geladen und die Anzeige ausgetauscht, falls sich etwas geändert hat.
//
// Bewusst bei den Standardwerten gelassen:
// - staleTime 0: Daten gelten sofort als "alt" -> bei jedem Öffnen der Seite im Hintergrund neu laden
// - refetchOnWindowFocus: neu laden, wenn der Browser-Tab wieder sichtbar wird
//   (Wechsel zurück zum Tab im Browser oder Fenster aus der Taskleiste geholt)
// Bewusst NICHT gesetzt: refetchInterval (regelmäßiges Nachfragen, z. B. jede Minute).
export const queryClient = new QueryClient({
    defaultOptions: {
        queries: {
            // Standard wären 3 Wiederholungen. Bei Fehlern vom Backend (4xx, z. B. 400) bringt das nichts,
            // nur bei Netzwerkfehlern oder 5xx einmal neu versuchen.
            retry: (failureCount, error) => {
                const status = axios.isAxiosError(error) ? error.response?.status : undefined;
                if (status !== undefined && status < 500) return false;
                return failureCount < 1;
            },
        },
    },
});
