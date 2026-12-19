import bcrypt from "bcryptjs"; // prüfen des Passworts
import jwt from "jsonwebtoken"; // ausstellen des Tokens
import { User } from "./user.model";

export async function login(username: string, password: string) {
    const user = await User.findOne({ username });
    if (!user) {
        throw new Error("Ungültige Anmeldedaten");
    }

    const passwordOk = await bcrypt.compare(password, user.passwordHash);
    if (!passwordOk) {
        throw new Error("Ungültige Anmeldedaten");
    }

    const token = jwt.sign(
        { userId: user._id, username: user.username },
        process.env.JWT_SECRET as string,
        { expiresIn: "12h" }
    );

    return token;
}
