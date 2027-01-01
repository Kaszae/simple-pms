import { useState } from "react";
import Alert from "../components/Alert";
import PageHeader from "../components/PageHeader";
import ArrivalsList from "../features/dashboard/ArrivalsList";
import DeparturesList from "../features/dashboard/DeparturesList";
import OutlookTable from "../features/dashboard/OutlookTable";
import RecentChanges from "../features/dashboard/RecentChanges";
import SummaryTiles, { SummaryTilesSkeleton } from "../features/dashboard/SummaryTiles";
import { useDashboard } from "../features/dashboard/useDashboard";
import HotelFilter from "../features/rooms/HotelFilter";
import type { Hotel } from "../features/rooms/room.labels";
import { getErrorMessage } from "../api/errors";
import { formatLongDate } from "../utils/format";

// Seite: Übersicht (Startseite) – Tagesüberblick. Die Teile kommen einzeln dazu (siehe Notiz):
// 1. Kennzahlen, 2. Anreisen heute, 3. Abreisen heute, 4. Ausblick 7 Tage, 5. Zuletzt geändert.
export default function DashboardPage() {
  const [hotel, setHotel] = useState<Hotel | undefined>(undefined); // undefined = alle Hotels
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
          <SummaryTiles summary={data.summary} showByHotel={hotel === undefined} />
        </div>
      )}

      {/* Das Datum kommt vom Dashboard: Kacheln und Liste zeigen garantiert denselben Tag */}
      <ArrivalsList date={data?.date} hotel={hotel} />
      <DeparturesList date={data?.date} hotel={hotel} />
      {data && <OutlookTable days={data.outlook} today={data.date} />}
      <RecentChanges />
    </>
  );
}
