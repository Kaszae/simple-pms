import BackLink from "../components/BackLink";
import PageHeader from "../components/PageHeader";
import ArrivalsList from "../features/bookings/ArrivalsList";
import HotelFilter from "../features/rooms/HotelFilter";
import { hotelSearch, useHotelParam } from "../features/rooms/useHotelParam";
import { todayInBerlin } from "../utils/dates";
import { formatLongDate } from "../utils/format";

// Seite: Anreisen heute – Checkliste mit Check-in-Haken. Erreichbar über die Kachel auf der Übersicht.
export default function ArrivalsPage() {
  const [hotel, setHotel] = useHotelParam();
  const today = todayInBerlin(); // nach Mitternacht beim nächsten Neuladen automatisch der neue Tag

  return (
    <>
      <BackLink to={`/${hotelSearch(hotel)}`} label="Übersicht" />
      <PageHeader title="Anreisen heute" description={formatLongDate(today)}>
        <HotelFilter value={hotel} onChange={setHotel} />
      </PageHeader>
      <ArrivalsList date={today} hotel={hotel} />
    </>
  );
}
