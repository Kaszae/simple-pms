import { Link } from "react-router";

// Kleiner Link zurück über der Überschrift einer Unterseite, z. B. "Zurück zur Übersicht".
export default function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="mb-2 inline-block text-sm text-muted hover:text-primary">
      Zurück zur {label}
    </Link>
  );
}
