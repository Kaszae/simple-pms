// Hotels und Zimmertypen, wie sie das Backend schickt, mit deutschen Namen und Farben für die Oberfläche.

export type Hotel = "HPJ" | "HJ2" | "HJaD";
export type RoomType = "SINGLE" | "DOUBLE" | "DOUBLE_PLUS";

export const HOTELS: Hotel[] = ["HPJ", "HJ2", "HJaD"];

export const roomTypeLabels: Record<RoomType, string> = {
  SINGLE: "Einzelzimmer",
  DOUBLE: "Doppelzimmer",
  DOUBLE_PLUS: "Doppelzimmer Plus",
};

// Farbe pro Hotel (aus dem Theme). Die Klassen stehen ausgeschrieben da, damit Tailwind sie findet.
export const hotelColorClasses: Record<Hotel, string> = {
  HPJ: "bg-hotel-hpj",
  HJ2: "bg-hotel-hj2",
  HJaD: "bg-hotel-hjad",
};

// Zimmernummer in Zahl und Zusatz zerlegen:
// "5a" -> { number: 5, suffix: "a" },  "1N" -> { number: 1, suffix: "N" },  "004" -> { number: 4, suffix: "" }
function splitRoomNumber(roomNumber: string): { number: number; suffix: string } {
  const match = /^(\d+)(.*)$/.exec(roomNumber); // Ziffern am Anfang, dann der Rest
  return match ? { number: Number(match[1]), suffix: match[2] } : { number: Number.MAX_SAFE_INTEGER, suffix: roomNumber };
}

// Sortiert Zimmer: 1. nach Hotel (Reihenfolge wie HOTELS), 2. erst Zimmer ohne Zusatz, dann mit Zusatz
// ("" vor "a"), 3. nach Nummer als Zahl (2 vor 10). In HPJ also: 1, 2 … 11, dann 1a, 2a … 8a.
// "||" nimmt das nächste Kriterium, wenn das vorige gleich ist (Ergebnis 0).
export function compareRooms(a: { hotel: Hotel; roomNumber: string }, b: { hotel: Hotel; roomNumber: string }): number {
  const x = splitRoomNumber(a.roomNumber);
  const y = splitRoomNumber(b.roomNumber);
  return (
    HOTELS.indexOf(a.hotel) - HOTELS.indexOf(b.hotel) ||
    x.suffix.localeCompare(y.suffix) ||
    x.number - y.number
  );
}
