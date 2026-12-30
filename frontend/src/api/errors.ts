import axios from "axios";

// Macht aus einem Fehler eine Meldung für die Oberfläche.
// Das Backend schickt Fehler als { "message": "..." } – die wird bevorzugt angezeigt.
export function getErrorMessage(error: unknown, fallback = "Etwas ist schiefgelaufen. Bitte erneut versuchen."): string {
  if (axios.isAxiosError(error)) {
    const message = (error.response?.data as { message?: unknown } | undefined)?.message;
    if (typeof message === "string") return message;
    if (!error.response) return "Server nicht erreichbar. Läuft das Backend?";
  }
  return fallback;
}
