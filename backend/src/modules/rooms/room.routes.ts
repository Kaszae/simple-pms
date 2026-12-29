import { Router } from "express";
import { findAvailableRooms, listRooms } from "./room.controller";

// Wird in der server.ts unter /api/rooms eingehängt (mit requireAuth davor).
export const roomRoutes = Router();

roomRoutes.get("/", listRooms);                    // GET /api/rooms?hotel=...
roomRoutes.get("/available", findAvailableRooms);  // GET /api/rooms/available?from=...&to=...
