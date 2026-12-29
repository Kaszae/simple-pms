import { Router } from "express";
import {
    createReservation,
    deleteReservation,
    getReservation,
    listReservations,
    updateReservation,
} from "./reservation.controller";

// Wird in der server.ts unter /api/reservations eingehängt (mit requireAuth davor).
export const reservationRoutes = Router();

reservationRoutes.get("/", listReservations);         // GET    /api/reservations?from=...&to=...  oder ?guestId=...
reservationRoutes.get("/:id", getReservation);        // GET    /api/reservations/:id
reservationRoutes.post("/", createReservation);       // POST   /api/reservations
reservationRoutes.patch("/:id", updateReservation);   // PATCH  /api/reservations/:id
reservationRoutes.delete("/:id", deleteReservation);  // DELETE /api/reservations/:id  (stornieren)
