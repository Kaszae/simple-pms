import bcrypt from "bcryptjs";
import { prisma } from "../shared/db";

// Seed: legt Startdaten in der leeren Datenbank an.
// Benutzername und Passwort kommen aus der .env, damit sie nicht im Code (und im Git) stehen.
async function main() {
    const username = process.env.SEED_USERNAME;
    const password = process.env.SEED_PASSWORD;
    if (!username || !password) {
        throw new Error("SEED_USERNAME und SEED_PASSWORD fehlen in der .env");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // upsert = anlegen, falls es ihn noch nicht gibt, sonst das Passwort aktualisieren.
    // So kann das Skript beliebig oft laufen, ohne doppelte Benutzer zu erzeugen.
    await prisma.user.upsert({
        where: { username },
        update: { passwordHash },
        create: { username, passwordHash },
    });

    console.log(`Benutzer "${username}" ist bereit`);
}

main()
    .catch((error) => {
        console.error("Seed fehlgeschlagen:", error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
