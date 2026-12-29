import { prisma } from "../shared/db";
import { validateGuest } from "../modules/guests/guest.service";
import { devGuests } from "./guests.dev.data";

// Entwicklungs-Seed: legt erfundene Testgäste an.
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

async function main() {
    if (process.env.NODE_ENV === "production") {
        throw new Error("Der Entwicklungs-Seed darf nicht im Betrieb laufen");
    }
    await seedDevGuests();
}

main()
    .catch((error) => {
        console.error("Dev-Seed fehlgeschlagen:", error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
