import { useSearchParams } from "react-router";
import { HOTELS, type Hotel } from "./room.labels";

// Hotelfilter in der Adresse merken: /arrivals?hotel=HPJ
// So nimmt ein Klick auf eine Kachel den gewählten Filter mit, und er bleibt beim Neuladen erhalten.
export function useHotelParam(): [Hotel | undefined, (hotel: Hotel | undefined) => void] {
  const [params, setParams] = useSearchParams();
  const value = params.get("hotel");
  const hotel = HOTELS.includes(value as Hotel) ? (value as Hotel) : undefined; // unbekannte Werte = alle

  function setHotel(next: Hotel | undefined) {
    // replace: kein neuer Eintrag im Browser-Verlauf bei jedem Umschalten
    setParams(next ? { hotel: next } : {}, { replace: true });
  }
  return [hotel, setHotel];
}

// "?hotel=HPJ" bzw. "" – zum Anhängen an Links
export function hotelSearch(hotel: Hotel | undefined): string {
  return hotel ? `?hotel=${hotel}` : "";
}
