import { createBrowserRouter, Navigate } from "react-router";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./features/auth/ProtectedRoute";
import AvailabilityPage from "./pages/AvailabilityPage";
import BookingDetailPage from "./pages/BookingDetailPage";
import BookingFormPage from "./pages/BookingFormPage";
import BookingsPage from "./pages/BookingsPage";
import DashboardPage from "./pages/DashboardPage";
import GuestsPage from "./pages/GuestsPage";
import LoginPage from "./pages/LoginPage";
import OccupancyPage from "./pages/OccupancyPage";

// Alle Seiten der App an einer Stelle.
export const router = createBrowserRouter([
  // Öffentlich
  { path: "/login", element: <LoginPage /> },

  // Geschützt: erst ProtectedRoute (Token da?), dann AppLayout (Kopfzeile mit Tabs), dann die Seite
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <AppLayout />,
        children: [
          { path: "/", element: <DashboardPage /> },                    // Tab Übersicht
          { path: "/occupancy", element: <OccupancyPage /> },           // Tab Belegung
          { path: "/bookings", element: <BookingsPage /> },             // Tab Buchungen
          { path: "/bookings/new", element: <BookingFormPage /> },      // Button "+ Neue Buchung"
          { path: "/bookings/:id", element: <BookingDetailPage /> },    // Buchungsdetails
          { path: "/availability", element: <AvailabilityPage /> },     // Tab Verfügbarkeit
          { path: "/guests", element: <GuestsPage /> },                 // Tab Gäste
        ],
      },
    ],
  },

  // Unbekannte Adresse -> zur Startseite
  { path: "*", element: <Navigate to="/" replace /> },
]);
