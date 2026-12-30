import { useState, type FormEvent } from "react";
import { useLocation, useNavigate } from "react-router";
import { getErrorMessage } from "../../api/errors";
import Alert from "../../components/Alert";
import Button from "../../components/Button";
import Input from "../../components/Input";
import { login } from "./auth.api";
import { setToken } from "./token";

// Login-Formular: Benutzername + Passwort -> Token speichern -> weiter zur gewünschten Seite.
export default function LoginForm() {
  const navigate = useNavigate();
  const location = useLocation();
  // Wohin nach dem Login? Die ProtectedRoute hat sich die ursprüngliche Seite gemerkt.
  const from = (location.state as { from?: { pathname?: string } } | null)?.from?.pathname ?? "/";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); // Seite nicht neu laden
    setError(null);
    setLoading(true);
    try {
      const token = await login(username.trim(), password);
      setToken(token);
      navigate(from, { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      {error && <Alert>{error}</Alert>}
      <Input
        label="Benutzername"
        name="username"
        autoComplete="username"
        value={username}
        onChange={(e) => setUsername(e.target.value)}
        required
        autoFocus
      />
      <Input
        label="Passwort"
        name="password"
        type="password"
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
      />
      <Button type="submit" disabled={loading}>
        {loading ? "Anmelden …" : "Anmelden"}
      </Button>
    </form>
  );
}
