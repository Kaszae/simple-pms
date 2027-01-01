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
