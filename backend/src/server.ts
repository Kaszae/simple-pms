import express from 'express';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Später kommen hier dazu:
// - Datenbankverbindung (src/shared)
// - CORS, nur für die Adresse des Frontends
// - die Routen der Module, z. B. app.use('/api/reservations', reservationRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.listen(PORT, () => {
  console.log(`Backend läuft auf http://localhost:${PORT}`);
});
