import { prisma } from "../shared/db";
import { validateGuest } from "../modules/guests/guest.service";
import { devGuests } from "./guests.dev.data";
import { devBookings } from "./bookings.dev.data";
import { createBooking } from "../modules/bookings/booking.service";
import { ReservationConflictError } from "../modules/reservations/reservation.service";

// Entwicklungs-Seed: legt erfundene Testgäste und Testbuchungen (Juni 2027) an.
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

async function seedDevBookings() {
    // Als wer werden die Testbuchungen im Audit-Log eingetragen? Als der Benutzer aus dem echten Seed.
    const seedUser = await prisma.user.findFirst({ where: { username: process.env.SEED_USERNAME } });
    if (!seedUser) {
        throw new Error("Benutzer aus SEED_USERNAME nicht gefunden – erst npm run db:seed ausführen");
    }

    let created = 0;
    let skipped = 0;

    for (const b of devBookings) {
        // Bucher über E-Mail oder Telefon finden
        const booker = await prisma.guest.findFirst({ where: { OR: [{ email: b.booker }, { phone: b.booker }] } });
        if (!booker) {
            throw new Error(`Testbuchung passt nicht: Bucher "${b.booker}" fehlt`);
        }

        // Zimmer über Hotel + Zimmernummer finden
        const rooms = [];
        for (const r of b.rooms) {
            const room = await prisma.room.findUnique({
                where: { hotel_roomNumber: { hotel: r.hotel, roomNumber: r.roomNumber } },
            });
            if (!room) {
                throw new Error(`Testbuchung passt nicht: Zimmer ${r.hotel} ${r.roomNumber} fehlt`);
            }
            rooms.push({ roomId: room.id, arrivalDate: r.arrivalDate, departureDate: r.departureDate, guestCount: r.guestCount });
        }

        // Schon angelegt? Erkennbar am ersten Zimmer mit genau diesem Zeitraum.
        const first = rooms[0];
        const existing = await prisma.reservation.findFirst({
            where: {
                roomId: first.roomId,
                arrivalDate: new Date(`${first.arrivalDate}T00:00:00Z`),
                departureDate: new Date(`${first.departureDate}T00:00:00Z`),
            },
        });
        if (existing) {
            skipped++;
            continue;
        }

        // Über den Service anlegen, damit dieselben Regeln gelten wie bei der API
        try {
            await createBooking({ bookerId: booker.id, notes: b.notes ?? null, rooms }, seedUser.id);
            created++;
        } catch (error) {
            if (error instanceof ReservationConflictError) {
                console.warn(`Übersprungen: ${error.message}`);
                skipped++;
                continue;
            }
            throw error;
        }
    }

    console.log(`${created} Testbuchungen angelegt, ${skipped} übersprungen`);
}

async function main() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Der Entwicklungs-Seed darf nicht im Betrieb laufen");
    }
    await seedDevGuests();
    await seedDevBookings(); // nach den Gästen, weil die Buchungen auf sie zeigen
}

main()
    .catch((error) => {
        console.error("Dev-Seed fehlgeschlagen:", error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
