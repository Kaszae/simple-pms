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

// Sortiert Zimmer nach Hotel (Reihenfolge wie HOTELS) und dann "natürlich" nach Nummer: 1, 2, 10 statt 1, 10, 2
export function compareRooms(a: { hotel: Hotel; roomNumber: string }, b: { hotel: Hotel; roomNumber: string }): number {
  return HOTELS.indexOf(a.hotel) - HOTELS.indexOf(b.hotel) || a.roomNumber.localeCompare(b.roomNumber, "de", { numeric: true });
}
