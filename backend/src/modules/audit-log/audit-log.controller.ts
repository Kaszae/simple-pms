import type { Request, Response } from "express";
import * as auditLogService from "./audit-log.service";
import { AuditLogValidationError } from "./audit-log.service";

// GET /api/audit-logs?limit=10&actions=CREATE,UPDATE,DELETE&cursor=<id>&bookingId=<id>   (alle Parameter optional)
export async function listAuditLogs(req: Request, res: Response) {
    const query = (key: string) => (typeof req.query[key] === "string" ? (req.query[key] as string) : undefined);
    try {
        res.json(await auditLogService.listAuditLogs({
            limit: query("limit"),
            actions: query("actions"),
            cursor: query("cursor"),
            bookingId: query("bookingId"),
        }));
    } catch (error) {
        if (error instanceof AuditLogValidationError) {
            res.status(400).json({ message: error.message });
            return;
        }
        throw error; // alles andere: Express 5 macht daraus Status 500
    }
}
