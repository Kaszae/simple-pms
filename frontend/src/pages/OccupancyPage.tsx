import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import Button from "../components/Button";
import { getCurrentUser } from "../features/auth/auth.api";
import { clearToken } from "../features/auth/token";

// Seite: Belegungsübersicht (Startseite). Kalender folgt (features/reservations).
export default function OccupancyPage() {
  const navigate = useNavigate();
  const [username, setUsername] = useState<string | null>(null);

  // Beim Öffnen fragen: Wer bin ich? Ist der Token ungültig, leitet der axios-Client zum Login um.
  useEffect(() => {
    let ignore = false; // verhindert Updates, wenn die Seite schon wieder verlassen wurde
    getCurrentUser()
      .then((user) => { if (!ignore) setUsername(user.username); })
      .catch(() => { /* 401 behandelt der axios-Client */ });
    return () => { ignore = true; };
  }, []);

  function handleLogout() {
    clearToken();
    navigate("/login", { replace: true });
  }

  return (
    <main className="p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Belegungsübersicht</h1>
        <div className="flex items-center gap-3">
          {username && <span className="text-sm text-muted">Angemeldet als {username}</span>}
          <Button variant="secondary" onClick={handleLogout}>Abmelden</Button>
        </div>
      </header>
      <p className="mt-2 text-sm text-muted">Kalender folgt.</p>
    </main>
  );
}
