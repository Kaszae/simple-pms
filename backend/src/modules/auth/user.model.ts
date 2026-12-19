// Das eigentliche Modell steht jetzt in prisma/schema.prisma (model User).
// Prisma erzeugt daraus den Typ – hier wird er nur für das Modul auth bereitgestellt.
export type { User } from "../../generated/prisma/client";
