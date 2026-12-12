# Simple PMS

Property Management System für die Rezeption: Reservierungen, Gäste und Zimmer für die Hotels HPJ, HJ2 und HJaD.

- **backend/**: Node, Express, TypeScript, Mongoose
- **frontend/**: React, Vite, TypeScript

Analyse, Domänenmodell und Endpunkte stehen in der Obsidian-Notiz „Domänenmodell und Use Cases“.

## Starten

Voraussetzungen: Node.js (mind. Version 22) und eine laufende MongoDB.

**Backend**
```
cd backend
npm install
npm run dev
```
Läuft auf http://localhost:3000, Test: http://localhost:3000/api/health

**Frontend** (zweites Terminal)
```
cd frontend
npm install
npm run dev
```
Läuft auf http://localhost:5173

Die Einstellungen stehen in `backend/.env` (Vorlage: `.env.example`). Die `.env` wird nicht eingecheckt.
