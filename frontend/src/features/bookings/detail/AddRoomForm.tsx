import { useId, useState } from "react";
import Input from "../../../components/Input";
import { getErrorMessage } from "../../../api/errors";
import { formatShortDay } from "../../../utils/format";
import RoomSelect from "../../rooms/RoomSelect";
import { useAvailableRooms } from "../../rooms/useAvailableRooms";
import type { Booking } from "../bookings.api";
import { useAddReservation } from "../useBookingMutations";
import FormPanel from "./FormPanel";

// Ein weiteres Zimmer zur Buchung hinzufügen. Der Zeitraum ist der der Buchung (alle Zimmer reisen
// am selben Tag an und ab). Man wählt Personen und ein Zimmer, angeboten werden nur passende freie.
interface Props {
  booking: Booking;
  onDone: (message: string) => void;
  onCancel: () => void;
}

export default function AddRoomForm({ booking, onDone, onCancel }: Props) {
  const arrival = booking.arrivalDate ?? booking.reservations[0].arrivalDate;
  const departure = booking.departureDate ?? booking.reservations[0].departureDate;
  const [persons, setPersons] = useState("2");
  const [chosenRoomId, setChosenRoomId] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const selectId = useId();
  const add = useAddReservation(booking.id);

  const personCount = Number(persons);
  const personsValid = Number.isInteger(personCount) && personCount >= 1;
  const available = useAvailableRooms(personsValid ? { from: arrival, to: departure, persons: personCount } : null);

  // Passt das gewählte Zimmer nicht mehr (mehr Personen), ist nichts gewählt.
  // Beim Rendern abgeleitet statt in einem Effect zurückgesetzt.
  const selectedRoom = available.data?.find((room) => room.id === chosenRoomId);
  const roomId = selectedRoom ? chosenRoomId : "";

  function submit() {
    setFormError(null);
    if (!personsValid) return setFormError("Bitte mindestens 1 Person angeben.");
    if (!selectedRoom) return setFormError("Bitte ein freies Zimmer wählen.");
    add.mutate(
      { roomId, arrivalDate: arrival, departureDate: departure, guestCount: personCount },
      { onSuccess: () => onDone(`Zimmer ${selectedRoom.hotel} ${selectedRoom.roomNumber} hinzugefügt.`) },
    );
  }

  return (
    <FormPanel
      label="Zimmer hinzufügen"
      submitText="Hinzufügen"
      pending={add.isPending}
      error={formError ?? (add.isError ? `Nicht hinzugefügt: ${getErrorMessage(add.error)}` : null)}
      onSubmit={submit}
      onCancel={onCancel}
    >
      <p className="w-full text-sm text-muted">
        Vom {formatShortDay(arrival)} bis {formatShortDay(departure)}, wie die übrigen Zimmer.
      </p>
      <Input label="Personen" type="number" value={persons} min={1} onChange={(e) => setPersons(e.target.value)} className="w-24" />
      <div className="flex flex-col gap-1">
        <label htmlFor={selectId} className="text-sm font-medium">
          Zimmer
        </label>
        <RoomSelect id={selectId} value={roomId} onChange={setChosenRoomId} available={available.data} loading={available.isFetching} />
      </div>
    </FormPanel>
  );
}
