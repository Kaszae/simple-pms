import { Router } from "express";
import { getDashboard } from "./dashboard.controller";

// Wird in der server.ts unter /api/dashboard eingehängt (mit requireAuth davor).
export const dashboardRoutes = Router();

dashboardRoutes.get("/", getDashboard); // GET /api/dashboard?date=...&hotel=...
