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
// Regelmäßiges Nachfragen (refetchInterval) NICHT für alle, sondern gezielt pro Abfrage: siehe AUTO_REFRESH_MS.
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

// Für Seiten, die an der Rezeption lange offen bleiben (Übersicht, später Belegung und Verfügbarkeit):
// jede Minute im Hintergrund neu laden. Nötig, weil beim Wechsel zwischen zwei offenen Fenstern
// der Browser-Tab sichtbar bleibt und refetchOnWindowFocus dann nicht auslöst.
// Ist der Tab versteckt (anderer Browser-Tab, Fenster minimiert), pausiert das Intervall;
// beim Zurückkommen lädt TanStack Query sowieso neu.
export const AUTO_REFRESH_MS = 60_000;
