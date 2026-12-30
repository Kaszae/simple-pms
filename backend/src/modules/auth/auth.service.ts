import bcrypt from "bcryptjs"; // prüfen des Passworts
import jwt from "jsonwebtoken"; // ausstellen des Tokens
import { prisma } from "../../shared/db";
import { logAction } from "../audit-log/audit-log.service";

export async function login(username: string, password: string) {
    const user = await prisma.user.findUnique({ where: { username } });
    if (!user) {
        throw new Error("Ungültige Anmeldedaten");
    }

    const passwordOk = await bcrypt.compare(password, user.passwordHash);
    if (!passwordOk) {
        throw new Error("Ungültige Anmeldedaten");
    }

    const token = jwt.sign(
        { userId: user.id, username: user.username },
        process.env.JWT_SECRET as string,
        { expiresIn: "12h" }
    );

    // Erfolgreiche Anmeldung im Audit-Log festhalten
    await logAction({ userId: user.id, action: "LOGIN" });

    return token;
}
