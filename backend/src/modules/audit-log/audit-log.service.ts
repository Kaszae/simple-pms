import type { AuditAction, AuditEntity, Prisma } from "../../generated/prisma/client";
import { prisma } from "../../shared/db";

// Audit-Log: hält fest, wer wann was gemacht hat.
// Einträge werden nur geschrieben, nie geändert oder gelöscht.

export interface AuditEntry {
    userId: string;
    action: AuditAction;       // LOGIN, CREATE, UPDATE, DELETE
    entityType?: AuditEntity;  // RESERVATION, GUEST (bei LOGIN leer)
    entityId?: string;
    before?: unknown;          // Stand vor der Änderung
    after?: unknown;           // Stand nach der Änderung
}

// Datenbank-Zugriff: entweder normal (prisma) oder innerhalb einer Transaktion (tx).
type Db = Prisma.TransactionClient | typeof prisma;

// Wandelt Objekte in reines JSON um (z. B. Date -> Text), damit sie in eine Json-Spalte passen.
function toJson(value: unknown): Prisma.InputJsonValue | undefined {
    if (value === undefined || value === null) return undefined;
    return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

// Schreibt einen Eintrag. Bei Änderungen am besten mit der Transaktion (tx) aufrufen,
// dann werden Änderung und Log-Eintrag zusammen gespeichert – oder beide gar nicht.
export async function logAction(entry: AuditEntry, db: Db = prisma) {
    await db.auditLog.create({
        data: {
            userId: entry.userId,
            action: entry.action,
            entityType: entry.entityType,
            entityId: entry.entityId,
            before: toJson(entry.before),
            after: toJson(entry.after),
        },
    });
}
