import Alert from "../components/Alert";
import PageHeader from "../components/PageHeader";
import OccupancyOutlook from "../features/dashboard/OccupancyOutlook";
import SummaryTiles, { SummaryTilesSkeleton } from "../features/dashboard/SummaryTiles";
import { useDashboard } from "../features/dashboard/useDashboard";
import HotelFilter from "../features/rooms/HotelFilter";
import { hotelSearch, useHotelParam } from "../features/rooms/useHotelParam";
import { getErrorMessage } from "../api/errors";
import { formatLongDate } from "../utils/format";

// Seite: Übersicht (Startseite) – Tagesüberblick:
// Check-in-Karte (Hauptsache) und Abreisen mit Links zu ihren Listen, übrige Zahlen für heute Nacht,
// Auslastung der nächsten 7 Tage (Diagramm).
export default function DashboardPage() {
  const [hotel, setHotel] = useHotelParam(); // undefined = alle Hotels; steht in der Adresse (?hotel=HPJ)
  const { data, isPending, isError, error, isPlaceholderData } = useDashboard(hotel);

  return (
    <>
      <PageHeader title="Übersicht" description={data ? formatLongDate(data.date) : undefined}>
        <HotelFilter value={hotel} onChange={setHotel} />
      </PageHeader>

      {isError && (
        <div className="mb-4">
          <Alert>{getErrorMessage(error)}</Alert>
        </div>
      )}

      {isPending && <SummaryTilesSkeleton />}

      {data && (
        // Beim Umschalten des Hotels: alte Zahlen leicht ausgegraut, bis die neuen da sind
        <div className={isPlaceholderData ? "opacity-60 transition-opacity" : "transition-opacity"}>
          <SummaryTiles summary={data.summary} date={data.date} hotel={hotel} linkSearch={hotelSearch(hotel)} />
        </div>
      )}

      {data && <OccupancyOutlook days={data.outlook} today={data.date} />}
    </>
  );
}
