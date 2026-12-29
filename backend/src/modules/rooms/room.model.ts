// Das eigentliche Modell steht in prisma/schema.prisma (model Room).
// Prisma erzeugt daraus den Typ – hier wird er für das Modul rooms bereitgestellt.
export type { Room } from "../../generated/prisma/client";
