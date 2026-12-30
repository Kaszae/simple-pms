import { prisma } from "../shared/db";
import { validateGuest } from "../modules/guests/guest.service";
import { devGuests } from "./guests.dev.data";
import { devReservations } from "./reservations.dev.data";
import { createReservation, ReservationConflictError } from "../modules/reservations/reservation.service";

// Entwicklungs-Seed: legt erfundene Testgäste und Testreservierungen (Juni 2027) an.
// Getrennt vom echten Seed (seed.ts), damit im Betrieb keine Fake-Gäste in der Datenbank landen.
// Starten mit: npm run db:seed:dev  (vorher einmal npm run db:seed für Benutzer und Zimmer)

async function seedDevGuests() {
    let created = 0;

    for (const input of devGuests) {
        const data = validateGuest(input); // dieselben Regeln wie bei der API

        // Gäste haben keinen eindeutigen Schlüssel. Deshalb nur anlegen,
        // wenn es genau diesen Gast (Name + Kontaktdaten) noch nicht gibt.
        const existing = await prisma.guest.findFirst({ where: data });
        if (!existing) {
            await prisma.guest.create({ data });
            created++;
        }
    }

    console.log(`${created} Testgäste angelegt, ${devGuests.length - created} gab es schon`);
}

async function seedDevReservations() {
    // Als wer werden die Testreservierungen im Audit-Log eingetragen? Als der Benutzer aus dem echten Seed.
    const seedUser = await prisma.user.findFirst({ where: { username: process.env.SEED_USERNAME } });
    if (!seedUser) {
        throw new Error("Benutzer aus SEED_USERNAME nicht gefunden – erst npm run db:seed ausführen");
    }

    let created = 0;
    let skipped = 0;

    for (const r of devReservations) {
        // Gast über E-Mail oder Telefon finden, Zimmer über Hotel + Zimmernummer
        const guest = await prisma.guest.findFirst({ where: { OR: [{ email: r.guest }, { phone: r.guest }] } });
        const room = await prisma.room.findUnique({
            where: { hotel_roomNumber: { hotel: r.hotel, roomNumber: r.roomNumber } },
        });
        if (!guest || !room) {
            throw new Error(`Testreservierung passt nicht: Gast "${r.guest}" oder Zimmer ${r.hotel} ${r.roomNumber} fehlt`);
        }

        // Schon angelegt (gleiches Zimmer, gleiche Daten)? Dann überspringen.
        const existing = await prisma.reservation.findFirst({
            where: {
                roomId: room.id,
                arrivalDate: new Date(`${r.arrivalDate}T00:00:00Z`),
                departureDate: new Date(`${r.departureDate}T00:00:00Z`),
            },
        });
        if (existing) {
            skipped++;
            continue;
        }

        // Über den Service anlegen, damit dieselben Regeln gelten wie bei der API
        try {
            await createReservation({
                guestId: guest.id,
                roomId: room.id,
                arrivalDate: r.arrivalDate,
                departureDate: r.departureDate,
                guestCount: r.guestCount,
                notes: r.notes ?? null,
            }, seedUser.id);
            created++;
        } catch (error) {
            if (error instanceof ReservationConflictError) {
                console.warn(`Übersprungen, ${r.hotel} ${r.roomNumber} ist ${r.arrivalDate} bis ${r.departureDate} schon belegt`);
                skipped++;
                continue;
            }
            throw error;
        }
    }

    console.log(`${created} Testreservierungen angelegt, ${skipped} übersprungen`);
}

async function main() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Der Entwicklungs-Seed darf nicht im Betrieb laufen");
    }
    await seedDevGuests();
    await seedDevReservations(); // nach den Gästen, weil die Reservierungen auf sie zeigen
}

main()
    .catch((error) => {
        console.error("Dev-Seed fehlgeschlagen:", error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
