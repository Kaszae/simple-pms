import { Router } from "express";
import {
    addReservation,
    createBooking,
    deleteBooking,
    getBooking,
    listBookings,
    updateBooking,
} from "./booking.controller";

// Wird in der server.ts unter /api/bookings eingehängt (mit requireAuth davor).
export const bookingRoutes = Router();

bookingRoutes.get("/", listBookings);                      // GET    /api/bookings?bookerId=...
bookingRoutes.get("/:id", getBooking);                     // GET    /api/bookings/:id
bookingRoutes.post("/", createBooking);                    // POST   /api/bookings
bookingRoutes.post("/:id/reservations", addReservation);   // POST   /api/bookings/:id/reservations
bookingRoutes.patch("/:id", updateBooking);                // PATCH  /api/bookings/:id
bookingRoutes.delete("/:id", deleteBooking);               // DELETE /api/bookings/:id  (ganze Buchung stornieren)
