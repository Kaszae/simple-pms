import { Schema, model } from 'mongoose';

interface IUser {
    username: string;
    passwordHash: string;
}

const userSchema = new Schema<IUser>({
    username: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
});

export const User = model<IUser>("User", userSchema);
// model oft für Methoden um auf Daten der Datenbank zuzugreifen, Interface IUser für Datenaufbau