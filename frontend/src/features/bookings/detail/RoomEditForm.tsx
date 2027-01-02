import { useId, useState } from "react";
import Input from "../../../components/Input";
import { getErrorMessage } from "../../../api/errors";
import RoomSelect from "../../rooms/RoomSelect";
import { useAvailableRooms } from "../../rooms/useAvailableRooms";
import { useRooms } from "../../rooms/useRooms";
import type { ReservationChanges } from "../../reservations/reservations.api";
import type { BookingReservation } from "../bookings.api";
import { useUpdateReservation } from "../useBookingMutations";
import FormPanel from "./FormPanel";

// Ein Zimmer der Buchung ändern: Personen oder ein anderes (freies) Zimmer.
// Der Zeitraum gilt für die ganze Buchung (alle Zimmer reisen am selben Tag an und ab) –
// den ändert man über "Zeitraum ändern".
interface Props {
  reservation: BookingReservation;
  onDone: (message: string) => void;
  onCancel: () => void;
}

export default function RoomEditForm({ reservation: r, onDone, onCancel }: Props) {
  const [persons, setPersons] = useState(String(r.guestCount));
  const [chosenRoomId, setChosenRoomId] = useState(r.roomId);
  const [formError, setFormError] = useState<string | null>(null);
  const selectId = useId();
  const update = useUpdateReservation();
  const allRooms = useRooms(); // für die maximale Belegung des bisherigen Zimmers

  // Freie Zimmer im Zeitraum der Buchung, in die die (neue) Personenzahl passt
  const personCount = Number(persons);
  const personsValid = Number.isInteger(personCount) && personCount >= 1;
  const available = useAvailableRooms(personsValid ? { from: r.arrivalDate, to: r.departureDate, persons: personCount } : null);
  const currentRoom = allRooms.data?.find((room) => room.id === r.roomId);

  // Passt das gewählte andere Zimmer nicht mehr (z. B. mehr Personen), gilt wieder das bisherige.
  // Beim Rendern abgeleitet statt in einem Effect zurückgesetzt – so gibt es keinen Zwischenstand.
  const roomId =
    chosenRoomId === r.roomId || !available.data || available.data.some((room) => room.id === chosenRoomId)
      ? chosenRoomId
      : r.roomId;

  const selectedRoom = roomId === r.roomId ? currentRoom : available.data?.find((room) => room.id === roomId);
  const newName = selectedRoom ? `${selectedRoom.hotel} ${selectedRoom.roomNumber}` : `${r.room.hotel} ${r.room.roomNumber}`;

  // Zu viele Personen für das gewählte Zimmer? Das zeigen wir sofort, nicht erst beim Speichern.
  const roomProblem =
    selectedRoom && personCount > selectedRoom.maxOccupancy
      ? `In ${newName} passen höchstens ${selectedRoom.maxOccupancy} ${selectedRoom.maxOccupancy === 1 ? "Person" : "Personen"}.`
      : null;

  function submit() {
    setFormError(null);
    if (!personsValid) return setFormError("Bitte mindestens 1 Person angeben.");
    if (roomProblem) return; // steht schon da

    // Nur schicken, was sich geändert hat
    const changes: ReservationChanges = {};
    if (personCount !== r.guestCount) changes.guestCount = personCount;
    if (roomId !== r.roomId) changes.roomId = roomId;
    if (Object.keys(changes).length === 0) return onCancel();

    update.mutate({ reservationId: r.id, changes }, { onSuccess: () => onDone(`Zimmer ${newName} gespeichert.`) });
  }

  return (
    <FormPanel
      label={`Zimmer ${r.room.hotel} ${r.room.roomNumber} ändern`}
      submitText="Speichern"
      pending={update.isPending}
      error={roomProblem ?? formError ?? (update.isError ? `Nicht gespeichert: ${getErrorMessage(update.error)}` : null)}
      onSubmit={submit}
      onCancel={onCancel}
    >
      <Input label="Personen" type="number" value={persons} min={1} max={selectedRoom?.maxOccupancy} onChange={(e) => setPersons(e.target.value)} className="w-24" />
      <div className="flex flex-col gap-1">
        <label htmlFor={selectId} className="text-sm font-medium">
          Zimmer
        </label>
        <RoomSelect
          id={selectId}
          value={roomId}
          onChange={setChosenRoomId}
          available={available.data}
          loading={available.isFetching}
          current={{ id: r.roomId, hotel: r.room.hotel, roomNumber: r.room.roomNumber, roomType: r.room.roomType }}
        />
      </div>
    </FormPanel>
  );
}
