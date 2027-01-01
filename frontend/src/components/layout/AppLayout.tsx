import { useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { getCurrentUser } from "../../features/auth/auth.api";
import { clearToken } from "../../features/auth/token";
import Button from "../Button";
import { buttonClasses } from "../buttonStyles";

// Die Tabs der Anwendung. Reihenfolge = Reihenfolge in der Kopfzeile.
// "end" bei der Übersicht: nur aktiv bei genau "/", nicht bei jeder Unterseite.
const tabs = [
  { to: "/", label: "Übersicht", end: true },
  { to: "/occupancy", label: "Belegung" },
  { to: "/bookings", label: "Buchungen" },
  { to: "/availability", label: "Verfügbarkeit" },
  { to: "/guests", label: "Gäste" },
];

// Aktiver Tab: Hauptfarbe mit Linie darunter, sonst gedämpft
function tabClasses({ isActive }: { isActive: boolean }) {
  const base = "flex h-full items-center whitespace-nowrap border-b-2 px-1 text-sm font-medium transition-colors";
  return isActive
    ? `${base} border-primary text-primary`
    : `${base} border-transparent text-muted hover:text-foreground`;
}

// Gemeinsamer Rahmen aller geschützten Seiten: Kopfzeile oben, darunter die jeweilige Seite (Outlet).
export default function AppLayout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Beim Öffnen einmal prüfen, ob der Token noch gilt (GET /auth/me).
  // Ist er ungültig, leitet der axios-Client zum Login um.
  // Das Layout bleibt beim Tab-Wechsel bestehen, deshalb läuft das nur einmal.
  useEffect(() => {
    getCurrentUser().catch(() => { /* 401 behandelt der axios-Client */ });
  }, []);

  function handleLogout() {
    clearToken();
    queryClient.clear(); // zwischengespeicherte Daten löschen, damit nach dem Abmelden nichts davon übrig bleibt
    navigate("/login", { replace: true });
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-14 max-w-7xl items-center gap-4 px-6 lg:gap-8">
          {/* Name der Anwendung (kein Tab) */}
          <Link to="/" className="shrink-0 whitespace-nowrap text-base font-semibold text-foreground">
            Simple PMS
          </Link>

          {/* Tabs */}
          {/* min-w-0 + overflow-x-auto: bei schmalem Fenster lassen sich die Tabs seitlich scrollen */}
          <nav aria-label="Hauptnavigation" className="flex h-full min-w-0 flex-1 items-center gap-5 overflow-x-auto">
            {tabs.map((tab) => (
              <NavLink key={tab.to} to={tab.to} end={tab.end} className={tabClasses}>
                {tab.label}
              </NavLink>
            ))}
          </nav>

          {/* Rechts: Aktion und Abmelden (keine Tabs) */}
          <div className="flex shrink-0 items-center gap-3">
            <Link to="/bookings/new" className={buttonClasses("primary", "whitespace-nowrap")}>
              + Neue Buchung
            </Link>
            <Button variant="secondary" onClick={handleLogout}>
              Abmelden
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl p-6">
        <Outlet />
      </main>
    </div>
  );
}
