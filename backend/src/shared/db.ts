import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../generated/prisma/client";

// Der Prisma-Client: über ihn laufen alle Datenbankzugriffe, z. B. prisma.user.findUnique(...).
// Er wird einmal erzeugt und von allen Modulen gemeinsam benutzt.
const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
export const prisma = new PrismaClient({ adapter });

// Beim Start einmal prüfen, ob die Datenbank erreichbar ist.
export async function connectDb() {
    if (!process.env.DATABASE_URL) {
        throw new Error("DATABASE_URL fehlt in der .env");
    }

    // Eine kleine Test-Abfrage: Prisma verbindet sich erst bei der ersten echten Anfrage.
    await prisma.$queryRaw`SELECT 1`;
    console.log("PostgreSQL verbunden");
}
