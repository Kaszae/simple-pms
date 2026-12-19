import type { Request, Response } from "express";
import { login } from "./auth.service";

// Controller: nimmt die HTTP-Anfrage an, ruft den Service auf und schickt die Antwort zurück.
export async function loginUser(req: Request, res: Response) {
    const { username, password } = req.body ?? {};

    // 400: Anfrage unvollständig, der Service wird gar nicht erst aufgerufen
    if (typeof username !== "string" || typeof password !== "string") {
        res.status(400).json({ message: "Benutzername und Passwort sind erforderlich" });
        return;
    }

    try {
        const token = await login(username, password);
        res.json({ token });
    } catch (error) {
        // 401: Name oder Passwort falsch
        if (error instanceof Error && error.message === "Ungültige Anmeldedaten") {
            res.status(401).json({ message: error.message });
            return;
        }
        // Alles andere (z. B. Datenbank nicht erreichbar) gibt Express 5 als Status 500 weiter
        throw error;
    }
}

// Gibt zurück, wer gerade angemeldet ist. Läuft hinter requireAuth, deshalb ist req.user gesetzt.
export function getCurrentUser(req: Request, res: Response) {
    res.json(req.user);
}
