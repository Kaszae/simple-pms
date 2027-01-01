import { HOTELS, type Hotel } from "./room.labels";

// Umschalter Alle / HPJ / HJ2 / HJaD. "Alle" ist undefined (kein Filter).
// Wiederverwendbar, z. B. später für Belegung und Verfügbarkeit.
const options: { value: Hotel | undefined; label: string }[] = [
  { value: undefined, label: "Alle" },
  ...HOTELS.map((hotel) => ({ value: hotel, label: hotel })),
];

export default function HotelFilter({ value, onChange }: { value: Hotel | undefined; onChange: (hotel: Hotel | undefined) => void }) {
  return (
    <div role="group" aria-label="Hotel" className="inline-flex shrink-0 gap-0.5 rounded-control bg-surface p-0.5 ring-1 ring-border">
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(option.value)}
            className={`rounded-control px-3 py-1.5 text-sm font-medium transition-colors ${
              active ? "bg-primary text-primary-foreground" : "text-muted hover:bg-surface-muted hover:text-foreground"
            }`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
