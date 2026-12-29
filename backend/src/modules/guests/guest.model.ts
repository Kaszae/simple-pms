// Das eigentliche Modell steht in prisma/schema.prisma (model Guest).
// Prisma erzeugt daraus den Typ – hier wird er für das Modul guests bereitgestellt.
export type { Guest } from "../../generated/prisma/client";
