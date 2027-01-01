import BackLink from "../components/BackLink";
import PageHeader from "../components/PageHeader";
import DeparturesList from "../features/reservations/DeparturesList";
import HotelFilter from "../features/rooms/HotelFilter";
import { hotelSearch, useHotelParam } from "../features/rooms/useHotelParam";
import { todayInBerlin } from "../utils/dates";
import { formatLongDate } from "../utils/format";

// Seite: Abreisen heute – Zimmer, die frei werden und geputzt werden müssen. Erreichbar über die Kachel.
export default function DeparturesPage() {
  const [hotel, setHotel] = useHotelParam();
  const today = todayInBerlin();

  return (
    <>
      <BackLink to={`/${hotelSearch(hotel)}`} label="Übersicht" />
      <PageHeader title="Abreisen heute" description={formatLongDate(today)}>
        <HotelFilter value={hotel} onChange={setHotel} />
      </PageHeader>
      <DeparturesList date={today} hotel={hotel} />
    </>
  );
}
