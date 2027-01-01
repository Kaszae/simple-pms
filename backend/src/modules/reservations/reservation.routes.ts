import { Router } from "express";
import {
    deleteReservation,
    getReservation,
    listReservations,
    updateReservation,
} from "./reservation.controller";

// Wird in der server.ts unter /api/reservations eingehängt (mit requireAuth davor).
// Anlegen läuft über Buchungen: POST /api/bookings bzw. POST /api/bookings/:id/reservations
export const reservationRoutes = Router();

reservationRoutes.get("/", listReservations);         // GET    /api/reservations?from=...&to=...  oder  ?departureDate=...
reservationRoutes.get("/:id", getReservation);        // GET    /api/reservations/:id
reservationRoutes.patch("/:id", updateReservation);   // PATCH  /api/reservations/:id
reservationRoutes.delete("/:id", deleteReservation);  // DELETE /api/reservations/:id  (ein Zimmer stornieren)
