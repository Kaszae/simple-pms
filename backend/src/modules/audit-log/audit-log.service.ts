import { AuditAction, type AuditEntity, type Prisma } from "../../generated/prisma/client";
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

// ---------- Lesen ----------

export interface AuditLogFilter {
    limit?: string;   // wie viele Einträge, Standard 10, höchstens 50
    actions?: string; // z. B. "CREATE,UPDATE,DELETE" (ohne Angabe: alle, auch LOGIN)
    cursor?: string;  // ID des letzten schon geladenen Eintrags -> die nächsten (älteren) Einträge
    bookingId?: string; // nur Einträge zu dieser Buchung und ihren Zimmern (Verlauf in den Buchungsdetails)
}

export class AuditLogValidationError extends Error {} // -> 400

const DEFAULT_LIMIT = 10;
const MAX_LIMIT = 50;

// GET /api/audit-logs: die neuesten Einträge zuerst, mit Benutzername.
// before/after kommen unverändert mit, das Frontend macht daraus einen lesbaren Text.
// Blättern ("Ältere laden") über cursor = ID des letzten Eintrags der vorigen Seite. Das ist sicherer
// als ein Datum, weil mehrere Einträge in derselben Millisekunde entstehen können (Transaktion).
export async function listAuditLogs(filter: AuditLogFilter) {
    let limit = DEFAULT_LIMIT;
    if (filter.limit !== undefined) {
        limit = Number(filter.limit);
        if (!Number.isInteger(limit) || limit < 1 || limit > MAX_LIMIT) {
            throw new AuditLogValidationError(`limit muss eine ganze Zahl von 1 bis ${MAX_LIMIT} sein`);
        }
    }

    let actions: AuditAction[] | undefined;
    if (filter.actions !== undefined) {
        const allowed = Object.values(AuditAction) as string[];
        const list = filter.actions.split(",").map((a) => a.trim()).filter(Boolean);
        if (list.length === 0 || list.some((a) => !allowed.includes(a))) {
            throw new AuditLogValidationError(`actions darf nur diese Werte enthalten: ${allowed.join(", ")}`);
        }
        actions = list as AuditAction[];
    }

    if (filter.cursor !== undefined) {
        const exists = await prisma.auditLog.findUnique({ where: { id: filter.cursor }, select: { id: true } });
        if (!exists) {
            throw new AuditLogValidationError("cursor ist keine bekannte Eintrags-ID");
        }
    }

    const where: Prisma.AuditLogWhereInput = {};
    if (actions) where.action = { in: actions };
    if (filter.bookingId) {
        // Zur Buchung gehören ihre eigenen Einträge und die ihrer Zimmer (Reservierungen).
        // Eine Reservierung erkennt man an "bookingId" im gespeicherten Stand: after, bei DELETE nur before.
        // (JSON-Filter von Prisma. Bei sehr vielen Einträgen wäre eine eigene Spalte mit Index schneller.)
        where.OR = [
            { entityType: "BOOKING", entityId: filter.bookingId },
            { entityType: "RESERVATION", after: { path: ["bookingId"], equals: filter.bookingId } },
            { entityType: "RESERVATION", before: { path: ["bookingId"], equals: filter.bookingId } },
        ];
    }

    return prisma.auditLog.findMany({
        where,
        // id als zweites Sortierkriterium: feste Reihenfolge auch bei gleichem Zeitpunkt
        orderBy: [{ createdAt: "desc" }, { id: "desc" }],
        take: limit,
        // Prisma-Cursor: ab dem Eintrag mit dieser ID weitermachen, ihn selbst überspringen
        ...(filter.cursor ? { cursor: { id: filter.cursor }, skip: 1 } : {}),
        include: { user: { select: { id: true, username: true } } },
    });
}
