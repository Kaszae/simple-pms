import { createBrowserRouter, Navigate } from "react-router";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./features/auth/ProtectedRoute";
import ArrivalsPage from "./pages/ArrivalsPage";
import AvailabilityPage from "./pages/AvailabilityPage";
import BookingDetailPage from "./pages/BookingDetailPage";
import BookingFormPage from "./pages/BookingFormPage";
import BookingsPage from "./pages/BookingsPage";
import ChangesPage from "./pages/ChangesPage";
import DashboardPage from "./pages/DashboardPage";
import DeparturesPage from "./pages/DeparturesPage";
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
          { path: "/arrivals", element: <ArrivalsPage /> },             // Kachel "Anreisen heute"
          { path: "/departures", element: <DeparturesPage /> },         // Kachel "Abreisen heute"
          { path: "/occupancy", element: <OccupancyPage /> },           // Tab Belegung
          { path: "/bookings", element: <BookingsPage /> },             // Tab Buchungen
          { path: "/bookings/new", element: <BookingFormPage /> },      // Button "+ Neue Buchung"
          { path: "/bookings/:id", element: <BookingDetailPage /> },    // Buchungsdetails
          { path: "/availability", element: <AvailabilityPage /> },     // Tab Verfügbarkeit
          { path: "/guests", element: <GuestsPage /> },                 // Tab Gäste
          { path: "/changes", element: <ChangesPage /> },               // Tab Zuletzt geändert
        ],
      },
    ],
  },

  // Unbekannte Adresse -> zur Startseite
  { path: "*", element: <Navigate to="/" replace /> },
]);
