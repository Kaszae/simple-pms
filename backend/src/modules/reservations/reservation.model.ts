// Das eigentliche Modell steht in prisma/schema.prisma (model Reservation).
// Prisma erzeugt daraus den Typ – hier wird er für das Modul reservations bereitgestellt.
export type { Reservation } from "../../generated/prisma/client";
