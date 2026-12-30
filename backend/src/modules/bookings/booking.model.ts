// Das eigentliche Modell steht in prisma/schema.prisma (model Booking).
// Prisma erzeugt daraus den Typ – hier wird er für das Modul bookings bereitgestellt.
export type { Booking } from "../../generated/prisma/client";
