import { useOutletContext } from "react-router";

// Das AppLayout gibt seinen Seiten über den Outlet-Kontext eine Funktion für kurze Meldungen mit,
// z. B. "Buchung storniert". Die Meldung steht im Layout und bleibt deshalb auch nach einem
// Seitenwechsel sichtbar (das Layout bleibt bestehen, nur die Seite im Outlet wechselt).
export interface LayoutContext {
  showNotice: (text: string) => void;
}

export function useNotice() {
  return useOutletContext<LayoutContext>().showNotice;
}
