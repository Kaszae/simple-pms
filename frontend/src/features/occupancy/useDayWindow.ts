import { useCallback, useLayoutEffect, useRef, useState, type RefObject } from "react";
import { addDays, todayInBerlin } from "../../utils/dates";

// Der Tagesbereich der Belegung, seitlich "endlos" scrollbar.
// - Sichtbar sind 14 Tage (die Spaltenbreite passt sich der Fensterbreite an, mindestens 48 px).
// - Geladen ist mehr: 4 Wochen zurück, 8 Wochen voraus. Kommt man beim Scrollen näher als eine Woche
//   an einen Rand, kommen 4 Wochen dazu.
// - Alle Tage werden relativ zu heute gezählt (0 = heute, -1 = gestern, 7 = in einer Woche).

const VISIBLE_DAYS = 14;
const MIN_DAY_WIDTH = 48;
const CHUNK = 28;      // so viele Tage kommen beim Nachladen dazu
const LOAD_MARGIN = 7; // so nah (in Tagen) am Rand wird nachgeladen

export function useDayWindow(scrollRef: RefObject<HTMLDivElement | null>, labelWidth: number) {
  const today = todayInBerlin();
  const [range, setRange] = useState({ start: -CHUNK, end: 2 * CHUNK }); // [start, end) relativ zu heute
  const [containerWidth, setContainerWidth] = useState(0);
  const [firstVisible, setFirstVisible] = useState(0);
  // Der Tag am linken Rand. Bleibt stehen, wenn links Tage dazukommen oder sich die Breite ändert.
  const anchor = useRef(0);

  const dayWidth = containerWidth === 0 ? 0 : Math.max(MIN_DAY_WIDTH, Math.floor((containerWidth - labelWidth) / VISIBLE_DAYS));
  const visibleCount = dayWidth === 0 ? VISIBLE_DAYS : Math.max(1, Math.floor((containerWidth - labelWidth) / dayWidth));

  // Breite des Scrollbereichs messen (auch wenn sich das Fenster ändert)
  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element) return;
    const observer = new ResizeObserver(() => setContainerWidth(element.clientWidth));
    observer.observe(element);
    setContainerWidth(element.clientWidth);
    return () => observer.disconnect();
  }, [scrollRef]);

  // Scrollposition so setzen, dass der Anker-Tag links steht: beim Start (Anker = heute),
  // wenn links Tage dazugekommen sind und wenn sich die Spaltenbreite ändert.
  useLayoutEffect(() => {
    const element = scrollRef.current;
    if (!element || dayWidth === 0) return;
    element.scrollLeft = (anchor.current - range.start) * dayWidth;
  }, [scrollRef, dayWidth, range.start]);

  const onScroll = useCallback(() => {
    const element = scrollRef.current;
    if (!element || dayWidth === 0) return;
    const position = element.scrollLeft / dayWidth; // in Tagen ab dem ersten geladenen Tag
    const first = range.start + Math.round(position);
    anchor.current = first;
    setFirstVisible(first);

    // Nah am rechten Rand: 4 Wochen anhängen. Nah am linken Rand: 4 Wochen davor einfügen.
    // Der Vergleich mit dem alten Wert verhindert doppeltes Nachladen bei schnellen Scroll-Ereignissen.
    if (position + visibleCount > range.end - range.start - LOAD_MARGIN) {
      setRange((r) => (r.end === range.end ? { ...r, end: r.end + CHUNK } : r));
    }
    if (position < LOAD_MARGIN) {
      setRange((r) => (r.start === range.start ? { ...r, start: r.start - CHUNK } : r));
    }
  }, [scrollRef, dayWidth, range, visibleCount]);

  // Zu einem Tag scrollen (relativ zu heute). Kurze Wege weich, weite Sprünge (z. B. "Heute" nach
  // langem Scrollen) sofort – weiches Scrollen über Monate dauert sonst zu lange.
  const scrollToDay = useCallback(
    (offset: number) => {
      const distance = Math.abs(offset - firstVisible);
      scrollRef.current?.scrollTo({ left: (offset - range.start) * dayWidth, behavior: distance <= 28 ? "smooth" : "instant" });
    },
    [scrollRef, range.start, dayWidth, firstVisible],
  );

  const days = Array.from({ length: range.end - range.start }, (_, i) => addDays(today, range.start + i));

  return {
    today,
    days,                                    // alle geladenen Tage, "JJJJ-MM-TT"
    from: days[0],                           // erster geladener Tag
    to: addDays(today, range.end),           // erster Tag NACH dem geladenen Bereich (halboffen)
    dayWidth,
    firstVisibleDay: addDays(today, firstVisible),
    lastVisibleDay: addDays(today, firstVisible + visibleCount - 1),
    onScroll,
    goToToday: () => scrollToDay(0),
    weekBack: () => scrollToDay(firstVisible - 7),
    weekForward: () => scrollToDay(firstVisible + 7),
  };
}
