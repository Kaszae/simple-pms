import { useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router";
import { getCurrentUser } from "../../features/auth/auth.api";
import { clearToken } from "../../features/auth/token";
import Button from "../Button";
import { buttonClasses } from "../buttonStyles";
import type { LayoutContext } from "./useNotice";

// Die Bereiche der Anwendung ("Tabs"). Reihenfolge = Reihenfolge in der Seitenleiste.
// "end" bei der Übersicht: nur aktiv bei genau "/", nicht bei jeder Unterseite.
const navItems = [
  { to: "/", label: "Übersicht", end: true },
  { to: "/occupancy", label: "Belegung" },
  { to: "/bookings", label: "Buchungen" },
  { to: "/availability", label: "Verfügbarkeit" },
  { to: "/guests", label: "Gäste" },
  { to: "/history", label: "Verlauf" },
];

// Aktiver Eintrag: heller Hintergrund in der Hauptfarbe, sonst gedämpft
function navLinkClasses({ isActive }: { isActive: boolean }) {
  const base = "flex items-center rounded-control px-3 py-2 text-sm font-medium transition-colors";
  return isActive
    ? `${base} bg-primary-soft text-primary`
    : `${base} text-muted hover:bg-surface-muted hover:text-foreground`;
}

// Gemeinsamer Rahmen aller geschützten Seiten: Seitenleiste links, rechts daneben die jeweilige Seite (Outlet).
export default function AppLayout() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Beim Öffnen einmal prüfen, ob der Token noch gilt (GET /auth/me).
  // Ist er ungültig, leitet der axios-Client zum Login um.
  // Das Layout bleibt beim Seitenwechsel bestehen, deshalb läuft das nur einmal.
  useEffect(() => {
    getCurrentUser().catch(() => { /* 401 behandelt der axios-Client */ });
  }, []);

  // Kurze Meldung für alle Seiten (z. B. "Buchung storniert"), verschwindet nach 6 Sekunden
  const [notice, setNotice] = useState<string | null>(null);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 6000);
    return () => clearTimeout(timer);
  }, [notice]);
  const outletContext: LayoutContext = { showNotice: setNotice };

  function handleLogout() {
    clearToken();
    queryClient.clear(); // zwischengespeicherte Daten löschen, damit nach dem Abmelden nichts davon übrig bleibt
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex min-h-screen">
      {/* Seitenleiste: sticky + h-screen, damit sie beim Scrollen der Seite stehen bleibt */}
      <aside className="sticky top-0 flex h-screen w-56 shrink-0 flex-col gap-6 border-r border-border bg-surface px-3 py-5">
        {/* Name der Anwendung (kein Navigationspunkt) */}
        <Link to="/" className="px-3 text-base font-semibold text-foreground">
          Simple PMS
        </Link>

        <Link to="/bookings/new" className={buttonClasses("primary", "w-full")}>
          + Neue Buchung
        </Link>

        <nav aria-label="Hauptnavigation" className="flex flex-col gap-1">
          {navItems.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navLinkClasses}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* mt-auto schiebt Abmelden ganz nach unten */}
        <Button variant="secondary" onClick={handleLogout} className="mt-auto w-full">
          Abmelden
        </Button>
      </aside>

      {/* min-w-0: der Inhalt darf schmaler werden als breite Tabellen (die scrollen dann selbst) */}
      <main className="min-w-0 flex-1">
        <div className="mx-auto max-w-7xl p-6">
          {notice && (
            <div role="status" className="mb-4 flex items-center justify-between gap-4 rounded-control bg-success-soft px-4 py-3 text-sm text-success">
              <span>{notice}</span>
              <button type="button" onClick={() => setNotice(null)} className="font-medium hover:underline">
                Schließen
              </button>
            </div>
          )}
          <Outlet context={outletContext} />
        </div>
      </main>
    </div>
  );
}
