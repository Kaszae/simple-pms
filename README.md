# Simple PMS

Property Management System für die Rezeption: Reservierungen, Gäste und Zimmer für die Hotels HPJ, HJ2 und HJaD.

- **backend/**: Node, Express, TypeScript, PostgreSQL mit Prisma
- **frontend/**: React, Vite, TypeScript

Analyse, Domänenmodell und Endpunkte stehen in der Obsidian-Notiz „Domänenmodell und Use Cases“.

## Starten

Voraussetzungen: Node.js (mind. Version 22) und eine laufende PostgreSQL-Datenbank.

**Datenbank** (mit Docker, aus dem Hauptordner)
```
docker compose up -d
```
Ohne Docker: PostgreSQL installieren und eine Datenbank `simple_pms` anlegen; Zugangsdaten in `backend/.env` unter `DATABASE_URL` anpassen.

**Backend**
```
cd backend
npm install
npm run db:migrate
npm run dev
```
`npm install` erzeugt auch den Prisma-Client. `npm run db:migrate` legt die Tabellen an (beim ersten Mal nach einem Namen fragen lassen, z. B. `init`). `npm run db:studio` öffnet eine Oberfläche im Browser, um die Daten anzusehen.
Läuft auf http://localhost:3000, Test: http://localhost:3000/api/health

**Frontend** (zweites Terminal)
```
cd frontend
npm install
npm run dev
```
Läuft auf http://localhost:5173

Die Einstellungen stehen in `backend/.env` (Vorlage: `.env.example`). Die `.env` wird nicht eingecheckt.
