import { useRef } from "react";
import Alert from "../components/Alert";
import Button from "../components/Button";
import PageHeader from "../components/PageHeader";
import { groupRooms } from "../features/occupancy/groupRooms";
import OccupancyGrid, { LABEL_WIDTH } from "../features/occupancy/OccupancyGrid";
import { useDayWindow } from "../features/occupancy/useDayWindow";
import { useReservationsInRange } from "../features/reservations/useReservationsInRange";
import HotelFilter from "../features/rooms/HotelFilter";
import { useHotelParam } from "../features/rooms/useHotelParam";
import { useRooms } from "../features/rooms/useRooms";
import { getErrorMessage } from "../api/errors";
import { formatDayRange } from "../utils/format";

// Seite: Belegung – Zimmer × Tage, seitlich scrollbar. Beim Öffnen stehen 14 Tage ab heute im Bild.
export default function OccupancyPage() {
  const [hotel, setHotel] = useHotelParam();
  const scrollRef = useRef<HTMLDivElement>(null);
  const dayWindow = useDayWindow(scrollRef, LABEL_WIDTH);
  const rooms = useRooms(hotel);
  const reservations = useReservationsInRange(dayWindow.from, dayWindow.to, hotel);
  const error = rooms.error ?? reservations.error;

  return (
    <>
      <PageHeader title="Belegung" description={formatDayRange(dayWindow.firstVisibleDay, dayWindow.lastVisibleDay)}>
        <HotelFilter value={hotel} onChange={setHotel} />
      </PageHeader>

      {/* Navigation: eine Zeile über dem Raster */}
      <div className="mb-3 flex flex-wrap gap-2">
        <Button variant="secondary" onClick={dayWindow.goToToday}>Heute</Button>
        <Button variant="secondary" onClick={dayWindow.weekBack}>Woche zurück</Button>
        <Button variant="secondary" onClick={dayWindow.weekForward}>Woche vor</Button>
      </div>

      {error && (
        <div className="mb-4">
          <Alert>{getErrorMessage(error)}</Alert>
        </div>
      )}

      <OccupancyGrid
        groups={groupRooms(rooms.data ?? [])}
        reservations={reservations.data ?? []}
        days={dayWindow.days}
        today={dayWindow.today}
        dayWidth={dayWindow.dayWidth}
        scrollRef={scrollRef}
        onScroll={dayWindow.onScroll}
        dimmed={reservations.isPlaceholderData}
      />
    </>
  );
}
