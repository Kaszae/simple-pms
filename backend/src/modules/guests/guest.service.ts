import { prisma } from "../../shared/db";
import { logAction } from "../audit-log/audit-log.service";

// Geschäftslogik für Gäste: Eingaben prüfen, suchen, anlegen, ändern.

export interface GuestInput {
    firstName: string;
    lastName: string;
    email?: string | null;
    phone?: string | null;
}

// Eigene Fehlertypen, damit der Controller daraus den passenden Status machen kann.
export class GuestValidationError extends Error {} // -> 400
export class GuestNotFoundError extends Error {}   // -> 404

// Leere Eingaben wie "" oder "   " zählen als nicht angegeben.
function clean(value: string | null | undefined): string | null {
    const trimmed = value?.trim();
    return trimmed ? trimmed : null;
}

// Regeln: Vor- und Nachname sind Pflicht, außerdem mindestens E-Mail oder Telefon.
export function validateGuest(input: GuestInput) {
    const firstName = clean(input.firstName);
    const lastName = clean(input.lastName);
    const email = clean(input.email);
    const phone = clean(input.phone);

    if (!firstName || !lastName) {
        throw new GuestValidationError("Vorname und Nachname sind Pflicht");
    }
    if (!email && !phone) {
        throw new GuestValidationError("Mindestens E-Mail oder Telefon ist Pflicht");
    }

    return { firstName, lastName, email, phone };
}

// Suche fürs Autocomplete: höchstens 10 Treffer, Groß-/Kleinschreibung egal.
// Bei mehreren Wörtern ("Hans Mü") muss jedes Wort im Vor- oder Nachnamen vorkommen.
export async function searchGuests(query: string) {
    const words = query.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
        return [];
    }

    return prisma.guest.findMany({
        where: {
            AND: words.map((word) => ({
                OR: [
                    { firstName: { contains: word, mode: "insensitive" } },
                    { lastName: { contains: word, mode: "insensitive" } },
                ],
            })),
        },
        orderBy: [{ lastName: "asc" }, { firstName: "asc" }],
        take: 10,
    });
}

// userId = wer die Änderung macht (für das Audit-Log)
export async function createGuest(input: GuestInput, userId: string) {
    const data = validateGuest(input);

    // Anlegen und Log-Eintrag in einer Transaktion: beides oder nichts
    return prisma.$transaction(async (tx) => {
        const guest = await tx.guest.create({ data });
        await logAction({ userId, action: "CREATE", entityType: "GUEST", entityId: guest.id, after: guest }, tx);
        return guest;
    });
}

// PATCH: nur die geschickten Felder ändern. Geprüft wird das Ergebnis,
// also der bisherige Gast zusammen mit den Änderungen.
export async function updateGuest(id: string, changes: Partial<GuestInput>, userId: string) {
    const existing = await prisma.guest.findUnique({ where: { id } });
    if (!existing) {
        throw new GuestNotFoundError("Gast nicht gefunden");
    }

    const data = validateGuest({ ...existing, ...changes });

    return prisma.$transaction(async (tx) => {
        const guest = await tx.guest.update({ where: { id }, data });
        await logAction({ userId, action: "UPDATE", entityType: "GUEST", entityId: id, before: existing, after: guest }, tx);
        return guest;
    });
}
