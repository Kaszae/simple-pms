import { useParams } from "react-router";
import PageHeader from "../components/PageHeader";

// Seite: Buchungsdetails (/bookings/:id) – ansehen, ändern, stornieren, Check-in abhaken.
export default function BookingDetailPage() {
  const { id } = useParams();
  return <PageHeader title="Buchung" description={`Details zu Buchung ${id ?? ""} – folgt.`} />;
}
