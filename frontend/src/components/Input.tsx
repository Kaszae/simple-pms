import { useId, type InputHTMLAttributes } from "react";

// Wiederverwendbares Eingabefeld mit Beschriftung und optionaler Fehlermeldung.
interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

export default function Input({ label, error, id, className = "", ...props }: InputProps) {
  const generatedId = useId(); // verbindet Beschriftung und Feld (wichtig für Screenreader und Klick aufs Label)
  const inputId = id ?? generatedId;

  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={error ? true : undefined}
        className={`rounded-control border border-border bg-surface px-3 py-2 text-sm placeholder:text-muted aria-invalid:border-danger ${className}`}
        {...props}
      />
      {error && <p className="text-sm text-danger">{error}</p>}
    </div>
  );
}
