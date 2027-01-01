import { Router } from "express";
import { listAuditLogs } from "./audit-log.controller";

// Wird in der server.ts unter /api/audit-logs eingehängt (mit requireAuth davor).
// Nur lesen: Einträge werden ausschließlich von den Services geschrieben (logAction).
export const auditLogRoutes = Router();

auditLogRoutes.get("/", listAuditLogs); // GET /api/audit-logs?limit=...&actions=...&cursor=...
