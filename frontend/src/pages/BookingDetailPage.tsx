import { useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import { useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router";
import Alert from "../components/Alert";
import { useNotice } from "../components/layout/useNotice";
import { getErrorMessage } from "../api/errors";
import { bookingKeys } from "../features/bookings/bookingKeys";
import BookerCard from "../features/bookings/detail/BookerCard";
import BookingHistory from "../features/bookings/detail/BookingHistory";
import CancelBooking from "../features/bookings/detail/CancelBooking";
import NotesCard from "../features/bookings/detail/NotesCard";
import RoomList from "../features/bookings/detail/RoomList";
import StayHeader from "../features/bookings/detail/StayHeader";
import { useBooking } from "../features/bookings/useBooking";

// Seite: Buchungsdetails (/bookings/:id) – ansehen, einchecken, Bemerkung ändern, Zimmer ändern und
// hinzufügen, Zeitraum ändern, Bucher wechseln, stornieren. Dazu der Verlauf dieser Buchung.
export default function BookingDetailPage() {
  const { id = "" } = useParams();
  const [gone, setGone] = useState(false); // storniert: nicht mehr nachladen (sonst kurz "nicht gefunden")
  const { data: booking, isPending, error } = useBooking(id, !gone);
  const showNotice = useNotice();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();

  // Zurück dorthin, woher man kam. Kam man direkt über die Adresse, gibt es kein "vorher" -> Buchungen.
  const goBack = () => (location.key !== "default" ? navigate(-1) : navigate("/bookings"));

  // Buchung storniert (ganz oder letztes Zimmer): Meldung, zurück, aus dem Cache entfernen
  function handleGone(message: string) {
    setGone(true);
    showNotice(message);
    goBack();
    queryClient.removeQueries({ queryKey: bookingKeys.detail(id), exact: true });
  }

  const back = (
    <button type="button" onClick={goBack} className="mb-2 inline-block text-sm text-muted hover:text-primary">
      Zurück
    </button>
  );

  // Gibt es nicht (mehr), z. B. weil sie storniert wurde
  if (axios.isAxiosError(error) && error.response?.status === 404) {
    return (
      <>
        {back}
        <h1 className="text-2xl font-semibold">Buchung nicht gefunden</h1>
        <p className="mt-2 text-muted">Diese Buchung gibt es nicht mehr. Vielleicht wurde sie storniert, das steht dann im Verlauf.</p>
        <Link to="/history" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">
          Verlauf öffnen
        </Link>
      </>
    );
  }

  if (error) {
    return (
      <>
        {back}
        <Alert>{getErrorMessage(error)}</Alert>
      </>
    );
  }

  if (isPending || !booking) {
    return (
      <div aria-busy="true" aria-label="Buchung wird geladen">
        {back}
        <div className="h-24 w-96 animate-pulse rounded-card bg-surface-muted" />
        <div className="mt-6 h-48 animate-pulse rounded-card border border-border bg-surface-muted" />
      </div>
    );
  }

  return (
    <>
      {back}
      <StayHeader booking={booking} />
      <div className="grid gap-4 md:grid-cols-3">
        <div className="flex flex-col gap-4 md:col-span-2">
          <RoomList booking={booking} onNotice={showNotice} onBookingGone={handleGone} />
          <BookingHistory bookingId={booking.id} />
        </div>
        <div className="flex flex-col gap-4">
          <BookerCard booking={booking} onNotice={showNotice} />
          <NotesCard booking={booking} />
        </div>
      </div>
      <CancelBooking booking={booking} onGone={handleGone} />
    </>
  );
}
