import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { formatShortDay } from "../../utils/format";
import type { DayFigures } from "./dashboard.api";

// Diagramm zum Ausblick: X = Tage, Y = Auslastung in % (0–100).
// Von Hand als SVG gezeichnet (keine Diagramm-Bibliothek nötig für eine Linie mit 7 Punkten).
// Jeder Tag ist auch per Tastatur (Tab) erreichbar und hat eine Beschreibung für Screenreader.

const HEIGHT = 220;
const PAD = { top: 20, right: 16, bottom: 32, left: 44 }; // Platz für Achsenbeschriftungen
const Y_TICKS = [0, 25, 50, 75, 100];

// Breite des Containers messen, damit das Diagramm die Karte ausfüllt und Texte nicht verzerrt werden
function useWidth(ref: RefObject<HTMLDivElement | null>): number {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return width;
}

export default function OutlookChart({ days, today }: { days: DayFigures[]; today: string }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const width = useWidth(containerRef);
  const [active, setActive] = useState<number | null>(null); // Tag unter der Maus bzw. mit Tastaturfokus

  const plotWidth = Math.max(width - PAD.left - PAD.right, 0);
  const plotHeight = HEIGHT - PAD.top - PAD.bottom;
  const slot = days.length > 0 ? plotWidth / days.length : 0; // jeder Tag bekommt eine gleich breite Spalte
  const x = (i: number) => PAD.left + slot * (i + 0.5); // Punkt in der Mitte der Spalte
  const y = (percent: number) => PAD.top + plotHeight * (1 - Math.min(Math.max(percent, 0), 100) / 100);

  const line = days.map((d, i) => `${i === 0 ? "M" : "L"}${x(i)},${y(d.occupancyPercent)}`).join(" ");
  const area = days.length > 0 ? `${line} L${x(days.length - 1)},${y(0)} L${x(0)},${y(0)} Z` : "";

  // Nur den höchsten Wert direkt beschriften (nicht jeden Punkt)
  const peak = days.reduce((best, d, i) => (d.occupancyPercent > days[best].occupancyPercent ? i : best), 0);
  const showPeak = days.length > 0 && days[peak].occupancyPercent > 0;
  const todayIndex = days.findIndex((d) => d.date === today);
  const activeDay = active !== null ? days[active] : undefined;

  return (
    <div ref={containerRef} className="relative">
      {width > 0 && (
        <svg width={width} height={HEIGHT} role="img" aria-label="Auslastung der nächsten 7 Tage in Prozent">
          {/* Heute: heller Streifen wie die Zeile in der Tabelle */}
          {todayIndex >= 0 && (
            <rect x={PAD.left + slot * todayIndex} y={PAD.top} width={slot} height={plotHeight} className="fill-today" />
          )}

          {/* Gitterlinien und Y-Achse (0 %, 25 %, … 100 %) */}
          {Y_TICKS.map((tick) => (
            <g key={tick}>
              <line x1={PAD.left} x2={PAD.left + plotWidth} y1={y(tick)} y2={y(tick)} className="stroke-border" strokeWidth={1} />
              <text x={PAD.left - 8} y={y(tick)} dy="0.32em" textAnchor="end" className="fill-muted text-xs tabular-nums">
                {tick} %
              </text>
            </g>
          ))}

          {/* X-Achse: Tage */}
          {days.map((d, i) => (
            <text
              key={d.date}
              x={x(i)}
              y={HEIGHT - 10}
              textAnchor="middle"
              className={`text-xs ${i === todayIndex ? "fill-foreground font-semibold" : "fill-muted"}`}
            >
              {i === todayIndex ? "Heute" : formatShortDay(d.date)}
            </text>
          ))}

          {/* Fläche (leichte Tönung) und Linie */}
          <path d={area} className="fill-chart" fillOpacity={0.1} />
          <path d={line} className="stroke-chart" fill="none" strokeWidth={2} strokeLinejoin="round" strokeLinecap="round" />

          {/* Senkrechte Hilfslinie am Tag unter der Maus */}
          {active !== null && (
            <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={PAD.top + plotHeight} className="stroke-muted" strokeWidth={1} />
          )}

          {/* Punkte mit weißem Ring, damit sie sich von Linie und Gitter abheben */}
          {days.map((d, i) => (
            <circle
              key={d.date}
              cx={x(i)}
              cy={y(d.occupancyPercent)}
              r={active === i ? 5 : 4}
              className="fill-chart stroke-surface"
              strokeWidth={2}
            />
          ))}

          {/* Höchster Wert als einzige direkte Beschriftung */}
          {showPeak && (
            <text x={x(peak)} y={y(days[peak].occupancyPercent) - 10} textAnchor="middle" className="fill-foreground text-xs font-semibold tabular-nums">
              {days[peak].occupancyPercent} %
            </text>
          )}

          {/* Unsichtbare Trefferflächen: ganze Spalte pro Tag, auch per Tastatur (Tab) erreichbar */}
          {days.map((d, i) => (
            <rect
              key={d.date}
              x={PAD.left + slot * i}
              y={PAD.top}
              width={slot}
              height={plotHeight}
              fill="transparent"
              tabIndex={0}
              aria-label={`${formatShortDay(d.date)}: ${d.occupancyPercent} % belegt, ${d.inHouse.rooms} Zimmer`}
              className="outline-none"
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
            />
          ))}
        </svg>
      )}

      {/* Tooltip: Wert zuerst, darunter Tag und Zimmer */}
      {activeDay && active !== null && (
        <div
          role="tooltip"
          className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-control border border-border bg-surface px-3 py-2 text-sm shadow-card"
          style={{ left: x(active), top: y(activeDay.occupancyPercent) - 12 }}
        >
          <div className="flex items-center gap-2">
            <span className="h-0.5 w-3 rounded-full bg-chart" aria-hidden="true" />
            <span className="font-semibold tabular-nums">{activeDay.occupancyPercent} %</span>
          </div>
          <div className="text-xs text-muted">{formatShortDay(activeDay.date)}</div>
          <div className="text-xs text-muted">{activeDay.inHouse.rooms} Zimmer belegt</div>
        </div>
      )}
    </div>
  );
}
