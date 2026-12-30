// Speichert den JWT im Browser (localStorage), damit man nach dem Neuladen angemeldet bleibt.
// Später (Lernschritt): httpOnly-Cookie statt localStorage.

const TOKEN_KEY = "token";

export function getToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string): void {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken(): void {
  localStorage.removeItem(TOKEN_KEY);
}
