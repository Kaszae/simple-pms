import { Router } from "express";
import { requireAuth } from "../../shared/auth.middleware";
import { getCurrentUser, loginUser } from "./auth.controller";

// Routes: welche Adresse und Methode zu welchem Controller gehört.
// In der server.ts wird das unter /api/auth eingehängt, daraus wird POST /api/auth/login.
export const authRoutes = Router();

authRoutes.post("/login", loginUser);
authRoutes.get("/me", requireAuth, getCurrentUser); // geschützt: nur mit gültigem Token
