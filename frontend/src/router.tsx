import { createBrowserRouter, Navigate } from "react-router";
import ProtectedRoute from "./features/auth/ProtectedRoute";
import LoginPage from "./pages/LoginPage";
import OccupancyPage from "./pages/OccupancyPage";
import ReservationFormPage from "./pages/ReservationFormPage";

// Alle Seiten der App an einer Stelle.
export const router = createBrowserRouter([
  // Öffentlich
  { path: "/login", element: <LoginPage /> },

  // Geschützt: ProtectedRoute hat keinen eigenen Pfad, sondern umschließt die Seiten darunter
  {
    element: <ProtectedRoute />,
    children: [
      { path: "/", element: <OccupancyPage /> },
      { path: "/reservations/new", element: <ReservationFormPage /> },
      { path: "/reservations/:id", element: <ReservationFormPage /> },
    ],
  },

  // Unbekannte Adresse -> zur Startseite
  { path: "*", element: <Navigate to="/" replace /> },
]);
