import type { ReactNode } from "react";

// Meldung über einem Formular, z. B. "Ungültige Anmeldedaten".
type Tone = "danger" | "success" | "info";

const tones: Record<Tone, string> = {
  danger: "bg-danger-soft text-danger",
  success: "bg-success-soft text-success",
  info: "bg-info-soft text-info",
};

export default function Alert({ tone = "danger", children }: { tone?: Tone; children: ReactNode }) {
  return (
    <div role="alert" className={`rounded-control px-3 py-2 text-sm ${tones[tone]}`}>
      {children}
    </div>
  );
}
