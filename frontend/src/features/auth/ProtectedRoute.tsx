import { Navigate, Outlet, useLocation } from "react-router";
import { getToken } from "./token";

// Schützt alle Seiten, die im Router als "children" darunter hängen.
// Ohne Token -> weiter zum Login. Mit Token -> die eigentliche Seite (Outlet) anzeigen.
// Ob der Token noch gültig ist, prüft später GET /api/auth/me bzw. jede Anfrage (401).
export default function ProtectedRoute() {
  const location = useLocation();

  if (!getToken()) {
    // "from" merken, damit man nach dem Login dorthin zurückkommt
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
