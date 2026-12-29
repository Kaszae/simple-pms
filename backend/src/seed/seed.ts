import bcrypt from "bcryptjs";
import type { RoomType } from "../generated/prisma/client";
import { prisma } from "../shared/db";
import { rooms } from "./rooms.data";

// Seed: legt Startdaten in der leeren Datenbank an.
// Alles läuft mit upsert, deshalb kann das Skript beliebig oft laufen, ohne doppelte Einträge.

// Höchstbelegung je Zimmertyp
const maxOccupancyByType: Record<RoomType, number> = {
    SINGLE: 1,
    DOUBLE: 2,
    DOUBLE_PLUS: 4,
};

// Erster Benutzer. Name und Passwort kommen aus der .env, damit sie nicht im Code (und im Git) stehen.
async function seedUser() {
    const username = process.env.SEED_USERNAME;
    const password = process.env.SEED_PASSWORD;
    if (!username || !password) {
        throw new Error("SEED_USERNAME und SEED_PASSWORD fehlen in der .env");
    }

    const passwordHash = await bcrypt.hash(password, 10);

    // upsert = anlegen, falls es ihn noch nicht gibt, sonst das Passwort aktualisieren.
    await prisma.user.upsert({
        where: { username },
        update: { passwordHash },
        create: { username, passwordHash },
    });

    console.log(`Benutzer "${username}" ist bereit`);
}

// Zimmer aller drei Hotels (Daten in rooms.data.ts)
async function seedRooms() {
    for (const room of rooms) {
        const data = { ...room, maxOccupancy: maxOccupancyByType[room.roomType] };

        // Hotel + Zimmernummer ist eindeutig, darüber wird das Zimmer gefunden
        await prisma.room.upsert({
            where: { hotel_roomNumber: { hotel: room.hotel, roomNumber: room.roomNumber } },
            update: data,
            create: data,
        });
    }

    console.log(`${rooms.length} Zimmer sind bereit`);
}

async function main() {
    await seedUser();
    await seedRooms();
}

main()
    .catch((error) => {
        console.error("Seed fehlgeschlagen:", error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
