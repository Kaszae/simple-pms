import { Link } from "react-router";

// Kleiner Link zurück, z. B. "← Übersicht" über der Überschrift einer Unterseite.
export default function BackLink({ to, label }: { to: string; label: string }) {
  return (
    <Link to={to} className="mb-2 inline-block text-sm text-muted hover:text-primary">
      ← {label}
    </Link>
  );
}
