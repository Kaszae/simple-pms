import express from 'express';
import cors from 'cors';
import { connectDb } from './shared/db';
import { authRoutes } from './modules/auth/auth.routes';
import { guestRoutes } from './modules/guests/guest.routes';
import { bookingRoutes } from './modules/bookings/booking.routes';
import { reservationRoutes } from './modules/reservations/reservation.routes';
import { roomRoutes } from './modules/rooms/room.routes';
import { dashboardRoutes } from './modules/dashboard/dashboard.routes';
import { auditLogRoutes } from './modules/audit-log/audit-log.routes';
import { requireAuth } from './shared/auth.middleware';

const app = express();
const PORT = Number(process.env.PORT) || 3000;

// CORS: Der Browser lässt das Frontend (z. B. http://localhost:5173) nur mit dem Backend reden,
// wenn das Backend diese Adresse ausdrücklich erlaubt. Erlaubt wird nur, was in CORS_ORIGIN steht
// (mehrere Adressen mit Komma trennen). Fehlt der Eintrag, ist keine fremde Adresse erlaubt.
const allowedOrigins = (process.env.CORS_ORIGIN ?? '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);
if (allowedOrigins.length === 0) {
  console.warn('CORS_ORIGIN ist leer – das Frontend auf einer anderen Adresse wird blockiert');
}
app.use(cors({ origin: allowedOrigins }));

app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);

// Ab hier nur mit gültigem Token (requireAuth läuft vor allen Routen des Moduls)
app.use('/api/guests', requireAuth, guestRoutes);
app.use('/api/bookings', requireAuth, bookingRoutes);
app.use('/api/reservations', requireAuth, reservationRoutes);
app.use('/api/rooms', requireAuth, roomRoutes);
app.use('/api/dashboard', requireAuth, dashboardRoutes);
app.use('/api/audit-logs', requireAuth, auditLogRoutes);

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
