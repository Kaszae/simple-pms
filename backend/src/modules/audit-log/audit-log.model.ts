// Das eigentliche Modell steht in prisma/schema.prisma (model AuditLog).
// Prisma erzeugt daraus den Typ – hier wird er für das Modul audit-log bereitgestellt.
export type { AuditLog, AuditAction, AuditEntity } from "../../generated/prisma/client";
