import axios from "axios";
import { clearToken, getToken } from "../features/auth/token";

// Zentraler HTTP-Client für alle Anfragen ans Backend.
// Basisadresse aus der .env (VITE_API_URL), sonst die lokale Adresse.
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? "http://localhost:3000/api",
});

// Vor jeder Anfrage: Token automatisch mitschicken (Authorization: Bearer <token>)
apiClient.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Nach jeder Antwort: Bei 401 (Token fehlt, ungültig oder abgelaufen) abmelden und zum Login.
// Ausnahme: der Login selbst – dort heißt 401 nur "falsches Passwort" und wird im Formular angezeigt.
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLoginRequest = error?.config?.url === "/auth/login";
    if (axios.isAxiosError(error) && error.response?.status === 401 && !isLoginRequest) {
      clearToken();
      if (window.location.pathname !== "/login") {
        window.location.assign("/login");
      }
    }
    return Promise.reject(error);
  },
);
