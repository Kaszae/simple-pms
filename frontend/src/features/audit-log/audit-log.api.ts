import { apiClient } from "../../api/client";

// API-Aufruf für das Audit-Log (Backend: modules/audit-log). Nur lesen.

export type AuditAction = "LOGIN" | "CREATE" | "UPDATE" | "DELETE";
export type AuditEntity = "BOOKING" | "RESERVATION" | "GUEST";

export interface AuditLogEntry {
  id: string;
  createdAt: string; // Zeitpunkt mit Uhrzeit (ISO)
  action: AuditAction;
  entityType: AuditEntity | null; // bei LOGIN leer
  entityId: string | null;
  user: { id: string; username: string };
  before: unknown; // Stand vorher (JSON), Aufbau je nach entityType verschieden
  after: unknown;  // Stand nachher (JSON)
}

// GET /api/audit-logs?limit=...&actions=CREATE,UPDATE,DELETE&cursor=...
// -> eine Seite des Verlaufs (nur Änderungen, ohne Anmeldungen), neueste zuerst.
// cursor = ID des letzten schon geladenen Eintrags; ohne cursor: die neuesten.
export async function getHistoryPage(limit: number, cursor?: string): Promise<AuditLogEntry[]> {
  const { data } = await apiClient.get<AuditLogEntry[]>("/audit-logs", {
    params: { limit, actions: "CREATE,UPDATE,DELETE", cursor },
  });
  return data;
}
