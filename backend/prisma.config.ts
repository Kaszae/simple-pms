import "dotenv/config";
import { defineConfig } from "prisma/config";

// Einstellungen für die Prisma-Befehle (migrate, generate, studio).
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env["DATABASE_URL"],
  },
});
