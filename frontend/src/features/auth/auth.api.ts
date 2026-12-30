import { apiClient } from "../../api/client";

// API-Aufrufe für die Anmeldung

export interface CurrentUser {
  userId: string;
  username: string;
}

// POST /api/auth/login -> Token
export async function login(username: string, password: string): Promise<string> {
  const { data } = await apiClient.post<{ token: string }>("/auth/login", { username, password });
  return data.token;
}

// GET /api/auth/me -> wer bin ich? (prüft nebenbei, ob der Token noch gilt)
export async function getCurrentUser(): Promise<CurrentUser> {
  const { data } = await apiClient.get<CurrentUser>("/auth/me");
  return data;
}
