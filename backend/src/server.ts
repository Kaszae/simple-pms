import express from 'express';
import { connectDb } from './shared/db';
import { authRoutes } from './modules/auth/auth.routes';
import { guestRoutes } from './modules/guests/guest.routes';
import { reservationRoutes } from './modules/reservations/reservation.routes';
import { roomRoutes } from './modules/rooms/room.routes';
import { requireAuth } from './shared/auth.middleware';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Später kommen hier dazu:
// - CORS, nur für die Adresse des Frontends
// - weitere Routen, z. B. app.use('/api/reservations', reservationRoutes)

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);

// Ab hier nur mit gültigem Token (requireAuth läuft vor allen Routen des Moduls)
app.use('/api/guests', requireAuth, guestRoutes);
app.use('/api/reservations', requireAuth, reservationRoutes);
app.use('/api/rooms', requireAuth, roomRoutes);

// Erst die Datenbank verbinden, dann den Server starten
async function start() {
  await connectDb();
  app.listen(PORT, () => {
    console.log(`Backend läuft auf http://localhost:${PORT}`);
  });
}

start().catch((error) => {
  console.error('Start fehlgeschlagen:', error);
  process.exit(1);
});
