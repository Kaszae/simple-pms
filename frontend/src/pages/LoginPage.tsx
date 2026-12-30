import { Navigate } from "react-router";
import LoginForm from "../features/auth/LoginForm";
import { getToken } from "../features/auth/token";

// Seite: Anmeldung
export default function LoginPage() {
  // Schon angemeldet? Dann direkt zur Startseite.
  if (getToken()) {
    return <Navigate to="/" replace />;
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-card bg-surface p-8 shadow-card ring-1 ring-border">
        <h1 className="text-2xl font-semibold">Anmelden</h1>
        <p className="mt-1 text-sm text-muted">Simple PMS</p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
