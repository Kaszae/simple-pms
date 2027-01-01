import type { Request, Response } from "express";
import * as dashboardService from "./dashboard.service";
import { DashboardValidationError } from "./dashboard.service";

// GET /api/dashboard?date=2027-06-01&hotel=HPJ   (beide Parameter optional)
export async function getDashboard(req: Request, res: Response) {
    const query = (key: string) => (typeof req.query[key] === "string" ? (req.query[key] as string) : undefined);
    try {
        res.json(await dashboardService.getDashboard({ date: query("date"), hotel: query("hotel") }));
    } catch (error) {
        if (error instanceof DashboardValidationError) {
            res.status(400).json({ message: error.message });
            return;
        }
        throw error; // alles andere: Express 5 macht daraus Status 500
    }
}
