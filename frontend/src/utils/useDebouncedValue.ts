import { useEffect, useState } from "react";

// Gibt einen Wert erst weiter, wenn er sich eine Weile (delay in ms) nicht mehr geändert hat.
// Beispiel Gastsuche: erst suchen, wenn man kurz aufhört zu tippen – nicht bei jedem Buchstaben.
export function useDebouncedValue<T>(value: T, delay: number): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer); // neuer Wert vor Ablauf: alten Timer verwerfen
  }, [value, delay]);
  return debounced;
}
