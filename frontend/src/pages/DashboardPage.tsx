import Alert from "../components/Alert";
import PageHeader from "../components/PageHeader";
import OutlookTable from "../features/dashboard/OutlookTable";
import SummaryTiles, { SummaryTilesSkeleton } from "../features/dashboard/SummaryTiles";
import { useDashboard } from "../features/dashboard/useDashboard";
import HotelFilter from "../features/rooms/HotelFilter";
import { hotelSearch, useHotelParam } from "../features/rooms/useHotelParam";
import { getErrorMessage } from "../api/errors";
import { formatLongDate } from "../utils/format";

// Seite: Übersicht (Startseite) – Tagesüberblick:
// Kennzahlen und Ausblick 7 Tage. Die Kacheln "Eingecheckt" und "Abreisen heute" führen per Klick
// zu ihren eigenen Seiten.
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
          <SummaryTiles summary={data.summary} showByHotel={hotel === undefined} linkSearch={hotelSearch(hotel)} />
        </div>
      )}

      {data && <OutlookTable days={data.outlook} today={data.date} />}
    </>
  );
}
