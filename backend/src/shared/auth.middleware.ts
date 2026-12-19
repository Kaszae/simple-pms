import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

// Das steht im Token (siehe jwt.sign im auth.service).
export interface AuthPayload {
    userId: string;
    username: string;
}

// Macht TypeScript bekannt, dass es nach der Middleware req.user gibt.
declare global {
    namespace Express {
        interface Request {
            user?: AuthPayload;
        }
    }
}

// Middleware: läuft vor dem Controller und lässt nur Anfragen mit gültigem Token durch.
// Benutzung: router.get("/", requireAuth, searchGuests)  oder für ein ganzes Modul in der server.ts.
export function requireAuth(req: Request, res: Response, next: NextFunction) {
    // Erwartet wird der Header:  Authorization: Bearer <token>
    const header = req.headers.authorization;
    if (!header?.startsWith("Bearer ")) {
        res.status(401).json({ message: "Nicht angemeldet" });
        return;
    }

    const token = header.slice("Bearer ".length);

    try {
        // verify prüft die Signatur mit dem JWT_SECRET und ob der Token abgelaufen ist
        const payload = jwt.verify(token, process.env.JWT_SECRET as string) as AuthPayload;
        req.user = { userId: payload.userId, username: payload.username };
        next(); // weiter zum Controller
    } catch {
        res.status(401).json({ message: "Token ungültig oder abgelaufen" });
    }
}
