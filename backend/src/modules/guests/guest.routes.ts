import { Router } from "express";
import { createGuest, searchGuests, updateGuest } from "./guest.controller";

// Wird in der server.ts unter /api/guests eingehängt (mit requireAuth davor).
export const guestRoutes = Router();

guestRoutes.get("/", searchGuests);     // GET   /api/guests?search=...
guestRoutes.post("/", createGuest);     // POST  /api/guests
guestRoutes.patch("/:id", updateGuest); // PATCH /api/guests/:id
